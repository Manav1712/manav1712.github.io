import { expect, test } from "@playwright/test";
import { collectPageErrors } from "./console";

test("navigates Home -> Files -> research record -> Back -> Home", async ({
  page,
}) => {
  const errors = collectPageErrors(page);

  await page.goto("/");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://manav1712.github.io/",
  );

  await page
    .getByRole("navigation", { name: "Core apps" })
    .getByRole("link", { name: "Files" })
    .click();
  await expect(page).toHaveURL(/\/projects\/$/);
  await expect(page).toHaveTitle("Files · Manav Jairam");
  await expect(page.getByRole("heading", { level: 1, name: "Files" })).toBeVisible();
  await expect(page.locator("#work")).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://manav1712.github.io/projects/",
  );

  const researchLink = page.getByRole("link", {
    name: "Learning for Optimization under Uncertainty",
  });
  if (!(await researchLink.isVisible())) {
    await page.getByRole("link", { name: "Research" }).click();
    await expect(researchLink).toBeVisible();
  }
  await researchLink.click();
  await expect(page).toHaveURL(/\/projects\/princeton\/$/);
  await expect(page).toHaveTitle(
    "Learning for Optimization under Uncertainty · Manav Jairam",
  );
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Learning for Optimization under Uncertainty",
    }),
  ).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://manav1712.github.io/projects/princeton/",
  );

  await page.goBack();
  await expect(page).toHaveURL(/\/projects\//);

  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Manav Jairam" }),
  ).toBeVisible();

  expect(errors).toEqual([]);
});

test("cold deep-link survives hard reload and provides logical parent and Home links", async ({
  page,
}) => {
  const response = await page.goto("/projects/princeton/");
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Learning for Optimization under Uncertainty",
    }),
  ).toBeVisible();

  const reloadResponse = await page.reload();
  expect([200, 304]).toContain(reloadResponse?.status());
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Learning for Optimization under Uncertainty",
    }),
  ).toBeVisible();

  const backToFiles = page.getByRole("link", { name: "Back to Files" });
  if (await backToFiles.isVisible()) {
    await backToFiles.click();
  } else {
    await page.getByRole("link", { name: "Back to Research" }).click();
    await expect(page).toHaveURL(/\/projects\/#research$/);
    await page.getByRole("link", { name: "Back to folders" }).click();
  }
  await expect(page).toHaveURL(/\/projects\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Files" })).toBeVisible();

  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("core routes remain readable and navigable with JavaScript disabled", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();

  const checks: Array<{ path: string; heading: string }> = [
    { path: "/", heading: "Manav Jairam" },
    { path: "/projects/", heading: "Files" },
    {
      path: "/projects/princeton/",
      heading: "Learning for Optimization under Uncertainty",
    },
    { path: "/notes/start-here/", heading: "Start here" },
    { path: "/calculator/", heading: "Calculator" },
    { path: "/books/", heading: "Books" },
    { path: "/contact/", heading: "Contact" },
    { path: "/cv/", heading: "Résumé" },
    { path: "/overview/", heading: "Text view" },
  ];

  for (const { path, heading } of checks) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(
      page.getByRole("heading", { level: 1, name: heading }),
    ).toBeVisible();
  }

  await page.goto("/");
  await expect(page.getByRole("link", { name: "Directory" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Calculator" })).toHaveAttribute(
    "href",
    "/calculator/",
  );
  await page.getByRole("navigation", { name: "Apps, page 1" }).getByRole("link", { name: "Files" }).click();
  await expect(page).toHaveURL(/\/projects\/$/);

  await page.goto("/overview/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Text view" }),
  ).toBeVisible();

  await page
    .getByRole("link", { name: "Learning for Optimization under Uncertainty" })
    .click();
  await expect(page).toHaveURL(/\/projects\/princeton\/$/);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Learning for Optimization under Uncertainty",
    }),
  ).toBeVisible();

  await context.close();
});

test("keyboard focus activates primary destination links", async ({ page }) => {
  await page.goto("/");

  const notes = page.locator('[data-launch-id="grid-1-notes"]');
  await notes.focus();
  await expect(notes).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/notes\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Notes" })).toBeVisible();
});

test("resume page links to a valid downloadable PDF", async ({ page, request }) => {
  await page.goto("/cv/");
  await expect(page.getByRole("heading", { level: 1, name: "Résumé" })).toBeVisible();

  const pdfLink = page.getByRole("link", { name: "Download Résumé (PDF)" });
  await expect(pdfLink).toHaveAttribute("href", "/assets/resume.pdf");

  const pdfResponse = await request.get("/assets/resume.pdf");
  expect(pdfResponse.status()).toBe(200);
  expect(pdfResponse.headers()["content-type"]).toContain("application/pdf");

  const body = await pdfResponse.body();
  expect(body.subarray(0, 5).toString("ascii")).toBe("%PDF-");
});

test("static 404 page includes Home, Files, and Contact recovery links", async ({
  page,
}) => {
  const response = await page.goto("/404.html");
  expect(response?.status()).toBe(200);

  await expect(page.getByRole("link", { name: "Return Home" })).toHaveAttribute(
    "href",
    "/",
  );
  await expect(page.getByRole("link", { name: "Browse Files" })).toHaveAttribute(
    "href",
    "/projects/",
  );
  await expect(page.getByRole("link", { name: "Contact" })).toHaveAttribute(
    "href",
    "/contact/",
  );
  await expect(page.getByRole("link", { name: "Directory" })).toHaveCount(0);
});
