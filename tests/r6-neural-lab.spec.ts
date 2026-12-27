import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { expect, test } from "@playwright/test";
import {
  computeAccuracy,
  computeLoss,
  createTrainer,
  trainSteps,
} from "../src/components/apps/neural/engine";
import { buildPresetPoints } from "../src/content/neuralPresets";
import { collectPageErrors } from "./console";

test("seeded training is repeatable and resettable", () => {
  const points = buildPresetPoints("xor");
  const first = trainSteps(createTrainer("hidden"), points, 40);
  const second = trainSteps(createTrainer("hidden"), points, 40);
  expect(first.hidden).toEqual(second.hidden);
  expect(first.step).toBe(40);

  const reset = createTrainer("hidden");
  expect(reset.step).toBe(0);
  expect(reset.hidden).toEqual(createTrainer("hidden").hidden);
});

test("a hidden layer learns XOR and circle while the linear model stays weak", () => {
  for (const preset of ["xor", "circle"] as const) {
    const points = buildPresetPoints(preset);
    const linear = trainSteps(createTrainer("linear"), points, 1200);
    const hidden = trainSteps(createTrainer("hidden"), points, 1200);
    expect(computeAccuracy(linear, points)).toBeLessThan(0.85);
    expect(computeLoss(hidden, points)).toBeLessThan(computeLoss(linear, points));
    expect(computeAccuracy(hidden, points)).toBeGreaterThan(0.95);
  }
});

test("Play Neural Lab widget returns to Play and Search finds the lab", async ({
  page,
}) => {
  const errors = collectPageErrors(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Play" }).click();

  const widget = page.locator('[data-launch-id="widget-play-neural-lab"]');
  await expect(widget).toBeVisible();
  await expect(widget).toHaveAttribute("href", "/neural-lab/");
  await widget.click();
  await expect(page).toHaveURL(/\/neural-lab\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Neural Lab" })).toBeVisible();
  await expect(page.getByText(/Daniel Gitelman, Vishwak Pabba, and Manav Jairam/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Read the archive entry" })).toHaveAttribute(
    "href",
    "/projects/1_project/",
  );

  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("[data-home-pager]")).toHaveAttribute(
    "data-active-page",
    "play",
  );
  await expect(page.locator('[data-launch-id="widget-play-neural-lab"]')).toBeFocused();

  await page.getByRole("button", { name: "Search" }).click();
  const dialog = page.getByRole("dialog", { name: "Search" });
  await dialog.getByRole("searchbox", { name: "Search ManavOS" }).fill("neural network");
  await expect(dialog.locator(".search-result-link").first()).toHaveAttribute(
    "href",
    "/neural-lab/",
  );
  await page.keyboard.press("Escape");

  await page.goto("/overview/");
  await expect(page.getByRole("link", { name: "Neural Lab" })).toHaveAttribute(
    "href",
    "/neural-lab/",
  );

  await page.goto("/projects/1_project/");
  await expect(page.getByRole("link", { name: "Open Neural Lab" })).toHaveAttribute(
    "href",
    "/neural-lab/",
  );
  expect(errors).toEqual([]);
});

test("Neural Lab controls step, pause, add points, and reset", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto("/neural-lab/");

  const lab = page.locator("[data-neural-lab]");
  await expect(lab).toHaveAttribute("data-model", "hidden");
  await expect(lab).toHaveAttribute("data-training", "paused");
  await expect(page.getByTestId("neural-step")).toHaveText("0");

  for (const name of ["Train", "Pause", "Step", "Reset", "Linear", "Hidden layer"]) {
    const button = page.getByRole("button", { name, exact: true });
    const box = await button.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
  }

  await page.getByRole("button", { name: "Step", exact: true }).click();
  await expect(page.getByTestId("neural-step")).toHaveText("1");
  const lossAfterStep = await page.getByTestId("neural-loss").innerText();

  await page.getByRole("button", { name: "Train", exact: true }).click();
  await expect(lab).toHaveAttribute("data-training", "running");
  await expect
    .poll(async () => Number(await page.getByTestId("neural-step").innerText()))
    .toBeGreaterThan(8);
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await expect(lab).toHaveAttribute("data-training", "paused");
  const pausedStep = await page.getByTestId("neural-step").innerText();
  await page.waitForTimeout(250);
  await expect(page.getByTestId("neural-step")).toHaveText(pausedStep);

  await page.getByRole("button", { name: "Linear", exact: true }).click();
  await expect(lab).toHaveAttribute("data-model", "linear");
  await expect(page.getByTestId("neural-step")).toHaveText("0");

  await page.getByLabel("Preset").selectOption("circle");
  await expect(lab).toHaveAttribute("data-preset", "circle");

  const canvas = page.getByTestId("neural-canvas");
  await page.getByRole("button", { name: "Add class 0", exact: true }).click();
  await canvas.click({ position: { x: 40, y: 40 } });

  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.getByTestId("neural-step")).toHaveText("0");
  expect(lossAfterStep).not.toEqual("");
  expect(errors).toEqual([]);
});

test("leaving Neural Lab stops training", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto("/neural-lab/");
  await page.getByRole("button", { name: "Train", exact: true }).click();
  await expect(page.locator("[data-neural-lab]")).toHaveAttribute(
    "data-training",
    "running",
  );
  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/neural-lab/");
  await expect(page.locator("[data-neural-lab]")).toHaveAttribute(
    "data-training",
    "paused",
  );
  await expect(page.getByTestId("neural-step")).toHaveText("0");
  expect(errors).toEqual([]);
});

test("Neural Lab stays readable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const response = await page.goto("/neural-lab/");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1, name: "Neural Lab" })).toBeVisible();
  await expect(page.getByText(/needs JavaScript/i)).toBeVisible();
  await expect(page.getByText(/Daniel Gitelman, Vishwak Pabba, and Manav Jairam/)).toBeVisible();
  await context.close();
});

test("Home initial JavaScript omits the trainer and stays within budget", async () => {
  const html = fs.readFileSync(path.join(process.cwd(), "out/index.html"), "utf8");
  const scripts = [...html.matchAll(/src="([^"]+\.js)"/g)].map((match) => match[1]);
  expect(scripts.length).toBeGreaterThan(0);

  let gzipped = 0;
  for (const src of scripts) {
    const source = fs.readFileSync(path.join(process.cwd(), "out", src.replace(/^\//, "")));
    expect(source.includes(Buffer.from("neural-lab-engine"))).toBe(false);
    gzipped += zlib.gzipSync(source).length;
  }
  expect(gzipped).toBeLessThanOrEqual(250 * 1024);

  const labHtml = fs.readFileSync(
    path.join(process.cwd(), "out/neural-lab/index.html"),
    "utf8",
  );
  const labScripts = [...labHtml.matchAll(/src="([^"]+\.js)"/g)].map((match) => match[1]);
  const labOnly = labScripts.filter((src) => !scripts.includes(src));
  expect(labOnly.length).toBeGreaterThan(0);
  const labBundle = labOnly
    .map((src) => fs.readFileSync(path.join(process.cwd(), "out", src.replace(/^\//, ""))))
    .join("\n");
  expect(labBundle).toContain("neural-lab-engine");
});
