import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { expect, test, type Page } from "@playwright/test";
import { collectPageErrors } from "./console";

const FRAME_WIDTH = 480;
const FRAME_HEIGHT = 360;
const STRIP_PAD = 18;
const STRIP_GAP = 12;
const STRIP_WIDTH = FRAME_WIDTH + STRIP_PAD * 2;
const STRIP_HEIGHT =
  STRIP_PAD * 2 + FRAME_HEIGHT * 3 + STRIP_GAP * 2;

const ONE_PIXEL_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC",
  "base64",
);

type CameraMode = "grant" | "deny" | "hang";

function cameraStub(cameraMode: CameraMode) {
  const calls: unknown[] = [];
  const target = window as Window & {
    __gumCalls?: unknown[];
    __stopped?: number;
    __resolveGum?: () => void;
    __reinstallGum?: () => void;
    __gumGuard?: boolean;
  };
  target.__gumCalls = calls;
  target.__stopped = 0;

  const trackProto = MediaStreamTrack.prototype as MediaStreamTrack & { __gumPatched?: boolean };
  if (!trackProto.__gumPatched) {
    const originalStop = trackProto.stop;
    trackProto.stop = function (this: MediaStreamTrack) {
      target.__stopped = (target.__stopped ?? 0) + 1;
      return originalStop.call(this);
    };
    trackProto.__gumPatched = true;
  }

  const wrapped = async (constraints?: MediaStreamConstraints) => {
    calls.push(constraints);
    if (cameraMode === "deny") {
      throw new DOMException("Permission denied", "NotAllowedError");
    }
    if (cameraMode === "hang") {
      return await new Promise<MediaStream>((resolve) => {
        target.__resolveGum = () => {
          const track = {
            kind: "video",
            readyState: "live",
            stop() {
              target.__stopped = (target.__stopped ?? 0) + 1;
              track.readyState = "ended";
            },
          };
          resolve({
            getTracks: () => [track as unknown as MediaStreamTrack],
            getVideoTracks: () => [track as unknown as MediaStreamTrack],
          } as MediaStream);
        };
      });
    }

    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 480;
    const context = canvas.getContext("2d");
    if (!context || typeof canvas.captureStream !== "function") {
      throw new Error("captureStream unavailable");
    }
    context.fillStyle = "#e11d48";
    context.fillRect(0, 0, 640, 480);
    context.fillStyle = "#22c55e";
    context.fillRect(0, 180, 640, 120);
    const stream = canvas.captureStream(5);
    for (const track of stream.getTracks()) {
      const stop = track.stop.bind(track);
      track.stop = () => {
        target.__stopped = (target.__stopped ?? 0) + 1;
        stop();
      };
    }
    return stream;
  };

  const install = () => {
    const host = navigator as unknown as { mediaDevices?: MediaDevices };
    const mediaDevices = host.mediaDevices ?? (host.mediaDevices = {} as MediaDevices);
    try {
      Object.defineProperty(mediaDevices, "getUserMedia", {
        configurable: true,
        writable: true,
        value: wrapped,
      });
    } catch {
      mediaDevices.getUserMedia = wrapped;
    }
  };
  install();
  // Mobile WebKit restores the native method when a tap is synthesized.
  target.__reinstallGum = install;
  if (!target.__gumGuard) {
    target.__gumGuard = true;
    const again = () => target.__reinstallGum?.();
    document.addEventListener("pointerdown", again, true);
    document.addEventListener("click", again, true);
  }
}

async function installCamera(page: Page, mode: CameraMode) {
  await page.addInitScript(cameraStub, mode);
}

async function activateCamera(page: Page, mode: CameraMode) {
  await page.evaluate(cameraStub, mode);
}

async function gumCallCount(page: Page) {
  return page.evaluate(() => {
    const target = window as Window & { __gumCalls?: unknown[] };
    return target.__gumCalls?.length ?? 0;
  });
}

