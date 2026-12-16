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

  await page.goto("/projects/agent-observability/?sample=slow&span=retrieve");
  await expect(
    page.getByText("Model call. 800 ms, about two-thirds of the 1.2-second request."),
  ).toBeVisible();
  await expect(
    page.getByText(
      "Retrieval stays at 200 ms in both requests. It adds none of the 800 ms difference.",
    ),
  ).toHaveCount(0);

  await context.close();
});

function isWebKitPrefetchNoise(message: string): boolean {
  return message.includes("access control checks");
}

test("deep link restores the slow retrieve span after refresh", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => {
    if (!isWebKitPrefetchNoise(err.message)) {
      errors.push(err.message);
    }
  });
  page.on("console", (msg) => {
    if (msg.type() !== "error" || isWebKitPrefetchNoise(msg.text())) {
      return;
    }
    errors.push(msg.text());
  });

  await page.goto("/projects/agent-observability/?sample=slow&span=retrieve");
  await expect(page.getByRole("button", { name: "Compare slower request" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("button", { name: /Retrieve context/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".trace-detail")).toHaveText(
    "Retrieval stays at 200 ms in both requests. It adds none of the 800 ms difference.",
  );

  await page.reload();
  await expect(page.locator(".trace-detail")).toHaveText(
    "Retrieval stays at 200 ms in both requests. It adds none of the 800 ms difference.",
  );
  expect(errors).toEqual([]);
});

test("unknown trace query values fall back to the default span", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });

  await page.goto("/projects/agent-observability/?sample=nope&span=bogus");
  await expect(page.getByRole("button", { name: "1.2 s request" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("button", { name: /Model call/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".trace-detail")).toHaveText(
    "Model call. 800 ms, about two-thirds of the 1.2-second request.",
  );
  await expect(page).toHaveURL(/\/projects\/agent-observability\/$/);
  expect(errors).toEqual([]);
});

test("span selection updates the query without a new history entry", async ({ page }) => {
  await page.goto("/projects/");
  if ((page.viewportSize()?.width ?? 0) < 700) {
    await page.goto("/projects/#featured-work");
  }

  await page.getByRole("link", { name: "Inside an agent trace" }).click();
  await expect(page).toHaveURL(/\/projects\/agent-observability\/$/);

  const lengthBefore = await page.evaluate(() => history.length);
  await page.getByRole("button", { name: /Retrieve context/ }).click();
  await expect(page).toHaveURL(/[?&]sample=base(?:&|$)/);
  await expect(page).toHaveURL(/[?&]span=retrieve(?:&|$)/);
  expect(await page.evaluate(() => history.length)).toBe(lengthBefore);

  await page.goBack();
  await expect(page).toHaveURL(/\/projects\/(?:#featured-work)?$/);
  await expect(page).not.toHaveURL(/agent-observability/);
});

test("copy link writes the current selection", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "clipboard permissions are granted in Chromium");
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/projects/agent-observability/");

  await page.getByRole("button", { name: "Copy link" }).click();
  await expect(page.getByText("Link copied")).toBeVisible();
  const defaultLink = await page.evaluate(() => navigator.clipboard.readText());
  expect(defaultLink).toContain("/projects/agent-observability/");
  expect(defaultLink).toContain("sample=base");
  expect(defaultLink).toContain("span=model");
  await expect(page).toHaveURL(/\/projects\/agent-observability\/$/);

  await page.getByRole("button", { name: "Compare slower request" }).click();
  await page.getByRole("button", { name: /Retrieve context/ }).click();
  await page.getByRole("button", { name: "Copy link" }).click();
  await expect(page.getByText("Link copied")).toBeVisible();
  const sharedLink = await page.evaluate(() => navigator.clipboard.readText());
  expect(sharedLink).toContain("sample=slow");
  expect(sharedLink).toContain("span=retrieve");
});

test("copy link shows a selectable URL when the clipboard rejects", async ({ page }) => {
  await page.addInitScript(() => {
    const rejectWrite = () => Promise.reject(new Error("denied"));
    const clipboard = { writeText: rejectWrite };
    try {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: clipboard,
      });
    } catch {
      Object.assign(navigator, { clipboard });
    }
  });

  await page.goto("/projects/agent-observability/?sample=slow&span=model");
  await page.getByRole("button", { name: "Copy link" }).click();

  const fallback = page.getByRole("textbox", { name: "Shareable trace link" });
  await expect(fallback).toBeVisible();
  await expect(fallback).toHaveValue(/sample=slow/);
  await expect(fallback).toHaveValue(/span=model/);
  await expect(fallback).toHaveAttribute("readonly", "");
  await expect
    .poll(() =>
      fallback.evaluate((element) => {
        const field = element as HTMLInputElement;
        return (field.selectionEnd ?? 0) - (field.selectionStart ?? 0);
      }),
    )
    .toBeGreaterThan(0);
  await expect(page.getByText("Link copied")).toHaveCount(0);
});
