import { expect, test, type Page } from "@playwright/test";

function stylePercent(style: string, property: "left" | "width"): number {
  const match = style.match(new RegExp(`${property}:\\s*([\\d.]+)%`));
  expect(match, `${property} in "${style}"`).not.toBeNull();
  return Number(match?.[1]);
}

async function barStyle(page: Page, span: string, layer: string): Promise<string> {
  const style = await page
    .locator(`[data-span="${span}"][data-layer="${layer}"]`)
    .getAttribute("style");
  expect(style).toBeTruthy();
  return style ?? "";
}

test("default trace selects the model call on the 1.2 s axis", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });

  await page.goto("/projects/agent-observability/");

  await expect(page.getByText("Illustrative trace · synthetic data")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Where did this request spend 1.2 seconds?" }),
  ).toBeVisible();
  await expect(page.getByText("Total wall-clock request time: 1200 ms")).toBeVisible();
  await expect(page.locator(".trace-axis")).toContainText("1,200 ms");

  const model = page.getByRole("button", { name: /Model call/ });
  await expect(model).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".trace-detail")).toHaveText(
    "Model call. 800 ms, about two-thirds of the 1.2-second request.",
  );

  const style = await barStyle(page, "model", "single");
  expect(stylePercent(style, "left")).toBeCloseTo((260 / 1200) * 100, 5);
  expect(stylePercent(style, "width")).toBeCloseTo((800 / 1200) * 100, 5);
  await expect(page.locator('[data-span="model"][data-layer="single"]')).toHaveCSS(
    "background-color",
    "rgb(161, 154, 244)",
  );

  const specimen = await page.locator(".trace-specimen").boundingBox();
  const realWorld = await page
    .getByRole("heading", { name: "Real-world observability work" })
    .boundingBox();
  expect(specimen).not.toBeNull();
  expect(realWorld).not.toBeNull();
  expect(realWorld!.y).toBeGreaterThan(specimen!.y + specimen!.height - 1);

  expect(errors).toEqual([]);
});

test("span selection works by click and keyboard", async ({ page }) => {
  await page.goto("/projects/agent-observability/");

  const retrieve = page.getByRole("button", { name: /Retrieve context/ });
  await retrieve.click();
  await expect(retrieve).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: /Model call/ })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await expect(page.locator(".trace-detail")).toHaveText(
    "Retrieve context. 200 ms fetching context before the model call.",
  );

  const format = page.getByRole("button", { name: /Format response/ });
  await format.focus();
  await page.keyboard.press("Enter");
  await expect(format).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".trace-detail")).toHaveText(
    "Format response. 100 ms preparing the result after generation.",
  );

  await retrieve.focus();
  await page.keyboard.press("Space");
  await expect(retrieve).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".trace-detail")).toHaveText(
    "Retrieve context. 200 ms fetching context before the model call.",
  );
});

