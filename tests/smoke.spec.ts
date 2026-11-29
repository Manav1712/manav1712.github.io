import { expect, test } from "@playwright/test";

test("home page renders static export without runtime errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });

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
