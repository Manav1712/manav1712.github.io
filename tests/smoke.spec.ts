import { expect, test } from "@playwright/test";
import { collectPageErrors } from "./console";

test("home page renders static export without runtime errors", async ({ page }) => {
  const errors = collectPageErrors(page);

  const response = await page.goto("/");
  expect(response?.status()).toBe(200);

  await expect(page).toHaveTitle(/Manav Jairam/);
  await expect(page.getByRole("heading", { level: 1, name: "Manav Jairam" })).toBeVisible();

  const viewport = await page.locator('meta[name="viewport"]').getAttribute("content");
  expect(viewport).toContain("viewport-fit=cover");
  expect(viewport).not.toContain("user-scalable=no");

  expect(errors).toEqual([]);
});

test("static 404 recovery page links back home", async ({ page }) => {
  const response = await page.goto("/404.html");
  expect(response?.status()).toBe(200);

  await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
  const homeLink = page.getByRole("link", { name: "Return Home" });
  await expect(homeLink).toHaveAttribute("href", "/");
});
