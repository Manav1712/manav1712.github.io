import { expect, test, type Page } from "@playwright/test";
import { collectPageErrors } from "./console";

async function expectVeilGone(page: Page) {
  await expect(page.locator(".shell-transition-veil")).toHaveCount(0, {
    timeout: 5_000,
  });
}

test("Desk notebook launch and Home return restores focus when possible", async ({
  page,
}) => {
  const errors = collectPageErrors(page);

  await page.goto("/");
  const notebook = page.locator('[data-launch-id="widget-notebook"]');
  await expect(notebook).toBeVisible();

  await notebook.click();
  await expect(page).toHaveURL(/\/notes\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Notes" })).toBeVisible();
  await expectVeilGone(page);

  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Manav Jairam" })).toBeVisible();
  await expectVeilGone(page);
  await expect(page.locator("[data-home-pager]")).toHaveAttribute(
    "data-active-page",
    "desk",
  );

  const returnedTile = page.locator('[data-launch-id="widget-notebook"]');
  await expect(returnedTile).toBeVisible();
  await expect(returnedTile).toBeFocused();

  expect(errors).toEqual([]);
});

test("Play launch returns to Play and focuses the originating tile", async ({
  page,
}) => {
  const errors = collectPageErrors(page);

  await page.goto("/");
  await page.getByRole("button", { name: "Play" }).click();
  const calcTile = page.locator('[data-launch-id="widget-play-calculator"]');
  await expect(calcTile).toBeVisible();

  await calcTile.click();
  await expect(page).toHaveURL(/\/calculator\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Calculator" })).toBeVisible();
  await expectVeilGone(page);

  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expectVeilGone(page);
  await expect(page.locator("[data-home-pager]")).toHaveAttribute(
    "data-active-page",
    "play",
  );
  await expect(page.getByRole("button", { name: "Play" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(page.locator('[data-launch-id="widget-play-calculator"]')).toBeFocused();

  expect(errors).toEqual([]);
});

test("cold deep-link Home return lands on Desk without a stuck transition veil", async ({
  page,
}) => {
  const errors = collectPageErrors(page);

  await page.goto("/notes/");
  await expect(page.getByRole("heading", { level: 1, name: "Notes" })).toBeVisible();

  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Manav Jairam" })).toBeVisible();
  await expectVeilGone(page);
  await expect(page.locator("[data-home-pager]")).toHaveAttribute(
    "data-active-page",
    "desk",
  );

  expect(errors).toEqual([]);
});

test("dock Notes launch lands on /notes/", async ({ page }) => {
  const errors = collectPageErrors(page);

  await page.goto("/");
  await page.locator('[data-launch-id="dock-notes"]').click();
  await expect(page).toHaveURL(/\/notes\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Notes" })).toBeVisible();
  await expectVeilGone(page);

  expect(errors).toEqual([]);
});

test("Play New note widget keeps a new-tab-safe href", async ({ page }) => {
  const errors = collectPageErrors(page);

  await page.goto("/");
  await page.getByRole("button", { name: "Play" }).click();
  await expect(page.locator('[data-launch-id="widget-play-new-note"]')).toHaveAttribute(
    "href",
    "/notes/?compose=1",
  );

  expect(errors).toEqual([]);
});

test("rapid double dock navigation clears the veil and lands on a valid app", async ({
  page,
}) => {
  const errors = collectPageErrors(page);

  await page.goto("/");
  await page.locator('[data-launch-id="dock-files"]').click();
  await page
    .locator('[data-launch-id="dock-notes"]')
    .click({ timeout: 400 })
    .catch(() => undefined);

  await expect(page).toHaveURL(/\/(projects|notes)\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expectVeilGone(page);

  expect(errors).toEqual([]);
});

test("reduced motion Home → Play → Files → Home restores Play and focus", async ({
  browser,
}) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  const errors = collectPageErrors(page);

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Manav Jairam" })).toBeVisible();

  await page.getByRole("button", { name: "Play" }).click();
  await page.locator('[data-launch-id="shortcut-play-files"]').click();
  await expect(page).toHaveURL(/\/projects\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Files" })).toBeVisible();
  await expectVeilGone(page);

  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Manav Jairam" })).toBeVisible();
  await expectVeilGone(page);
  await expect(page.locator("[data-home-pager]")).toHaveAttribute(
    "data-active-page",
    "play",
  );
  await expect(page.locator('[data-launch-id="shortcut-play-files"]')).toBeFocused();

  expect(errors).toEqual([]);
  await context.close();
});
