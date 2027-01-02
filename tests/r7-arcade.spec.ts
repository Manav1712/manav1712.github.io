import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { expect, test } from "@playwright/test";
import { collectPageErrors } from "./console";
import {
  COYOTE_SEC,
  JUMP_BUFFER_SEC,
  PLAYER_H,
  PLAYER_W,
  botInput,
  createGame,
  createPracticeGame,
  currentRoom,
  pauseGame,
  playAgain,
  retryRoom,
  startGame,
  stepFrames,
  stepGame,
  type ArcadeInput,
  type ArcadeState,
} from "../src/components/apps/arcade/engine";
import { COURSE_ROOMS, TILE } from "../src/components/apps/arcade/levels";

const RIGHT: ArcadeInput = {
  left: false,
  right: true,
  jumpPressed: false,
  jumpReleased: false,
};

const JUMP: ArcadeInput = {
  left: false,
  right: false,
  jumpPressed: true,
  jumpReleased: false,
};

function playingPractice(): ArcadeState {
  return startGame(createPracticeGame());
}

test("jumping from the ground lifts the player", () => {
  let state = playingPractice();
  const startY = state.player.y;
  state = stepGame(state, JUMP);
  state = stepFrames(state, { ...JUMP, jumpPressed: false }, 8);
  expect(state.player.y).toBeLessThan(startY - 8);
  expect(state.player.onGround).toBe(false);
});

test("coyote time still allows a jump shortly after leaving a ledge", () => {
  let state = playingPractice();
  state = {
    ...state,
    player: { ...state.player, x: 11.2 * TILE, y: state.player.y, onGround: true },
  };
  for (let i = 0; i < 20 && state.player.onGround; i += 1) {
    state = stepGame(state, RIGHT);
  }
  expect(state.player.onGround).toBe(false);
  expect(state.coyote).toBeGreaterThan(0);
  expect(state.coyote).toBeLessThanOrEqual(COYOTE_SEC);
  const yBeforeJump = state.player.y;
  state = stepGame(state, JUMP);
  expect(state.player.vy).toBeLessThan(0);
  state = stepFrames(state, { ...JUMP, jumpPressed: false }, 4);
  expect(state.player.y).toBeLessThan(yBeforeJump);
});

test("jump buffer fires when landing shortly after a jump press", () => {
  let state = playingPractice();
  state = stepGame(state, JUMP);
  for (let i = 0; i < 50 && !(state.player.vy > 0 && state.player.y > 8.6 * TILE); i += 1) {
    state = stepGame(state, { ...JUMP, jumpPressed: false });
  }
  expect(state.player.onGround).toBe(false);
  state = stepGame(state, JUMP);
  expect(state.jumpBuffer).toBeGreaterThan(0);
  expect(state.jumpBuffer).toBeLessThanOrEqual(JUMP_BUFFER_SEC);
  let jumpedOnLand = false;
  for (let i = 0; i < 20; i += 1) {
    state = stepGame(state, { ...JUMP, jumpPressed: false });
    if (state.player.vy < 0) {
      jumpedOnLand = true;
      break;
    }
  }
  expect(jumpedOnLand).toBe(true);
});

test("solid tiles hold the player and pits are fatal", () => {
  let state = playingPractice();
  const floorY = state.player.y;
  state = stepFrames(state, RIGHT, 4);
  expect(state.player.onGround).toBe(true);
  expect(state.player.y).toBeCloseTo(floorY, 1);

  state = {
    ...state,
    player: { ...state.player, x: 12.2 * TILE, y: 8 * TILE, vy: 80, onGround: false },
  };
  for (let i = 0; i < 90 && state.status === "playing"; i += 1) {
    state = stepGame(state, RIGHT);
  }
  expect(state.status).toBe("dead");
});

test("retry and Play Again reset room, position, and timers", () => {
  let state = startGame(createGame(COURSE_ROOMS));
  state = stepFrames(state, RIGHT, 20);
  const movedX = state.player.x;
  expect(movedX).toBeGreaterThan(TILE);

  state = { ...state, status: "dead", deaths: 1 };
  state = retryRoom(state);
  expect(state.status).toBe("playing");
  expect(state.roomIndex).toBe(0);
  expect(state.player.x).toBeLessThan(movedX);
  expect(state.elapsed).toBeGreaterThan(0);

  state = { ...state, status: "won", roomIndex: 2, elapsed: 12 };
  state = playAgain(state);
  expect(state.status).toBe("playing");
  expect(state.roomIndex).toBe(0);
  expect(state.elapsed).toBe(0);
  expect(state.deaths).toBe(0);
  expect(currentRoom(state).id).toBe("meadow");
});

