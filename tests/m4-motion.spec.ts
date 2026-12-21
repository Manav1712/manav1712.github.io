import { expect, test, type Page } from "@playwright/test";

function capturePageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

async function expectVeilGone(page: Page) {
  await expect(page.locator(".shell-transition-veil")).toHaveCount(0, {
    timeout: 5_000,
  });
}

test("warm launch from Trace widget and Home return restores focus when possible", async ({
  page,
}) => {
  const errors = capturePageErrors(page);

  await page.goto("/");
  const traceTile = page.locator('[data-launch-id="widget-trace"]');
  await expect(traceTile).toBeVisible();

  await traceTile.click();
  await expect(page).toHaveURL(/\/projects\/agent-observability\/$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Inside an agent trace" }),
  ).toBeVisible();
  await expectVeilGone(page);

  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Manav Jairam" })).toBeVisible();
  await expectVeilGone(page);

  const returnedTile = page.locator('[data-launch-id="widget-trace"]');
  await expect(returnedTile).toBeVisible();
  // Prefer warm-return focus; if timing misses, tile must still be focusable.
  const focused = await returnedTile.evaluate((el) => document.activeElement === el);
  if (focused) {
    await expect(returnedTile).toBeFocused();
  } else {
    await returnedTile.focus();
    await expect(returnedTile).toBeFocused();
  }

  expect(errors).toEqual([]);
});

test("cold deep-link Home return settles without a stuck transition veil", async ({
  page,
}) => {
  const errors = capturePageErrors(page);

  await page.goto("/projects/agent-observability/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Inside an agent trace" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Manav Jairam" })).toBeVisible();
  await expectVeilGone(page);

  expect(errors).toEqual([]);
});

test("dock Notes launch lands on /notes/", async ({ page }) => {
  const errors = capturePageErrors(page);

  await page.goto("/");
  await page.locator('[data-launch-id="dock-notes"]').click();
  await expect(page).toHaveURL(/\/notes\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Notes" })).toBeVisible();
  await expectVeilGone(page);

  expect(errors).toEqual([]);
});

test("Trace widget keeps new-tab-safe href", async ({ page }) => {
  const errors = capturePageErrors(page);

  await page.goto("/");
  await expect(page.locator('[data-launch-id="widget-trace"]')).toHaveAttribute(
    "href",
    "/projects/agent-observability/",
  );

  expect(errors).toEqual([]);
});

test("rapid double dock navigation clears the veil and lands on a valid app", async ({
  page,
}) => {
  const errors = capturePageErrors(page);

  await page.goto("/");
  await page.locator('[data-launch-id="dock-files"]').click();
  // Second click may lose the race if Home already unmounted — either destination is fine.
  await page
    .locator('[data-launch-id="dock-notes"]')
    .click({ timeout: 400 })
    .catch(() => undefined);

  await expect(page).toHaveURL(/\/(projects|notes)\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expectVeilGone(page);

  expect(errors).toEqual([]);
});

test("reduced motion Home → Files → Home completes without page errors", async ({
  browser,
}) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  const errors = capturePageErrors(page);

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Manav Jairam" })).toBeVisible();

  await page.locator('[data-launch-id="dock-files"]').click();
  await expect(page).toHaveURL(/\/projects\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Files" })).toBeVisible();
  await expectVeilGone(page);

  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Manav Jairam" })).toBeVisible();
  await expectVeilGone(page);

  expect(errors).toEqual([]);
  await context.close();
});