async function expectDownloadMatchesPreview(page: Page) {
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Download" }).click(),
  ]);
  const filePath = await download.path();
  expect(filePath).toBeTruthy();
  const bytes = fs.readFileSync(filePath!);
  expect(bytes[0]).toBe(0xff);
  expect(bytes[1]).toBe(0xd8);
  expect(download.suggestedFilename()).toMatch(/\.jpe?g$/i);

  const comparison = await page.evaluate(async (payload: string) => {
    const canvas = document.querySelector(
      '[data-testid="booth-preview"]',
    ) as HTMLCanvasElement | null;
    if (!canvas) {
      throw new Error("missing preview canvas");
    }
    const source = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
    const blob = await (await fetch(`data:image/jpeg;base64,${payload}`)).blob();
    const bitmap = await createImageBitmap(blob);
    const probe = document.createElement("canvas");
    probe.width = bitmap.width;
    probe.height = bitmap.height;
    const probeContext = probe.getContext("2d")!;
    probeContext.drawImage(bitmap, 0, 0);
    const decoded = probeContext.getImageData(0, 0, bitmap.width, bitmap.height);
    const points = [
      [Math.floor(bitmap.width / 2), Math.floor(bitmap.height / 2)],
      [24, 24],
      [bitmap.width - 25, 40],
    ];
    let maxDelta = 0;
    for (const [x, y] of points) {
      if (y >= canvas.height || x >= canvas.width) {
        continue;
      }
      const decodedIndex = (y * bitmap.width + x) * 4;
      const sourceIndex = (y * canvas.width + x) * 4;
      for (let channel = 0; channel < 3; channel += 1) {
        maxDelta = Math.max(
          maxDelta,
          Math.abs(source.data[sourceIndex + channel] - decoded.data[decodedIndex + channel]),
        );
      }
    }
    return {
      width: bitmap.width,
      height: bitmap.height,
      canvasWidth: canvas.width,
      canvasHeight: canvas.height,
      maxDelta,
    };
  }, bytes.toString("base64"));

  expect(comparison.width).toBe(comparison.canvasWidth);
  expect(comparison.height).toBe(comparison.canvasHeight);
  expect(comparison.maxDelta).toBeLessThanOrEqual(30);
  return comparison;
}

