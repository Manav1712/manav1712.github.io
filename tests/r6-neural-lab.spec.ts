import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { expect, test, type Page } from "@playwright/test";
import {
  computeAccuracy,
  computeLoss,
  createTrainer,
  inspect,
  trainSteps,
} from "../src/components/apps/neural/engine";
import { PROBABILITY_TOLERANCE } from "../src/components/apps/neural/drawField";
import { buildPresetPoints } from "../src/content/neuralPresets";
import { collectPageErrors } from "./console";

const XOR_PIN = 0;
const XOR_COMPARE_STEPS = 1200;

async function openInspectorIfNeeded(page: Page) {
  const picker = page.getByTestId("neural-sample-picker");
  if (await picker.isVisible()) {
    return;
  }
  await page.getByRole("button", { name: "Inspector", exact: true }).click();
  await expect(picker).toBeVisible();
}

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

test("inspect exposes linear contributions and hidden unit terms", () => {
  const points = buildPresetPoints("xor");
  const pin = points[XOR_PIN];
  const linear = inspect(createTrainer("linear"), pin.x, pin.y);
  const hidden = inspect(createTrainer("hidden"), pin.x, pin.y);
  expect(linear.linear).not.toBeNull();
  expect(linear.hidden).toBeNull();
  expect(hidden.hidden?.units).toHaveLength(4);
  expect(hidden.linear).toBeNull();
  const reconstructed =
    (linear.linear?.xContribution ?? 0) +
    (linear.linear?.yContribution ?? 0) +
    (linear.linear?.bias ?? 0);
  expect(reconstructed).toBeCloseTo(linear.logit, 10);
});

test("recorded XOR fixture: hidden model beats linear on the same pinned sample", () => {
  const points = buildPresetPoints("xor");
  const pin = points[XOR_PIN];
  const linear0 = createTrainer("linear");
  const hidden0 = createTrainer("hidden");
  const linear = trainSteps(createTrainer("linear"), points, XOR_COMPARE_STEPS);
  const hidden = trainSteps(createTrainer("hidden"), points, XOR_COMPARE_STEPS);
  const linearPin = inspect(linear, pin.x, pin.y);
  const hiddenPin = inspect(hidden, pin.x, pin.y);

  const recorded = {
    pin: { index: XOR_PIN, x: pin.x, y: pin.y, label: pin.label },
    steps: XOR_COMPARE_STEPS,
    linearInitial: {
      probability: inspect(linear0, pin.x, pin.y).probability,
      loss: computeLoss(linear0, points),
      accuracy: computeAccuracy(linear0, points),
    },
    hiddenInitial: {
      probability: inspect(hidden0, pin.x, pin.y).probability,
      loss: computeLoss(hidden0, points),
      accuracy: computeAccuracy(hidden0, points),
    },
    linearTrained: {
      probability: linearPin.probability,
      predicted: linearPin.predicted,
      loss: computeLoss(linear, points),
      accuracy: computeAccuracy(linear, points),
    },
    hiddenTrained: {
      probability: hiddenPin.probability,
      predicted: hiddenPin.predicted,
      loss: computeLoss(hidden, points),
      accuracy: computeAccuracy(hidden, points),
    },
  };

  expect(recorded.hiddenTrained.loss).toBeLessThan(recorded.linearTrained.loss);
  expect(recorded.hiddenTrained.accuracy).toBeGreaterThan(
    recorded.linearTrained.accuracy,
  );
  expect(recorded.linearTrained.accuracy).toBeLessThan(0.85);
  expect(recorded.hiddenTrained.accuracy).toBeGreaterThan(0.95);
  test.info().annotations.push({
    type: "xor-comparison",
    description: JSON.stringify(recorded),
  });
  fs.mkdirSync("/tmp/manavos-v3/neural-lab", { recursive: true });
  fs.writeFileSync(
    "/tmp/manavos-v3/neural-lab/xor-engine-comparison.json",
    `${JSON.stringify(recorded, null, 2)}\n`,
  );
});

