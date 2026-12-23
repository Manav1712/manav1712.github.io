import { expect, test } from "@playwright/test";
import { books, getFeaturedBook } from "../src/content/books";
import { collectPageErrors } from "./console";

const featured = getFeaturedBook();
const widgetHref = featured?.canonicalPath ?? "/books/";

test("Desk Books widget opens the featured item or the empty shelf", async ({
  page,
}) => {
  const errors = collectPageErrors(page);
  await page.goto("/");

  const widget = page.locator('[data-launch-id="widget-desk-books"]');
  await expect(widget).toBeVisible();
  await expect(widget).toHaveAttribute("href", widgetHref);
  await expect(widget).toHaveAttribute("data-home-page", "desk");

  if (featured) {
    await expect(widget).toContainText(featured.title);
    await expect(widget).toContainText(featured.author);
  } else {
    await expect(widget).toContainText("Open shelf");
  }

  await widget.click();
  await expect(page).toHaveURL(new RegExp(`${widgetHref.replaceAll("/", "\\/")}$`));
  if (featured) {
    await expect(
      page.getByRole("heading", { level: 1, name: featured.title }),
    ).toBeVisible();
  } else {
    await expect(page.getByRole("heading", { level: 1, name: "Books" })).toBeVisible();
  }

  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("[data-home-pager]")).toHaveAttribute(
    "data-active-page",
    "desk",
  );
  await expect(page.locator('[data-launch-id="widget-desk-books"]')).toBeFocused();

  expect(errors).toEqual([]);
});

test("Books shelf lists supplied items and filters by kind, author, and title", async ({
  page,
}) => {
  const errors = collectPageErrors(page);
  await page.goto("/books/");
  await expect(page.getByRole("heading", { level: 1, name: "Books" })).toBeVisible();

  if (books.length === 0) {
    await expect(page.getByText("No shelf items are published yet.")).toBeVisible();
    await expect(page.locator(".books-item")).toHaveCount(0);
    expect(errors).toEqual([]);
    return;
  }

  for (const book of books) {
    await expect(page.getByRole("link", { name: book.title })).toHaveAttribute(
      "href",
      book.canonicalPath,
    );
    await expect(page.getByText(book.author).first()).toBeVisible();
  }

  const sample = books[0];
  await page.getByRole("button", { name: "Books", exact: true }).click();
  if (sample.kind !== "book") {
    await expect(page.getByRole("link", { name: sample.title })).toHaveCount(0);
  }

  await page.getByRole("button", { name: "All", exact: true }).click();
  await page.getByLabel("Search by author or title").fill(sample.author);
  await expect(page.getByRole("link", { name: sample.title })).toBeVisible();

  await page.getByLabel("Search by author or title").fill(sample.title);
  await expect(page.getByRole("link", { name: sample.title })).toBeVisible();

  expect(errors).toEqual([]);
});

test("global Search finds Books and supplied authors", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Search" }).click();
  const dialog = page.getByRole("dialog", { name: "Search" });
  const input = dialog.getByRole("searchbox", { name: "Search ManavOS" });

  await input.fill("books");
  const first = dialog.locator(".search-result-link").nth(0);
  await expect(first.locator(".search-result-title")).toHaveText("Books");
  await expect(first).toHaveAttribute("href", "/books/");

  if (featured) {
    await input.fill(featured.author);
    await expect(
      dialog.locator(".search-result-link").filter({ hasText: featured.title }),
    ).toBeVisible();
  }
});

test("book detail pages survive hard refresh, expose the source, and stay readable with JavaScript off", async ({
  browser,
  page,
}) => {
  test.skip(books.length === 0, "No supplied shelf items to open");

  for (const book of books) {
    const response = await page.goto(book.canonicalPath);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(`${book.title} · Manav Jairam`);
    await expect(
      page.getByRole("heading", { level: 1, name: book.title }),
    ).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `https://manav1712.github.io${book.canonicalPath}`,
    );
    await expect(page.getByRole("link", { name: book.sourceLabel })).toHaveAttribute(
      "href",
      book.sourceUrl,
    );
    await expect(page.getByRole("link", { name: "Back to Books" })).toHaveAttribute(
      "href",
      "/books/",
    );

    const reload = await page.reload();
    expect([200, 304]).toContain(reload?.status());
    await expect(
      page.getByRole("heading", { level: 1, name: book.title }),
    ).toBeVisible();
  }

  const context = await browser.newContext({ javaScriptEnabled: false });
  const jsOff = await context.newPage();
  const first = books[0];
  const jsOffResponse = await jsOff.goto(first.canonicalPath);
  expect(jsOffResponse?.status()).toBe(200);
  await expect(
    jsOff.getByRole("heading", { level: 1, name: first.title }),
  ).toBeVisible();
  await expect(jsOff.getByText(first.author)).toBeVisible();
  await expect(jsOff.getByRole("link", { name: first.sourceLabel })).toBeVisible();
  await context.close();
});

test("Directory and /outside-work/#reading link to the live shelf", async ({
  page,
}) => {
  await page.goto("/overview/");
  await expect(page.getByRole("link", { name: "Books", exact: true })).toHaveAttribute(
    "href",
    "/books/",
  );

  await page.goto("/outside-work/#reading");
  await expect(page.locator("#reading")).toBeVisible();
  await expect(
    page.locator("#reading").getByRole("link", { name: "Open Books" }),
  ).toHaveAttribute("href", "/books/");
});

test("JavaScript-off visitors can still open the Books shelf", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const response = await page.goto("/books/");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1, name: "Books" })).toBeVisible();

  if (books.length === 0) {
    await expect(page.getByText("No shelf items are published yet.")).toBeVisible();
  } else {
    for (const book of books) {
      await expect(page.getByRole("link", { name: book.title })).toHaveAttribute(
        "href",
        book.canonicalPath,
      );
    }
  }

  await context.close();
});
