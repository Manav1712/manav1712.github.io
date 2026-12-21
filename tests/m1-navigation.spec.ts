import { expect, test } from "@playwright/test";
import { collectPageErrors } from "./console";

test("navigates Home -> Files -> work record -> related note -> Back -> Home", async ({
  page,
}) => {
  const errors = collectPageErrors(page);

  await page.goto("/");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://manav1712.github.io/",
  );

  await page.getByRole("navigation", { name: "Core apps" }).getByRole("link", { name: "Files" }).click();
  await expect(page).toHaveURL(/\/projects\/$/);
  await expect(page).toHaveTitle("Files · Manav Jairam");
  await expect(page.getByRole("heading", { level: 1, name: "Files" })).toBeVisible();
  await expect(page.locator("#work")).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://manav1712.github.io/projects/",
  );

  const projectLink = page.getByRole("link", { name: "Inside an agent trace" });
  if (!(await projectLink.isVisible())) {
    await page.getByRole("link", { name: "Featured Work" }).click();
    await expect(projectLink).toBeVisible();
  }
  await projectLink.click();
  await expect(page).toHaveURL(/\/projects\/agent-observability\/$/);
  await expect(page).toHaveTitle("Inside an agent trace · Manav Jairam");
  await expect(
    page.getByRole("heading", { level: 1, name: "Inside an agent trace" }),
  ).toBeVisible();
  await expect(page.getByText("Illustrative trace · synthetic data")).toBeVisible();
  await expect(page.getByRole("button", { name: /Model call/ })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://manav1712.github.io/projects/agent-observability/",
  );

  await page.getByRole("link", { name: "Why averages hid the slow turn" }).click();
  await expect(page).toHaveURL(/\/notes\/why-averages-hid-the-slow-turn\/$/);
  await expect(page).toHaveTitle("Why averages hid the slow turn · Manav Jairam");
  await expect(
    page.getByRole("heading", { level: 1, name: "Why averages hid the slow turn" }),
  ).toBeVisible();
  await expect(
    page.getByText(/top-level averages or percentiles alone/i),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to Notes" })).toHaveAttribute(
    "href",
    "/notes/",
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://manav1712.github.io/notes/why-averages-hid-the-slow-turn/",
  );

  await page.goBack();
  await expect(page).toHaveURL(/\/projects\/agent-observability\/$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Inside an agent trace" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Manav Jairam" })).toBeVisible();

  expect(errors).toEqual([]);
});

test("cold deep-link survives hard reload and provides logical parent and Home links", async ({
  page,
}) => {
  const response = await page.goto("/projects/agent-observability/");
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole("heading", { level: 1, name: "Inside an agent trace" }),
  ).toBeVisible();

  const reloadResponse = await page.reload();
  expect([200, 304]).toContain(reloadResponse?.status());
  await expect(
    page.getByRole("heading", { level: 1, name: "Inside an agent trace" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Back to Files" }).click();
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
    { path: "/projects/agent-observability/", heading: "Inside an agent trace" },
    {
      path: "/notes/why-averages-hid-the-slow-turn/",
      heading: "Why averages hid the slow turn",
    },
    { path: "/contact/", heading: "Contact" },
    { path: "/cv/", heading: "Résumé" },
    { path: "/overview/", heading: "Text view" },
  ];

  for (const { path, heading } of checks) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
  }

  await page.goto("/");
  await page.getByRole("link", { name: "Directory" }).click();
  await expect(page).toHaveURL(/\/overview\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Text view" })).toBeVisible();

  await page.getByRole("link", { name: "Inside an agent trace" }).click();
  await expect(page).toHaveURL(/\/projects\/agent-observability\/$/);
  await expect(page.getByText(/Total wall-clock request time: 1200 ms/)).toBeVisible();

  await context.close();
});

test("keyboard focus activates primary destination links", async ({ page }) => {
  await page.goto("/");

  const notebook = page.locator('[data-launch-id="widget-notebook"]');
  await notebook.focus();
  await expect(notebook).toBeFocused();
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

test("static 404 page includes Home, Files, Contact, and Directory recovery links", async ({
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
  await expect(page.getByRole("link", { name: "Directory" })).toHaveAttribute(
    "href",
    "/overview/",
  );
});