test("Home page 2 Neural Lab tile returns to page 2 and Search finds the lab", async ({
  page,
}) => {
  const errors = collectPageErrors(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Page 2 of 2" }).click();

  const tile = page.locator('[data-launch-id="grid-2-neural-lab"]');
  await expect(tile).toBeVisible();
  await expect(tile).toHaveAttribute("href", "/neural-lab/");
  await tile.click();
  await expect(page).toHaveURL(/\/neural-lab\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Neural Lab" })).toBeVisible();
  await page.getByRole("button", { name: "Info", exact: true }).click();
  await expect(
    page.getByText(/Daniel Gitelman, Vishwak Pabba, and Manav Jairam/),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Read the archive entry" })).toHaveAttribute(
    "href",
    "/projects/1_project/",
  );
  await expect(
    page.getByRole("link", { name: "Open the original demo" }),
  ).toHaveAttribute("href", "https://dgitelman1.github.io/Neural-Network-Visualization/");
  await expect(
    page.getByRole("link", { name: "Group project repository" }),
  ).toHaveAttribute("href", "https://github.com/Manav1712/Neural-Network-Viz");

  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("[data-home-pager]")).toHaveAttribute(
    "data-active-page",
    "2",
  );
  await expect(page.locator('[data-launch-id="grid-2-neural-lab"]')).toBeFocused();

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

test("Neural Lab opens on paused XOR with a large decision field", async ({
  page,
}) => {
  const errors = collectPageErrors(page);
  await page.setViewportSize({ width: 1363, height: 936 });
  await page.goto("/neural-lab/");

  const lab = page.locator("[data-neural-lab]");
  await expect(lab).toHaveAttribute("data-model", "linear");
  await expect(lab).toHaveAttribute("data-preset", "xor");
  await expect(lab).toHaveAttribute("data-training", "paused");
  await expect(lab).toHaveAttribute("data-mode", "inspect");
  await expect(page.getByTestId("neural-step")).toHaveText("0");
  await expect(page.locator(".neural-metric", { hasText: "Training loss" })).toBeVisible();
  await expect(page.locator(".neural-metric", { hasText: "Training accuracy" })).toBeVisible();
  await expect(page.getByText(/held-out|test accuracy|validation/i)).toHaveCount(0);

  const canvas = page.getByTestId("neural-canvas");
  const box = await canvas.boundingBox();
  expect(box).toBeTruthy();
  expect(box!.y).toBeLessThanOrEqual(120);
  expect(box!.width).toBeGreaterThanOrEqual(480);
  expect(box!.height).toBeGreaterThanOrEqual(480);

  await page.setViewportSize({ width: 820, height: 1180 });
  const tabletCanvas = await page.getByTestId("neural-canvas").boundingBox();
  const tabletInspector = await page.locator(".neural-inspector").boundingBox();
  expect(tabletCanvas).toBeTruthy();
  expect(tabletInspector).toBeTruthy();
  expect(tabletCanvas!.x + tabletCanvas!.width).toBeLessThanOrEqual(
    tabletInspector!.x + 1,
  );
  expect(errors).toEqual([]);
});

test("Neural Lab controls step, pause, add points, and reset", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto("/neural-lab/");

  const lab = page.locator("[data-neural-lab]");
  await expect(lab).toHaveAttribute("data-training", "paused");
  await expect(page.getByTestId("neural-step")).toHaveText("0");

  for (const name of ["Run", "Pause", "Step", "Reset", "Linear", "Hidden layer"]) {
    const button = page.getByRole("button", { name, exact: true });
    const box = await button.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
  }

  await openInspectorIfNeeded(page);
  await page.getByTestId("neural-sample-picker").selectOption("0");
  const initialProbability = await page.getByTestId("neural-probability").innerText();

  await page.getByRole("button", { name: "Step", exact: true }).click();
  await expect(page.getByTestId("neural-step")).toHaveText("1");
  const lossAfterStep = await page.getByTestId("neural-loss").innerText();

  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(lab).toHaveAttribute("data-training", "running");
  await expect
    .poll(async () => Number(await page.getByTestId("neural-step").innerText()))
    .toBeGreaterThan(8);
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await expect(lab).toHaveAttribute("data-training", "paused");
  const pausedStep = await page.getByTestId("neural-step").innerText();
  await page.waitForTimeout(250);
  await expect(page.getByTestId("neural-step")).toHaveText(pausedStep);

  const pointsBeforeSwitch = await lab.getAttribute("data-point-count");
  await page.getByRole("button", { name: "Hidden layer", exact: true }).click();
  await expect(lab).toHaveAttribute("data-model", "hidden");
  await expect(lab).toHaveAttribute("data-point-count", pointsBeforeSwitch ?? "");
  await expect(lab).toHaveAttribute("data-selected-index", "0");
  await expect(page.getByTestId("neural-step")).toHaveText("0");

  await page.getByLabel("Preset").selectOption("circle");
  await expect(lab).toHaveAttribute("data-preset", "circle");
  await expect(lab).toHaveAttribute("data-selected-index", "");

  const canvas = page.getByTestId("neural-canvas");
  await page.getByRole("button", { name: "Add class 0", exact: true }).click();
  await expect(lab).toHaveAttribute("data-mode", "add");
  const countBefore = Number(await lab.getAttribute("data-point-count"));
  await canvas.click({ position: { x: 40, y: 40 } });
  await expect(lab).toHaveAttribute("data-point-count", String(countBefore + 1));

  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.getByTestId("neural-step")).toHaveText("0");
  await page.getByLabel("Preset").selectOption("xor");
  await page.getByRole("button", { name: "Linear", exact: true }).click();
  await openInspectorIfNeeded(page);
  await page.getByTestId("neural-sample-picker").selectOption("0");
  await expect(page.getByTestId("neural-probability")).toHaveText(initialProbability);
  expect(lossAfterStep).not.toEqual("");
  expect(errors).toEqual([]);
});

test("pinned sample readouts agree with the engine and survive one step", async ({
  page,
}) => {
  const errors = collectPageErrors(page);
  await page.goto("/neural-lab/");
  const points = buildPresetPoints("xor");
  const pin = points[XOR_PIN];

  await openInspectorIfNeeded(page);
  await page.getByTestId("neural-sample-picker").selectOption(String(XOR_PIN));
  await expect(page.getByTestId("neural-actual-class")).toHaveText(String(pin.label));

  const linear0 = inspect(createTrainer("linear"), pin.x, pin.y);
  await expect(page.getByTestId("neural-predicted-class")).toHaveText(
    String(linear0.predicted),
  );
  expect(
    Math.abs(Number(await page.getByTestId("neural-probability").innerText()) - linear0.probability),
  ).toBeLessThanOrEqual(PROBABILITY_TOLERANCE);

  await page.getByRole("button", { name: "Step", exact: true }).click();
  const linear1 = inspect(trainSteps(createTrainer("linear"), points, 1), pin.x, pin.y);
  expect(
    Math.abs(Number(await page.getByTestId("neural-probability").innerText()) - linear1.probability),
  ).toBeLessThanOrEqual(PROBABILITY_TOLERANCE);
  expect(
    Math.abs(
      Number(await page.getByTestId("neural-loss").innerText()) -
        computeLoss(trainSteps(createTrainer("linear"), points, 1), points),
    ),
  ).toBeLessThanOrEqual(0.001);

  await page.keyboard.press("Tab");
  const canvas = page.getByTestId("neural-canvas");
  await canvas.focus();
  await canvas.press("ArrowRight");
  await expect(page.locator("[data-neural-lab]")).toHaveAttribute(
    "data-selected-index",
    "1",
  );
  expect(errors).toEqual([]);
});

test("mobile first viewport keeps the plot and Run with a collapsed inspector", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/neural-lab/");
  const canvas = page.getByTestId("neural-canvas");
  await expect(canvas).toBeVisible();
  await expect(page.getByRole("button", { name: "Run", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Step", exact: true })).toBeVisible();
  const canvasBox = await canvas.boundingBox();
  const runBox = await page.getByRole("button", { name: "Run", exact: true }).boundingBox();
  expect(canvasBox!.y + canvasBox!.height).toBeLessThanOrEqual(844);
  expect(runBox!.y + runBox!.height).toBeLessThanOrEqual(844);
  await expect(page.getByTestId("neural-sample-picker")).toBeHidden();
  await page.getByRole("button", { name: "Inspector", exact: true }).click();
  await expect(page.getByTestId("neural-sample-picker")).toBeVisible();
});

test("leaving Neural Lab stops training", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto("/neural-lab/");
  await page.getByRole("button", { name: "Run", exact: true }).click();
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
  await expect(page.getByRole("link", { name: "Read the archive entry" })).toBeVisible();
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
