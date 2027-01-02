import { expect, test, type Page } from "@playwright/test";
import { collectPageErrors } from "./console";

async function viewportWidth(page: Page): Promise<number> {
  return page.viewportSize()?.width ?? 0;
}

async function stubClipboardSuccess(page: Page) {
  await page.addInitScript(() => {
    const clipboard = {
      writeText: async (text: string) => {
        (window as unknown as { __copiedText?: string }).__copiedText = text;
      },
    };
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      writable: true,
      value: clipboard,
    });
  });
}

async function ensureNotesListVisible(page: Page) {
  if ((await viewportWidth(page)) < 700) {
    await expect(page.locator("#all")).toBeVisible();
  }
}

test("notes index shows folders, pinned Start here, and a selected note on wide screens", async ({
  page,
}) => {
  const errors = collectPageErrors(page);

  await page.goto("/notes/");

  await expect(page.getByRole("heading", { level: 1, name: "Notes" })).toBeVisible();
  await expect(page.getByText("Published notes and local drafts saved on this device.")).toHaveCount(0);

  const foldersToggle = page.getByRole("link", { name: "Folders", exact: true });
  if (await foldersToggle.isVisible()) {
    await foldersToggle.click();
  }
  await expect(page.getByRole("link", { name: /All Notes/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Local drafts/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Engineering/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Outside Work/ })).toBeVisible();
  if (await page.getByRole("link", { name: "Close folders" }).isVisible()) {
    await page.getByRole("link", { name: "Close folders" }).click();
  }

  await ensureNotesListVisible(page);

  const allList = page.locator("#all");
  await expect(allList.getByRole("heading", { name: "Start here" })).toBeVisible();
  await expect(allList.getByRole("link", { name: /Start here/ })).toHaveAttribute(
    "href",
    "/notes/start-here/",
  );
  await expect(allList.locator(".notes-item-summary").first()).toBeVisible();

  if ((await viewportWidth(page)) >= 700) {
    await expect(page.locator(".notes-reader")).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 1, name: "Start here" }),
    ).toBeVisible();
    await expect(page.locator(".notes-reader time.tabular-nums")).toHaveText(
      /^[A-Z][a-z]{2} \d{1,2}, \d{4}$/,
    );
    await expect(
      page.locator('#all .notes-item-link[data-selected="true"]'),
    ).toContainText("Start here");
  }

  expect(errors).toEqual([]);
});

test("Notes compose writes, edits, and persists a local draft across reload", async ({
  page,
}) => {
  const errors = collectPageErrors(page);

  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Apps, page 1" })
    .getByRole("link", { name: "Notes" })
    .click();
  await expect(page).toHaveURL(/\/notes\/$/);
  await page.getByRole("button", { name: "New note" }).click();

  const titleInput = page.getByRole("textbox", { name: "Title" });
  const bodyInput = page.getByRole("textbox", { name: "Note" });
  await expect(titleInput).toBeVisible();
  await expect(titleInput).toBeFocused();

  await titleInput.fill("Weekend run notes");
  await bodyInput.fill("Easy 8 miles along the bay trail.");
  await expect(page.getByText("Saved on this device")).toBeVisible();

  await bodyInput.fill("Easy 8 miles along the bay trail, negative split.");
  await page.getByRole("button", { name: "Save note" }).click();
  await expect(page.getByText("Saved on this device")).toBeVisible();

  const stored = await page.evaluate(() =>
    window.localStorage.getItem("manavos:notes:drafts:v1"),
  );
  expect(stored).toContain("Weekend run notes");

  // Return Home, then reopen and hard-refresh /notes/
  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("[data-home-pager]")).toHaveAttribute(
    "data-active-page",
    "1",
  );

  await page.goto("/notes/");
  await page.reload();
  await ensureNotesListVisible(page);

  const draftRow = page
    .locator("#all")
    .getByRole("button", { name: /Weekend run notes/ });
  await expect(draftRow).toBeVisible();
  await draftRow.click();

  await expect(page.getByRole("textbox", { name: "Title" })).toHaveValue(
    "Weekend run notes",
  );
  await expect(page.getByRole("textbox", { name: "Note" })).toHaveValue(
    "Easy 8 miles along the bay trail, negative split.",
  );

  expect(errors).toEqual([]);
});