test("practice room goal ends the run and the course is finishable", () => {
  let practice = playingPractice();
  for (let i = 0; i < 60 * 20 && practice.status === "playing"; i += 1) {
    practice = stepGame(practice, botInput(practice));
    if (practice.status === "dead") {
      practice = retryRoom(practice);
    }
  }
  expect(practice.status).toBe("won");

  let course = startGame(createGame(COURSE_ROOMS));
  for (let i = 0; i < 60 * 50 && course.status !== "won"; i += 1) {
    course = stepGame(course, botInput(course));
    if (course.status === "dead") {
      course = retryRoom(course);
    }
  }
  expect(course.status).toBe("won");
  expect(course.elapsed).toBeLessThan(50);
});

test("pause freezes simulation until play resumes", () => {
  let state = playingPractice();
  state = stepFrames(state, RIGHT, 6);
  const x = state.player.x;
  state = pauseGame(state);
  state = stepFrames(state, RIGHT, 10);
  expect(state.status).toBe("paused");
  expect(state.player.x).toBe(x);
  state = startGame(state);
  state = stepFrames(state, RIGHT, 6);
  expect(state.player.x).toBeGreaterThan(x);
});

test("Home page 2 Arcade tile returns to page 2 and Search finds the game", async ({
  page,
}) => {
  const errors = collectPageErrors(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Page 2 of 2" }).click();

  const tile = page.locator('[data-launch-id="grid-2-arcade"]');
  await expect(tile).toBeVisible();
  await expect(tile).toHaveAttribute("href", "/arcade/");
  await tile.click();
  await expect(page).toHaveURL(/\/arcade\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Arcade" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Play", exact: true })).toBeVisible();

  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("[data-home-pager]")).toHaveAttribute(
    "data-active-page",
    "2",
  );
  await expect(page.locator('[data-launch-id="grid-2-arcade"]')).toBeFocused();

  await page.getByRole("button", { name: "Search" }).click();
  const dialog = page.getByRole("dialog", { name: "Search" });
  await dialog.getByRole("searchbox", { name: "Search ManavOS" }).fill("platformer");
  await expect(dialog.locator(".search-result-link").first()).toHaveAttribute(
    "href",
    "/arcade/",
  );
  await page.keyboard.press("Escape");

  await page.goto("/overview/");
  await expect(page.getByRole("link", { name: "Arcade" })).toHaveAttribute(
    "href",
    "/arcade/",
  );
  expect(errors).toEqual([]);
});

test("keyboard can start, move, jump, pause, and retry", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto("/arcade/");
  const arcade = page.locator("[data-arcade]");
  await expect(arcade).toHaveAttribute("data-status", "ready");

  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect(arcade).toHaveAttribute("data-status", "playing");
  await expect(page.getByTestId("arcade-status")).toHaveText("Room 1 of 3");
  const startX = Number(await arcade.getAttribute("data-player-x"));
  await page.keyboard.down("ArrowRight");
  await expect
    .poll(async () => Number(await arcade.getAttribute("data-player-x")))
    .toBeGreaterThan(startX + 8);
  await page.keyboard.up("ArrowRight");

  const groundY = Number(await arcade.getAttribute("data-player-y"));
  await page.keyboard.press("Space");
  await expect
    .poll(async () => Number(await arcade.getAttribute("data-player-y")))
    .toBeLessThan(groundY - 6);

  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await expect(arcade).toHaveAttribute("data-status", "paused");
  const pausedX = await arcade.getAttribute("data-player-x");
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(200);
  await page.keyboard.up("ArrowRight");
  await expect(arcade).toHaveAttribute("data-player-x", pausedX ?? "");

  await page.getByRole("button", { name: "Resume", exact: true }).click();
  await expect(arcade).toHaveAttribute("data-status", "playing");
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  await expect(arcade).toHaveAttribute("data-status", "playing");
  await expect
    .poll(async () => Number(await arcade.getAttribute("data-player-x")))
    .toBeLessThan(startX + 4);
  expect(errors).toEqual([]);
});