test("compare mode shares a 2,000 ms axis and states the 800 ms gap", async ({ page }) => {
  await page.goto("/projects/agent-observability/");

  await page.getByRole("button", { name: "Compare slower request" }).click();
  await expect(page.getByRole("button", { name: "Compare slower request" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("button", { name: "1.2 s request" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );

  await expect(
    page.getByText(
      "Upper bar = original request. Lower bar = slower request. Both share a 2,000 ms axis.",
    ),
  ).toBeVisible();
  await expect(page.locator(".trace-axis")).toContainText("2,000 ms");
  await expect(page.locator(".trace-axis")).not.toContainText("1,200 ms");
  await expect(page.getByText("The slower request is +800 ms longer.")).toBeVisible();
  await expect(page.locator(".trace-detail")).toHaveText(
    "The model call grows from 800 to 1,600 ms. It accounts for all 800 ms of extra wall time in this example.",
  );
  await expect(page.locator('[data-layer="single"]')).toHaveCount(0);

  const upper = await barStyle(page, "model", "upper");
  const lower = await barStyle(page, "model", "lower");
  expect(stylePercent(upper, "left")).toBeCloseTo((260 / 2000) * 100, 5);
  expect(stylePercent(upper, "width")).toBeCloseTo((800 / 2000) * 100, 5);
  expect(stylePercent(lower, "left")).toBeCloseTo((260 / 2000) * 100, 5);
  expect(stylePercent(lower, "width")).toBeCloseTo((1600 / 2000) * 100, 5);

  await page.getByRole("button", { name: /Retrieve context/ }).click();
  await expect(page.locator(".trace-detail")).toHaveText(
    "Retrieval stays at 200 ms in both requests. It adds none of the 800 ms difference.",
  );
  await page.getByRole("button", { name: /Format response/ }).click();
  await expect(page.locator(".trace-detail")).toHaveText(
    "Formatting starts later but still takes 100 ms in each request. The delay came earlier.",
  );
});

test("phone layout places the detail under the rows", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects/agent-observability/");

  const rows = await page.locator(".trace-rows").boundingBox();
  const detail = await page.locator(".trace-detail").boundingBox();
  expect(rows).not.toBeNull();
  expect(detail).not.toBeNull();
  expect(detail!.y).toBeGreaterThanOrEqual(rows!.y + rows!.height - 1);
  expect(detail!.x).toBeLessThan(rows!.x + rows!.width / 2);
});

test("wide layout places the detail beside the chart", async ({ page }) => {
  await page.setViewportSize({ width: 1180, height: 820 });
  await page.goto("/projects/agent-observability/");

  const rows = await page.locator(".trace-rows").boundingBox();
  const detail = await page.locator(".trace-detail").boundingBox();
  expect(rows).not.toBeNull();
  expect(detail).not.toBeNull();
  expect(detail!.x).toBeGreaterThanOrEqual(rows!.x + rows!.width - 1);
});

test("trace explanation stays in the static page with JavaScript disabled", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();

  const response = await page.goto("/projects/agent-observability/");
  expect(response?.status()).toBe(200);
  await expect(page.getByText("Total wall-clock request time: 1200 ms")).toBeVisible();
  await expect(
    page.getByText("Model call. 800 ms, about two-thirds of the 1.2-second request."),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Why averages hid the slow turn" })).toHaveAttribute(
    "href",
    "/notes/why-averages-hid-the-slow-turn/",
  );

  await context.close();
});

test("deep link selects sample and span and survives hard refresh", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });

  await page.goto("/projects/agent-observability/?sample=slow&span=retrieve");

  await expect(page.getByRole("button", { name: "Compare slower request" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".trace-axis")).toContainText("2,000 ms");
  await expect(page.getByRole("button", { name: /Retrieve context/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".trace-detail")).toHaveText(
    "Retrieval stays at 200 ms in both requests. It adds none of the 800 ms difference.",
  );

  await page.reload();
  await expect(page.getByRole("button", { name: "Compare slower request" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("button", { name: /Retrieve context/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".trace-axis")).toContainText("2,000 ms");

  expect(errors).toEqual([]);
});

test("selection updates the shareable URL and clearing defaults removes query params", async ({
  page,
}) => {
  await page.goto("/projects/agent-observability/");

  await page.getByRole("button", { name: "Compare slower request" }).click();
  await page.getByRole("button", { name: /Format response/ }).click();
  await expect(page).toHaveURL(/\/projects\/agent-observability\/\?sample=slow&span=format$/);

  await page.reload();
  await expect(page.getByRole("button", { name: "Compare slower request" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("button", { name: /Format response/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.getByRole("button", { name: "1.2 s request" }).click();
  await page.getByRole("button", { name: /Model call/ }).click();
  await expect(page).toHaveURL(/\/projects\/agent-observability\/$/);
  await expect(page).not.toHaveURL(/\?/);
});

test("unknown query values fall back silently without console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });

  await page.goto("/projects/agent-observability/?sample=invalid&span=unknown");
  await expect(page.getByRole("button", { name: "1.2 s request" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("button", { name: /Model call/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.goto("/projects/agent-observability/?sample=slow&span=bogus");
  await expect(page.getByRole("button", { name: "Compare slower request" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("button", { name: /Model call/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".trace-axis")).toContainText("2,000 ms");

  expect(errors).toEqual([]);
});

test("copy link writes the shareable URL and clears confirmation on selection change", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      writable: true,
      value: {
        writeText: async (text: string) => {
          (window as unknown as { __copiedText?: string }).__copiedText = text;
        },
      },
    });
  });

  await page.goto("/projects/agent-observability/");
  await page.getByRole("button", { name: "Compare slower request" }).click();
  await page.getByRole("button", { name: /Format response/ }).click();

  await page.getByRole("button", { name: "Copy link" }).click();
  await expect(page.getByText("Link copied")).toBeVisible();

  const copied = await page.evaluate(
    () => (window as unknown as { __copiedText?: string }).__copiedText,
  );
  expect(copied).toMatch(/\/projects\/agent-observability\/\?sample=slow&span=format$/);

  await page.getByRole("button", { name: /Retrieve context/ }).click();
  await expect(page.getByText("Link copied")).toHaveCount(0);
});

test("copy link shows a selectable fallback when clipboard write fails", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      writable: true,
      value: {
        writeText: async () => {
          throw new Error("clipboard denied");
        },
      },
    });
  });

  await page.goto("/projects/agent-observability/");
  await page.getByRole("button", { name: "Compare slower request" }).click();
  await page.getByRole("button", { name: /Format response/ }).click();

  await page.getByRole("button", { name: "Copy link" }).click();
  await expect(page.getByText("Link copied")).toHaveCount(0);

  const fallback = page.getByRole("textbox", { name: "Shareable link" });
  await expect(fallback).toBeVisible();
  await expect(fallback).toHaveAttribute("readonly", "");
  await expect(fallback).toHaveValue(/\/projects\/agent-observability\/\?sample=slow&span=format$/);
});
