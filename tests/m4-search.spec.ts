import { expect, test, type Locator, type Page } from "@playwright/test";

function searchDialog(page: Page) {
  return page.getByRole("dialog", { name: "Search" });
}

function searchInput(dialog: Locator) {
  return dialog.getByRole("searchbox", { name: "Search ManavOS" });
}

function resultLinks(dialog: Locator) {
  return dialog.locator(".search-result-link");
}

async function openSearchWithShortcut(page: Page, shortcut: string) {
  await expect(page.getByRole("button", { name: "Search" })).toBeVisible();
  await expect(async () => {
    if ((await searchDialog(page).count()) === 0) {
      await page.keyboard.press(shortcut);
    }
    await expect(searchDialog(page)).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 5_000 });
}

async function expectSearchOpen(page: Page) {
  const dialog = searchDialog(page);
  await expect(dialog).toBeVisible();
  const input = searchInput(dialog);
  await expect(input).toBeVisible();
  await expect(input).toBeFocused();
  return { dialog, input };
}

async function typeQuery(input: Locator, query: string) {
  await input.fill(query);
}

test("home pill, Files toolbar Search, and Meta+K open the search dialog", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Search" }).click();
  let open = await expectSearchOpen(page);
  await open.dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(searchDialog(page)).toHaveCount(0);

  await page.goto("/projects/");
  await page.getByRole("button", { name: "Search" }).click();
  open = await expectSearchOpen(page);
  await open.dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(searchDialog(page)).toHaveCount(0);

  await page.goto("/notes/");
  await openSearchWithShortcut(page, "Meta+K");
  open = await expectSearchOpen(page);
  await open.dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(searchDialog(page)).toHaveCount(0);

  await page.goto("/contact/");
  await openSearchWithShortcut(page, "Control+K");
  await expectSearchOpen(page);
});

test("empty query shows four app icons and names", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Search" }).click();
  const { dialog, input } = await expectSearchOpen(page);

  const results = resultLinks(dialog);
  await expect(results).toHaveCount(4);
  await expect(results.nth(0).locator(".search-result-title")).toHaveText("Files");
  await expect(results.nth(0)).toHaveAttribute("href", "/projects/");
  await expect(results.nth(1).locator(".search-result-title")).toHaveText("Notes");
  await expect(results.nth(1)).toHaveAttribute("href", "/notes/");
  await expect(results.nth(2).locator(".search-result-title")).toHaveText("Books");
  await expect(results.nth(2)).toHaveAttribute("href", "/books/");
  await expect(results.nth(3).locator(".search-result-title")).toHaveText("Contacts");
  await expect(results.nth(3)).toHaveAttribute("href", "/contact/");
  await expect(dialog.locator(".search-result-summary")).toHaveCount(0);
  await expect(dialog.getByText("1 results")).toHaveCount(0);

  await typeQuery(input, "notes");
  await expect(dialog.getByRole("button", { name: "Clear" })).toBeVisible();
  await dialog.getByRole("button", { name: "Clear" }).click();
  await expect(input).toHaveValue("");
  await expect(resultLinks(dialog)).toHaveCount(4);
});