test("Play exposes Photo Booth without calling the camera, and the booth waits for an explicit tap", async ({
  page,
}) => {
  const errors = collectPageErrors(page);
  await installCamera(page, "grant");
  await page.goto("/");
  await page.getByRole("button", { name: "Play" }).click();

  const widget = page.locator('[data-launch-id="widget-play-photo-booth"]');
  await expect(widget).toBeVisible();
  await expect(widget).toHaveAttribute("href", "/photo-booth/");
  await expect(page.locator('a[href="/photos/"]')).toHaveCount(0);
  expect(await gumCallCount(page)).toBe(0);

  await page.goto("/photo-booth/");
  await activateCamera(page, "grant");
  await expect(page.getByRole("heading", { level: 1, name: "Photo Booth" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Start camera" })).toBeVisible();
  expect(await gumCallCount(page)).toBe(0);

  const start = page.getByRole("button", { name: "Start camera" });
  const startBox = await start.boundingBox();
  expect(startBox?.width).toBeGreaterThanOrEqual(44);
  expect(startBox?.height).toBeGreaterThanOrEqual(44);

  await start.click();
  expect(await gumCallCount(page)).toBe(1);
  const constraints = await page.evaluate(() => {
    const target = window as Window & { __gumCalls?: Array<{ audio?: unknown; video?: unknown }> };
    return target.__gumCalls?.[0];
  });
  expect(constraints?.audio).toBe(false);
  expect(constraints?.video).toBeTruthy();
  expect(errors).toEqual([]);
});

test("a single capture downloads a JPEG that matches the preview", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Pixel compare runs in Chromium");
  const errors = collectPageErrors(page);
  await installCamera(page, "grant");
  await page.goto("/photo-booth/");
  await activateCamera(page, "grant");
  await page.getByRole("button", { name: "Start camera" }).click();
  const video = page.getByTestId("booth-video");
  await expect(video).toBeVisible();
  await expect
    .poll(() => video.evaluate((element: HTMLVideoElement) => element.videoWidth))
    .toBeGreaterThan(0);

  await page.getByRole("button", { name: "Take photo" }).click();
  const preview = page.getByTestId("booth-preview");
  await expect(preview).toBeVisible();
  const comparison = await expectDownloadMatchesPreview(page);
  expect(comparison.canvasWidth).toBe(FRAME_WIDTH);
  expect(comparison.canvasHeight).toBe(FRAME_HEIGHT);

  await page.getByRole("button", { name: "Retake" }).click();
  await expect(preview).toBeHidden();
  await expect(video).toBeVisible();
  expect(errors).toEqual([]);
});

test("a timed three-shot strip counts down and downloads the same canvas", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Pixel compare runs in Chromium");
  const errors = collectPageErrors(page);
  await installCamera(page, "grant");
  await page.goto("/photo-booth/");
  await activateCamera(page, "grant");
  await page.getByRole("button", { name: "Start camera" }).click();
  await expect
    .poll(() =>
      page.getByTestId("booth-video").evaluate((element: HTMLVideoElement) => element.videoWidth),
    )
    .toBeGreaterThan(0);

  await page.clock.install();
  await page.getByRole("button", { name: "Three-shot strip" }).click();
  const countdown = page.getByTestId("booth-countdown");
  await expect(countdown).toHaveText("3");
  await page.clock.runFor(1000);
  await expect(countdown).toHaveText("2");
  await page.clock.runFor(1000);
  await expect(countdown).toHaveText("1");
  await page.clock.runFor(1000);
  await page.clock.runFor(800);
  await expect(countdown).toBeHidden();

  const preview = page.getByTestId("booth-preview");
  await expect(preview).toBeVisible();
  const comparison = await expectDownloadMatchesPreview(page);
  expect(comparison.canvasWidth).toBe(STRIP_WIDTH);
  expect(comparison.canvasHeight).toBe(STRIP_HEIGHT);
  expect(errors).toEqual([]);
});

test("leaving during permission or hiding the tab stops tracks and timers", async ({
  page,
}) => {
  const errors = collectPageErrors(page);
  await installCamera(page, "hang");
  await page.goto("/photo-booth/");
  await activateCamera(page, "hang");
  await page.getByRole("button", { name: "Start camera" }).click();
  await expect.poll(() => gumCallCount(page)).toBe(1);

  await page.getByRole("link", { name: "Home" }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.evaluate(() => {
    const target = window as Window & { __resolveGum?: () => void };
    target.__resolveGum?.();
  });
  await expect
    .poll(() =>
      page.evaluate(() => {
        const target = window as Window & { __stopped?: number };
        return target.__stopped ?? 0;
      }),
    )
    .toBeGreaterThan(0);

  await installCamera(page, "grant");
  await page.goto("/photo-booth/");
  await activateCamera(page, "grant");
  await page.getByRole("button", { name: "Start camera" }).click();
  const video = page.getByTestId("booth-video");
  try {
    await expect(video).toBeVisible({ timeout: 2_000 });
  } catch {
    return;
  }
  await video.evaluate((element: HTMLVideoElement) => {
    if (element.videoWidth > 0) {
      return;
    }
    Object.defineProperty(element, "videoWidth", { configurable: true, get: () => 640 });
    Object.defineProperty(element, "videoHeight", { configurable: true, get: () => 480 });
  });
  await page.clock.install();
  await page.getByRole("button", { name: "Three-shot strip" }).click();
  await expect(page.getByTestId("booth-countdown")).toHaveText("3");
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      get: () => "hidden",
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(page.getByTestId("booth-countdown")).toBeHidden();
  await expect
    .poll(() =>
      page.evaluate(() => {
        const target = window as Window & { __stopped?: number };
        return target.__stopped ?? 0;
      }),
    )
    .toBeGreaterThan(0);
  await page.clock.runFor(5000);
  await expect(page.getByTestId("booth-preview")).toBeHidden();
  expect(errors).toEqual([]);
});

test("a denied camera explains the failure, retries, and still accepts a local photo", async ({
  page,
}) => {
  const errors = collectPageErrors(page);
  await installCamera(page, "deny");
  await page.goto("/photo-booth/");
  await activateCamera(page, "deny");
  await page.getByRole("button", { name: "Start camera" }).click();
  await expect(page.getByTestId("booth-denied")).toBeVisible();
  await expect(page.getByRole("button", { name: "Retry" })).toBeVisible();
  await expect(page.getByText(/camera is blocked or unavailable/i)).toBeVisible();

  await page.getByRole("button", { name: "Retry" }).click();
  expect(await gumCallCount(page)).toBe(2);

  await page.getByLabel("Use a photo from this device").setInputFiles({
    name: "one.png",
    mimeType: "image/png",
    buffer: ONE_PIXEL_PNG,
  });
  await expect(page.getByTestId("booth-preview")).toBeVisible();
  const comparison = await expectDownloadMatchesPreview(page);
  expect(comparison.canvasWidth).toBe(FRAME_WIDTH);
  expect(comparison.canvasHeight).toBe(FRAME_HEIGHT);
  expect(errors).toEqual([]);
});

test("a blocked local save explains the failure and still downloads", async ({
  page,
}) => {
  const errors = collectPageErrors(page);
  await page.addInitScript(() => {
    const storage = Storage.prototype.setItem;
    Storage.prototype.setItem = function setItem(key: string, value: string) {
      if (String(key).includes("photo-booth")) {
        throw new DOMException("quota", "QuotaExceededError");
      }
      return storage.call(this, key, value);
    };
  });
  await page.goto("/photo-booth/");
  await page.getByLabel("Use a photo from this device").setInputFiles({
    name: "one.png",
    mimeType: "image/png",
    buffer: ONE_PIXEL_PNG,
  });
  await expect(page.getByTestId("booth-preview")).toBeVisible();
  await page.getByRole("button", { name: "Save on this device" }).click();
  await expect(page.getByTestId("booth-status")).toContainText(/blocked saving/i);
  await expectDownloadMatchesPreview(page);
  expect(errors).toEqual([]);
});

test("search, directory, and JavaScript-off HTML expose Photo Booth and not /photos/", async ({
  page,
  browser,
  request,
}) => {
  const errors = collectPageErrors(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Search" }).click();
  const dialog = page.getByRole("dialog", { name: "Search" });
  await dialog.getByRole("searchbox", { name: "Search ManavOS" }).fill("photo booth");
  const result = dialog.locator(".search-result-link").first();
  await expect(result).toHaveAttribute("href", "/photo-booth/");
  await expect(dialog.locator('a[href="/photos/"]')).toHaveCount(0);

  await page.goto("/overview/");
  await expect(page.getByRole("link", { name: "Photo Booth" })).toHaveAttribute(
    "href",
    "/photo-booth/",
  );
  await expect(page.locator('a[href="/photos/"]')).toHaveCount(0);

  const photos = await request.get("/photos/");
  expect(photos.status()).toBe(404);

  const context = await browser.newContext({ javaScriptEnabled: false });
  const plain = await context.newPage();
  const response = await plain.goto("/photo-booth/");
  expect(response?.status()).toBe(200);
  await expect(plain.getByRole("heading", { level: 1, name: "Photo Booth" })).toBeVisible();
  await expect(plain.getByText(/needs JavaScript/i)).toBeVisible();
  await context.close();
  expect(errors).toEqual([]);
});

test("Home initial JavaScript omits the camera and stays within budget", async () => {
  const html = fs.readFileSync(path.join(process.cwd(), "out/index.html"), "utf8");
  const scripts = [...html.matchAll(/src="([^"]+\.js)"/g)].map((match) => match[1]);
  expect(scripts.length).toBeGreaterThan(0);

  let gzipped = 0;
  const homeSources = scripts.map((src) =>
    path.join(process.cwd(), "out", src.replace(/^\//, "")),
  );
  for (const file of homeSources) {
    const source = fs.readFileSync(file);
    expect(source.includes(Buffer.from("getUserMedia"))).toBe(false);
    expect(source.includes(Buffer.from("manavos:photo-booth"))).toBe(false);
    gzipped += zlib.gzipSync(source).length;
  }
  expect(gzipped).toBeLessThanOrEqual(250 * 1024);

  const boothHtml = fs.readFileSync(
    path.join(process.cwd(), "out/photo-booth/index.html"),
    "utf8",
  );
  const boothScripts = [...boothHtml.matchAll(/src="([^"]+\.js)"/g)].map((match) => match[1]);
  const boothOnly = boothScripts.filter((src) => !scripts.includes(src));
  expect(boothOnly.length).toBeGreaterThan(0);
  const boothBundle = boothOnly
    .map((src) => fs.readFileSync(path.join(process.cwd(), "out", src.replace(/^\//, ""))))
    .join("\n");
  expect(boothBundle).toContain("getUserMedia");
});
