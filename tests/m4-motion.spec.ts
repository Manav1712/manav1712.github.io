import { expect, test, type Page } from "@playwright/test";
import { collectPageErrors } from "./console";

async function expectVeilGone(page: Page) {
  await expect(page.locator(".shell-transition-veil")).toHaveCount(0, {
    timeout: 5_000,
  });
}

test("page 1 Notes launch and Home return restores focus when possible", async ({
  page,
}) => {
  const errors = collectPageErrors(page);

  await page.goto("/");
  const notes = page.locator('[data-launch-id="grid-1-notes"]');
  await expect(notes).toBeVisible();

  await notes.click();
  await expect(page).toHaveURL(/\/notes\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Notes" })).toBeVisible();
  await expectVeilGone(page);

  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Manav Jairam" })).toBeVisible();
  await expectVeilGone(page);
  await expect(page.locator("[data-home-pager]")).toHaveAttribute(
    "data-active-page",
    "1",
  );

  const returnedTile = page.locator('[data-launch-id="grid-1-notes"]');
  await expect(returnedTile).toBeVisible();
  await expect(returnedTile).toBeFocused();

  expect(errors).toEqual([]);
});

test("page 2 launch returns to page 2 and focuses the originating tile", async ({
  page,
}) => {
  const errors = collectPageErrors(page);

  await page.goto("/");
  await page.getByRole("button", { name: "Page 2 of 2" }).click();
  const calcTile = page.locator('[data-launch-id="grid-2-calculator"]');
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
    "2",
  );
  await expect(page.getByRole("button", { name: "Page 2 of 2" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(page.locator('[data-launch-id="grid-2-calculator"]')).toBeFocused();

  expect(errors).toEqual([]);
});

test("cold deep-link Home return lands on page 1 without a stuck transition veil", async ({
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
    "1",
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

test("Files grid icon keeps a new-tab-safe href", async ({ page }) => {
  const errors = collectPageErrors(page);

  await page.goto("/");
  await expect(page.locator('[data-launch-id="grid-1-files"]')).toHaveAttribute(
    "href",
    "/projects/",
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
  await expect(
    page.getByRole("heading", { level: 1, name: /^(Files|Notes)$/ }),
  ).toBeVisible();
  await expectVeilGone(page);

  expect(errors).toEqual([]);
});

test("reduced motion Home → page 2 → Calculator → Home restores page 2 and focus", async ({
  browser,
}) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  const errors = collectPageErrors(page);

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Manav Jairam" })).toBeVisible();

  await page.getByRole("button", { name: "Page 2 of 2" }).click();
  await page.locator('[data-launch-id="grid-2-calculator"]').click();
  await expect(page).toHaveURL(/\/calculator\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Calculator" })).toBeVisible();
  await expectVeilGone(page);

  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Manav Jairam" })).toBeVisible();
  await expectVeilGone(page);
  await expect(page.locator("[data-home-pager]")).toHaveAttribute(
    "data-active-page",
    "2",
  );
  await expect(page.locator('[data-launch-id="grid-2-calculator"]')).toBeFocused();

  expect(errors).toEqual([]);
  await context.close();
});
