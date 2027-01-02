import { expect, test } from "@playwright/test";
import { books } from "../src/content/books";
import { collectPageErrors } from "./console";

const murakamiTitles = books
  .filter((book) => book.author === "Haruki Murakami")
  .map((book) => book.title);

test("Books shelf opens to 34 covers with unique detail links", async ({
  page,
}) => {
  const errors = collectPageErrors(page);
  await page.goto("/books/");
  await expect(page.getByRole("heading", { level: 1, name: "Books" })).toBeVisible();
  await expect(page.locator(".books-item")).toHaveCount(34);
  await expect(page.getByRole("button", { name: "Essays", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Papers", exact: true })).toHaveCount(0);

  const hrefs = await page.locator(".books-cover-link").evaluateAll((links) =>
    links.map((link) => link.getAttribute("href")),
  );
  expect(hrefs).toHaveLength(34);
  expect(new Set(hrefs).size).toBe(34);

  for (const book of books) {
    const link = page.locator(`.books-cover-link[href="${book.canonicalPath}"]`);
    await expect(link).toBeVisible();
    await expect(link).toContainText(book.title);
    await expect(link).toContainText(book.author);
  }

  expect(errors).toEqual([]);
});

test("shelf search, sort, and Tokyo Ghoul 12 filter work", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto("/books/");

  await page.getByLabel("Search by author or title").fill("Murakami");
  await expect(page.locator(".books-item")).toHaveCount(5);
  for (const title of murakamiTitles) {
    await expect(page.locator(".books-cover-link").filter({ hasText: title })).toBeVisible();
  }

  await page.getByLabel("Search by author or title").fill("Tokyo Ghoul 12");
  await expect(page.locator(".books-item")).toHaveCount(1);
  const volume12 = books.find((book) => book.id === "tokyo-ghoul-vol-12");
  expect(volume12).toBeTruthy();
  await page.locator(`.books-cover-link[href="${volume12!.canonicalPath}"]`).click();
  await expect(page).toHaveURL(/\/books\/tokyo-ghoul-vol-12\/$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Tokyo Ghoul, Vol. 12" }),
  ).toBeVisible();
  await expect(page.locator(".books-detail-author")).toHaveText("Sui Ishida");
  await expect(page.locator(".books-detail-volume")).toHaveText("Tokyo Ghoul, volume 12");

  await page.getByRole("link", { name: "Back to Books" }).click();
  await expect(page).toHaveURL(/\/books\/$/);
  await expect(page.getByLabel("Search by author or title")).toHaveValue("Tokyo Ghoul 12");
  await expect(page.locator(".books-item")).toHaveCount(1);

  await page.getByLabel("Search by author or title").fill("");
  await page.getByLabel("Sort").selectOption("title");
  const firstTitle = await page.locator(".books-item-title").first().textContent();
  expect(firstTitle).toBe("1Q84");

  await page.getByLabel("Search by author or title").fill("Schrodinger");
  await expect(
    page.locator('.books-cover-link[href="/books/in-search-of-schrodingers-cat/"]'),
  ).toBeVisible();

  await page.getByLabel("Search by author or title").fill("7 1/2 Deaths of Evelyn Hardcastle");
  await expect(
    page.locator('.books-cover-link[href="/books/the-seven-deaths-of-evelyn-hardcastle/"]'),
  ).toContainText("The Seven Deaths of Evelyn Hardcastle");

  expect(errors).toEqual([]);
});

test("global Search finds Books and a Murakami title", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Search" }).click();
  const dialog = page.getByRole("dialog", { name: "Search" });
  const input = dialog.getByRole("searchbox", { name: "Search ManavOS" });

  await input.fill("books");
  const first = dialog.locator(".search-result-link").nth(0);
  await expect(first.locator(".search-result-title")).toHaveText("Books");
  await expect(first).toHaveAttribute("href", "/books/");

  await input.fill("Murakami");
  await expect(
    dialog.locator(".search-result-link").filter({ hasText: "Norwegian Wood" }),
  ).toBeVisible();
});

test("book detail pages survive hard refresh and stay readable with JavaScript off", async ({
  browser,
  page,
}) => {
  const samples = [
    books.find((book) => book.id === "the-metamorphosis")!,
    books.find((book) => book.id === "metamorphoses")!,
    books.find((book) => book.id === "tokyo-ghoul-vol-12")!,
    books.find((book) => book.id === "the-story-of-my-experiments-with-truth")!,
    books.find((book) => book.id === "never-let-me-go")!,
  ];

  for (const book of samples) {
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
    await expect(page.locator(".books-detail-author")).toHaveText(book.author);
    if (book.sourceUrl && book.sourceLabel) {
      await expect(page.getByRole("link", { name: book.sourceLabel })).toHaveAttribute(
        "href",
        book.sourceUrl,
      );
    } else {
      await expect(page.locator(".books-detail a[href^='https://']")).toHaveCount(0);
    }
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
  await expect(jsOff.locator(".books-detail-author")).toHaveText(first.author);
  await context.close();
});

test("Text view and /outside-work/#reading link to the live shelf", async ({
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
  await page.locator("#reading").getByRole("link", { name: "Open Books" }).click();
  await expect(page).toHaveURL(/\/books\/$/);
  await expect(page.locator(".books-item")).toHaveCount(34);
});

test("JavaScript-off visitors can still open the Books shelf", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const response = await page.goto("/books/");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1, name: "Books" })).toBeVisible();
  await expect(page.locator(".books-item")).toHaveCount(34);

  for (const book of books) {
    await expect(
      page.locator(`.books-cover-link[href="${book.canonicalPath}"]`),
    ).toContainText(book.title);
  }

  await context.close();
});