test("R2 launch acceptance queries rank expected results and no-match state", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Search" }).click();
  const { dialog, input } = await expectSearchOpen(page);

  const cases: Array<{
    query: string;
    title: string;
    href: string;
  }> = [
    { query: "calculator", title: "Calculator", href: "/calculator/" },
    { query: "notes", title: "Notes", href: "/notes/" },
    { query: "new note", title: "Notes", href: "/notes/" },
    { query: "files", title: "Files", href: "/projects/" },
    { query: "cv", title: "Résumé", href: "/cv/" },
    { query: "resume", title: "Résumé", href: "/cv/" },
    {
      query: "princeton",
      title: "Learning for Optimization under Uncertainty",
      href: "/projects/princeton/",
    },
    {
      query: "music",
      title: "Custom Spotify Wrapped",
      href: "/notes/custom-spotify-wrapped/",
    },
    { query: "email", title: "Contact", href: "/contact/" },
    { query: "books", title: "Books", href: "/books/" },
    { query: "book", title: "Books", href: "/books/" },
    {
      query: "schrodinger",
      title: "In Search of Schrödinger’s Cat",
      href: "/books/in-search-of-schrodingers-cat/",
    },
    { query: "bleach 74", title: "Bleach, Vol. 74", href: "/books/bleach-vol-74/" },
    { query: "neural lab", title: "Neural Lab", href: "/neural-lab/" },
    { query: "arcade", title: "Arcade", href: "/arcade/" },
  ];

  for (const item of cases) {
    await typeQuery(input, item.query);
    const results = resultLinks(dialog);
    await expect(results.nth(0).locator(".search-result-title")).toHaveText(
      item.title,
    );
    await expect(results.nth(0)).toHaveAttribute("href", item.href);
  }

  await typeQuery(input, "book");
  await expect(dialog.getByText("1 results")).toHaveCount(0);

  await typeQuery(input, "murakami");
  await expect(resultLinks(dialog)).toHaveCount(5);
  await expect(resultLinks(dialog).nth(0).locator(".search-result-detail")).toHaveText(
    "Haruki Murakami",
  );

  await typeQuery(input, "Ishiguro");
  await expect(resultLinks(dialog)).toHaveCount(2);
  await expect(resultLinks(dialog).nth(0).locator(".search-result-detail")).toHaveText(
    "Kazuo Ishiguro",
  );
  await expect(resultLinks(dialog).nth(1).locator(".search-result-detail")).toHaveText(
    "Kazuo Ishiguro",
  );

  await typeQuery(input, "zzzz");
  await expect(dialog.locator(".search-empty-title")).toHaveText("No matches");
  await expect(resultLinks(dialog)).toHaveCount(0);
});

test("diacritic and whitespace normalization finds Résumé", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Search" }).click();
  const { dialog, input } = await expectSearchOpen(page);

  await typeQuery(input, "  résumé  ");
  const first = resultLinks(dialog).nth(0);
  await expect(first.locator(".search-result-title")).toHaveText("Résumé");
  await expect(first).toHaveAttribute("href", "/cv/");
});

test("Escape closes search and restores focus to the opener", async ({
  page,
}) => {
  await page.goto("/");
  const searchButton = page.getByRole("button", { name: "Search" });
  await searchButton.focus();
  await expect(searchButton).toBeFocused();
  await searchButton.click();
  await expectSearchOpen(page);

  await page.keyboard.press("Escape");
  await expect(searchDialog(page)).toHaveCount(0);
  await expect(searchButton).toBeFocused();
});

test("ArrowDown + Enter navigates to the highlighted result", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Search" }).click();
  const { input } = await expectSearchOpen(page);
  await expect(input).toBeFocused();

  // Empty apps: Files (0), Notes (1), Books (2), Contacts (3)
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/notes\/$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Notes" }),
  ).toBeVisible();
});

test("Tab cycles focus within the search dialog", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Search" }).click();
  const { dialog } = await expectSearchOpen(page);

  for (let i = 0; i < 6; i += 1) {
    await page.keyboard.press("Tab");
    const inside = await page.evaluate(() => {
      const active = document.activeElement;
      const panel = document.querySelector(".search-panel");
      return Boolean(active && panel && panel.contains(active));
    });
    expect(inside, `focus should stay in dialog after Tab #${i + 1}`).toBe(
      true,
    );
  }

  await expect(dialog).toBeVisible();
});

test("short viewport keeps search input and first result visible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 320 });
  await page.goto("/");
  await page.getByRole("button", { name: "Search" }).click();
  const { dialog, input } = await expectSearchOpen(page);

  await page.evaluate(() => {
    const panel = document.querySelector(".search-panel");
    if (panel instanceof HTMLElement) {
      panel.style.setProperty("--search-viewport-height", "240px");
    }
  });

  await expect(input).toBeVisible();
  await expect(resultLinks(dialog).nth(0)).toBeVisible();
  await expect(dialog).toHaveAttribute("data-compact", "true");
});

test("home Search pill meets >= 44x44 target size", async ({ page }) => {
  await page.goto("/");
  const searchButton = page.getByRole("button", { name: "Search" });
  await expect(searchButton).toBeVisible();
  const box = await searchButton.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.width).toBeGreaterThanOrEqual(44);
  expect(box!.height).toBeGreaterThanOrEqual(44);
});