test("compose query opens a focused local editor", async ({ page }) => {
  const errors = collectPageErrors(page);

  await page.goto("/notes/?compose=1");
  await expect(page.getByRole("textbox", { name: "Title" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Title" })).toBeFocused();
  await expect(page).toHaveURL(/\/notes\/$/);

  expect(errors).toEqual([]);
});

test("Notes falls back cleanly when localStorage throws", async ({ page }) => {
  const errors = collectPageErrors(page);

  await page.addInitScript(() => {
    const fail = () => {
      throw new DOMException("Storage disabled", "SecurityError");
    };
    Storage.prototype.getItem = fail;
    Storage.prototype.setItem = fail;
  });

  await page.goto("/notes/");
  await expect(page.getByRole("status")).toContainText(
    "Local storage is unavailable",
  );

  await page.getByRole("button", { name: "New note" }).click();
  await page.getByRole("textbox", { name: "Title" }).fill("Private mode note");
  await page.getByRole("textbox", { name: "Note" }).fill("Still editable without crashing.");
  await expect(page.getByText("Kept in memory for this session")).toBeVisible();

  expect(errors).toEqual([]);
});

test("notes column layout matches phone, mid, and wide viewports", async ({ page }) => {
  const errors = collectPageErrors(page);

  for (const size of [
    { width: 390, height: 844 },
    { width: 320, height: 568 },
  ]) {
    await page.setViewportSize(size);
    await page.goto("/notes/");
    await expect(page.locator("#all")).toBeVisible();
    await expect(page.locator("#notes-folders")).toBeHidden();
    await expect(page.locator(".notes-reader")).toBeHidden();
    await expect(page.getByRole("link", { name: "Folders", exact: true })).toBeVisible();

    await page.getByRole("link", { name: "Folders", exact: true }).click();
    await expect(page.locator("#notes-folders")).toBeVisible();
    await expect(page.locator("#all")).toBeHidden();

    await page.goto("/notes/start-here/");
    await expect(page.locator(".notes-reader")).toBeVisible();
    await expect(page.locator("#notes-folders")).toBeHidden();
    await expect(page.locator("#all")).toBeHidden();
    await expect(page.getByRole("link", { name: "Back to Notes" })).toBeVisible();
  }

  await page.setViewportSize({ width: 800, height: 820 });
  await page.goto("/notes/start-here/");

  const foldersToggle = page.getByRole("link", { name: "Folders", exact: true });
  await expect(foldersToggle).toBeVisible();
  await expect(page.locator("#notes-folders")).toBeHidden();
  await expect(page.locator("#engineering")).toBeVisible();
  await expect(page.locator(".notes-reader")).toBeVisible();

  await foldersToggle.click();
  await expect(page).toHaveURL(/#notes-folders$/);
  await expect(page.locator("#notes-folders")).toBeVisible();
  await expect(page.getByRole("link", { name: /All Notes/ })).toBeVisible();
  await expect(page.locator("#engineering")).toBeHidden();

  await page.getByRole("link", { name: "Close folders" }).click();
  await expect(page).toHaveURL(/#engineering$/);
  await expect(page.locator("#notes-folders")).toBeHidden();
  await expect(page.locator("#engineering")).toBeVisible();

  for (const size of [
    { width: 1180, height: 820 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(size);
    await page.goto("/notes/start-here/");

    await expect(page.locator("#notes-folders")).toBeVisible();
    await expect(page.locator("#engineering")).toBeVisible();
    await expect(page.locator(".notes-reader")).toBeVisible();

    const columns = ["#notes-folders", "#engineering", ".notes-reader"];
    const boxes = [];
    for (const selector of columns) {
      const box = await page.locator(selector).boundingBox();
      expect(box).not.toBeNull();
      boxes.push(box!);
    }
    const overlapTop = Math.max(...boxes.map((box) => box.y));
    const overlapBottom = Math.min(...boxes.map((box) => box.y + box.height));
    expect(overlapBottom).toBeGreaterThan(overlapTop);
  }

  expect(errors).toEqual([]);
});

test("Folders and Close folders are never simultaneously visible", async ({
  page,
}) => {
  for (const size of [
    { width: 390, height: 844 },
    { width: 820, height: 1180 },
    { width: 1000, height: 820 },
    { width: 1180, height: 820 },
  ]) {
    await page.setViewportSize(size);
    await page.goto("/notes/start-here/");
    const foldersVisible = await page
      .getByRole("link", { name: "Folders", exact: true })
      .isVisible();
    const closeVisible = await page
      .getByRole("link", { name: "Close folders" })
      .isVisible();
    expect(
      foldersVisible && closeVisible,
      `${size.width}px should not show Folders and Close folders together`,
    ).toBe(false);
  }
});

test("note deep-link keeps Back to Notes, copy link, and reload survival", async ({
  page,
  browser,
}) => {
  const errors = collectPageErrors(page);

  await stubClipboardSuccess(page);
  await page.goto("/notes/custom-spotify-wrapped/");

  await expect(page).toHaveURL(/\/notes\/custom-spotify-wrapped\/$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Custom Spotify Wrapped" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to Notes" })).toHaveAttribute(
    "href",
    "/notes/",
  );

  await page.getByRole("button", { name: "Copy link" }).click();
  await expect(page.getByText("Link copied")).toBeVisible();

  const copied = await page.evaluate(
    () => (window as unknown as { __copiedText?: string }).__copiedText,
  );
  expect(copied).toMatch(/\/notes\/custom-spotify-wrapped\/$/);

  const shareContext = await browser.newContext();
  const sharePage = await shareContext.newPage();
  const shareErrors = collectPageErrors(sharePage);

  const response = await sharePage.goto(copied!);
  expect(response?.status()).toBe(200);
  await expect(
    sharePage.getByRole("heading", { level: 1, name: "Custom Spotify Wrapped" }),
  ).toBeVisible();

  const reloadResponse = await sharePage.reload();
  expect([200, 304]).toContain(reloadResponse?.status());
  await expect(
    sharePage.getByRole("heading", { level: 1, name: "Custom Spotify Wrapped" }),
  ).toBeVisible();
  await expect(sharePage.getByRole("link", { name: "Back to Notes" })).toHaveAttribute(
    "href",
    "/notes/",
  );

  expect(shareErrors).toEqual([]);
  await shareContext.close();
  expect(errors).toEqual([]);
});

test("note links open from keyboard focus", async ({ page }) => {
  const errors = collectPageErrors(page);

  await page.goto("/notes/");
  await ensureNotesListVisible(page);

  const first = page.locator("#all").getByRole("link", {
    name: /Start here/,
  });
  await first.focus();
  await expect(first).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/notes\/start-here\/$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Start here" }),
  ).toBeVisible();

  await page.goto("/notes/");
  await ensureNotesListVisible(page);

  const second = page.locator("#all").getByRole("link", {
    name: /Custom Spotify Wrapped/,
  });
  await second.focus();
  await expect(second).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/notes\/custom-spotify-wrapped\/$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Custom Spotify Wrapped" }),
  ).toBeVisible();

  expect(errors).toEqual([]);
});

test("notes remain readable with JavaScript disabled", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();

  await page.goto("/notes/start-here/");
  await expect(page.getByRole("heading", { level: 1, name: "Start here" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to Notes" })).toHaveAttribute(
    "href",
    "/notes/",
  );

  await context.close();
});