test("touch controls meet the 44px target size", async ({ page }) => {
  await page.goto("/arcade/");
  for (const name of ["Move left", "Move right", "Jump", "Play"]) {
    const button = page.getByRole("button", { name, exact: true });
    const box = await button.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
  }
});

test("touch controls can move the runner", async ({ page }) => {
  await page.goto("/arcade/");
  const arcade = page.locator("[data-arcade]");
  await page.getByRole("button", { name: "Play", exact: true }).click();
  const startX = Number(await arcade.getAttribute("data-player-x"));
  const right = page.getByRole("button", { name: "Move right", exact: true });
  const box = await right.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move((box?.x ?? 0) + 10, (box?.y ?? 0) + 10);
  await page.mouse.down();
  await expect
    .poll(async () => Number(await arcade.getAttribute("data-player-x")))
    .toBeGreaterThan(startX + 8);
  await page.mouse.up();
});

test("touch can hold move and jump together", async ({ page }) => {
  await page.goto("/arcade/");
  const arcade = page.locator("[data-arcade]");
  await page.getByRole("button", { name: "Play", exact: true }).click();
  const startX = Number(await arcade.getAttribute("data-player-x"));
  const groundY = Number(await arcade.getAttribute("data-player-y"));
  const right = page.getByRole("button", { name: "Move right", exact: true });
  const jump = page.getByRole("button", { name: "Jump", exact: true });

  await right.dispatchEvent("pointerdown", { pointerId: 1, pointerType: "touch", bubbles: true });
  await jump.dispatchEvent("pointerdown", { pointerId: 2, pointerType: "touch", bubbles: true });
  await expect
    .poll(async () => Number(await arcade.getAttribute("data-player-x")))
    .toBeGreaterThan(startX + 8);
  await expect
    .poll(async () => Number(await arcade.getAttribute("data-player-y")))
    .toBeLessThan(groundY - 6);
  await jump.dispatchEvent("pointerup", { pointerId: 2, pointerType: "touch", bubbles: true });
  await right.dispatchEvent("pointerup", { pointerId: 1, pointerType: "touch", bubbles: true });
});

test("playfield uses the available stage and keeps the authored aspect ratio", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1180, height: 820 });
  await page.goto("/arcade/");
  const canvas = page.getByTestId("arcade-canvas");
  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();
  expect(box?.width ?? 0).toBeGreaterThan(700);
  expect(box?.height ?? 0).toBeGreaterThan(260);
  expect((box?.width ?? 0) / (box?.height ?? 1)).toBeGreaterThan(2.5);
  expect((box?.width ?? 0) / (box?.height ?? 1)).toBeLessThan(2.8);
  expect(box?.y ?? 999).toBeLessThan(220);
});

test("keyboard can finish all three rooms, then Play Again", async ({ page }) => {
  test.setTimeout(60_000);
  const errors = collectPageErrors(page);
  await page.goto("/arcade/");
  const arcade = page.locator("[data-arcade]");
  await page.getByRole("button", { name: "Play", exact: true }).click();

  const run = await page.evaluate(
    async ({ rooms, tile, playerW, playerH }) => {
      const root = document.querySelector("[data-arcade]");
      if (!(root instanceof HTMLElement)) {
        return { status: "missing", rooms: [] as number[] };
      }
      const keyDown = (key: string) =>
        window.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
      const keyUp = (key: string) =>
        window.dispatchEvent(new KeyboardEvent("keyup", { key, bubbles: true }));
      const tileAt = (roomIndex: number, col: number, row: number) => {
        if (col < 0 || row < 0) return "#";
        if (row >= 12 || col >= 32) return ".";
        return rooms[roomIndex]?.[row]?.[col] ?? ".";
      };
      const seen = new Set<number>([0]);
      let jumpHeld = false;
      let leftGround = false;
      keyDown("ArrowRight");
      const started = performance.now();
      while (performance.now() - started < 40_000) {
        const status = root.getAttribute("data-status") ?? "";
        const roomIndex = Number(root.getAttribute("data-room"));
        seen.add(roomIndex);
        if (status === "won") {
          keyUp("ArrowRight");
          if (jumpHeld) keyUp(" ");
          return { status, rooms: [...seen] };
        }
        if (status === "dead") {
          if (jumpHeld) {
            keyUp(" ");
            jumpHeld = false;
            leftGround = false;
          }
          keyUp("ArrowRight");
          const retry = [...root.querySelectorAll("button")].find(
            (button) => button.textContent === "Retry",
          );
          retry?.click();
          keyDown("ArrowRight");
        } else {
          const x = Number(root.getAttribute("data-player-x"));
          const y = Number(root.getAttribute("data-player-y"));
          const onGround = root.getAttribute("data-on-ground") === "1";
          const lookX = x + playerW + 8;
          const footRow = Math.floor((y + playerH + 1) / tile);
          const bodyRow = Math.floor((y + playerH / 2) / tile);
          const aheadCol = Math.floor(lookX / tile);
          const shouldJump =
            onGround &&
            (tileAt(roomIndex, aheadCol, footRow) !== "#" ||
              tileAt(roomIndex, aheadCol, bodyRow) === "#");
          if (shouldJump && !jumpHeld) {
            keyDown(" ");
            jumpHeld = true;
            leftGround = false;
          }
          if (jumpHeld && !onGround) {
            leftGround = true;
          }
          if (jumpHeld && leftGround && onGround) {
            keyUp(" ");
            jumpHeld = false;
            leftGround = false;
          }
        }
        await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
      }
      keyUp("ArrowRight");
      if (jumpHeld) keyUp(" ");
      return {
        status: root.getAttribute("data-status") ?? "",
        rooms: [...seen],
      };
    },
    {
      rooms: COURSE_ROOMS.map((room) => room.tiles),
      tile: TILE,
      playerW: PLAYER_W,
      playerH: PLAYER_H,
    },
  );

  expect(run.status).toBe("won");
  expect([...run.rooms].sort()).toEqual([0, 1, 2]);
  await expect(page.getByRole("button", { name: "Play Again", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Play Again", exact: true }).click();
  await expect(arcade).toHaveAttribute("data-status", "playing");
  await expect(arcade).toHaveAttribute("data-room", "0");
  expect(errors).toEqual([]);
});

test("window blur pauses the game and leaving stops the loop", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto("/arcade/");
  const arcade = page.locator("[data-arcade]");
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect(arcade).toHaveAttribute("data-loop", "running");
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await expect(arcade).toHaveAttribute("data-status", "paused");

  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/arcade/");
  await expect(page.locator("[data-arcade]")).toHaveAttribute("data-status", "ready");
  await expect(page.locator("[data-arcade]")).toHaveAttribute("data-loop", "running");
  expect(errors).toEqual([]);
});

test("Arcade stays readable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const response = await page.goto("/arcade/");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1, name: "Arcade" })).toBeVisible();
  await expect(page.getByText(/needs JavaScript/i)).toBeVisible();
  await context.close();
});

test("Home initial JavaScript omits the arcade engine and stays within budget", async () => {
  const html = fs.readFileSync(path.join(process.cwd(), "out/index.html"), "utf8");
  const scripts = [...html.matchAll(/src="([^"]+\.js)"/g)].map((match) => match[1]);
  expect(scripts.length).toBeGreaterThan(0);

  let gzipped = 0;
  for (const src of scripts) {
    const source = fs.readFileSync(path.join(process.cwd(), "out", src.replace(/^\//, "")));
    expect(source.includes(Buffer.from("arcade-engine"))).toBe(false);
    gzipped += zlib.gzipSync(source).length;
  }
  expect(gzipped).toBeLessThanOrEqual(250 * 1024);

  const arcadeHtml = fs.readFileSync(
    path.join(process.cwd(), "out/arcade/index.html"),
    "utf8",
  );
  const arcadeScripts = [...arcadeHtml.matchAll(/src="([^"]+\.js)"/g)].map((match) => match[1]);
  const arcadeOnly = arcadeScripts.filter((src) => !scripts.includes(src));
  expect(arcadeOnly.length).toBeGreaterThan(0);
  const arcadeBundle = arcadeOnly
    .map((src) => fs.readFileSync(path.join(process.cwd(), "out", src.replace(/^\//, ""))))
    .join("\n");
  expect(arcadeBundle).toContain("arcade-engine");
});

