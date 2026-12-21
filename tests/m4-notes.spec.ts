import { expect, test, type Page } from "@playwright/test";
import { collectPageErrors } from "./console";

async function viewportWidth(page: Page): Promise<number> {
  return page.viewportSize()?.width ?? 0;
}

async function stubClipboardSuccess(page: Page) {
  await page.addInitScript(() => {
    const clipboard = {
      writeText: async (text: string) => {
        (window as unknown as { __copiedText?: string }).__copiedText = text;
      },
    };
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      writable: true,
      value: clipboard,
    });
  });
}

async function ensureNotesListVisible(page: Page) {
  if ((await viewportWidth(page)) < 700) {
    await page.goto("/notes/#all");
  }
}

test("notes index shows folders, pinned Start here, and real dates", async ({ page }) => {
  const errors = collectPageErrors(page);

  await page.goto("/notes/");

  await expect(page.getByRole("heading", { level: 1, name: "Notes" })).toBeVisible();
  await expect(page.getByRole("link", { name: "All Notes" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Engineering" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Outside Work" })).toBeVisible();

  await ensureNotesListVisible(page);

  const allList = page.locator("#all");
  await expect(allList.getByRole("heading", { name: "Start here" })).toBeVisible();
  await expect(allList.getByRole("link", { name: /Start here/ })).toHaveAttribute(
    "href",
    "/notes/start-here/",
  );

  const dates = allList.locator("time.notes-item-date");
  await expect(dates.first()).toBeVisible();
  const dateCount = await dates.count();
  expect(dateCount).toBeGreaterThan(0);
  for (let i = 0; i < dateCount; i++) {
    await expect(dates.nth(i)).toHaveText(/^[A-Z][a-z]{2} \d{1,2}, \d{4}$/);
  }

  expect(errors).toEqual([]);
});

test("notes column layout matches phone, mid, and wide viewports", async ({ page }) => {
  const errors = collectPageErrors(page);

  for (const size of [
    { width: 390, height: 844 },
    { width: 320, height: 568 },
  ]) {
    await page.setViewportSize(size);
    await page.goto("/notes/");
    await expect(page.locator("#notes-folders")).toBeVisible();
    await expect(page.locator("#all")).toBeHidden();
    await expect(page.locator(".notes-reader")).toBeHidden();

    await page.goto("/notes/#all");
    await expect(page.locator("#notes-folders")).toBeHidden();
    await expect(page.locator("#all")).toBeVisible();
    await expect(page.getByRole("link", { name: "Back to folders" })).toBeVisible();

    await page.goto("/notes/why-averages-hid-the-slow-turn/");
    await expect(page.locator(".notes-reader")).toBeVisible();
    await expect(page.locator("#notes-folders")).toBeHidden();
    await expect(page.locator("#all")).toBeHidden();
  }

  await page.setViewportSize({ width: 800, height: 820 });
  await page.goto("/notes/why-averages-hid-the-slow-turn/");

  const foldersToggle = page.getByRole("link", { name: "Folders", exact: true });
  await expect(foldersToggle).toBeVisible();
  await expect(page.locator("#notes-folders")).toBeHidden();
  await expect(page.locator("#engineering")).toBeVisible();
  await expect(page.locator(".notes-reader")).toBeVisible();

  await foldersToggle.click();
  await expect(page).toHaveURL(/#notes-folders$/);
  await expect(page.locator("#notes-folders")).toBeVisible();
  await expect(page.getByRole("link", { name: "All Notes" })).toBeVisible();
  await expect(page.locator("#engineering")).toBeHidden();

  await page.getByRole("link", { name: "Close folders" }).click();
  await expect(page).toHaveURL(/#engineering$/);
  await expect(page.locator("#notes-folders")).toBeHidden();
  await expect(page.locator("#engineering")).toBeVisible();

  for (const size of [
    { width: 1180, height: 820 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(size);
    await page.goto("/notes/why-averages-hid-the-slow-turn/");

    await expect(page.locator("#notes-folders")).toBeVisible();
    await expect(page.locator("#engineering")).toBeVisible();
    await expect(page.locator(".notes-reader")).toBeVisible();

    const columns = ["#notes-folders", "#engineering", ".notes-reader"];
    const boxes = [];
    for (const selector of columns) {
      const box = await page.locator(selector).boundingBox();
      expect(box).not.toBeNull();
      boxes.push(box!);
    }
    const overlapTop = Math.max(...boxes.map((box) => box.y));
    const overlapBottom = Math.min(...boxes.map((box) => box.y + box.height));
    expect(overlapBottom).toBeGreaterThan(overlapTop);
  }

  expect(errors).toEqual([]);
});

test("Folders and Close folders are never simultaneously visible", async ({
  page,
}) => {
  for (const size of [
    { width: 390, height: 844 },
    { width: 820, height: 1180 },
    { width: 1000, height: 820 },
    { width: 1180, height: 820 },
  ]) {
    await page.setViewportSize(size);
    await page.goto("/notes/why-averages-hid-the-slow-turn/");
    const foldersVisible = await page
      .getByRole("link", { name: "Folders", exact: true })
      .isVisible();
    const closeVisible = await page
      .getByRole("link", { name: "Close folders" })
      .isVisible();
    expect(
      foldersVisible && closeVisible,
      `${size.width}px should not show Folders and Close folders together`,
    ).toBe(false);
  }
});

test("note deep-link keeps Back to Notes, copy link, and reload survival", async ({
  page,
  browser,
}) => {
  const errors = collectPageErrors(page);

  await stubClipboardSuccess(page);
  await page.goto("/notes/why-averages-hid-the-slow-turn/");

  await expect(page).toHaveURL(/\/notes\/why-averages-hid-the-slow-turn\/$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Why averages hid the slow turn" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to Notes" })).toHaveAttribute(
    "href",
    "/notes/",
  );

  await page.getByRole("button", { name: "Copy link" }).click();
  await expect(page.getByText("Link copied")).toBeVisible();

  const copied = await page.evaluate(
    () => (window as unknown as { __copiedText?: string }).__copiedText,
  );
  expect(copied).toMatch(/\/notes\/why-averages-hid-the-slow-turn\/$/);

  const shareContext = await browser.newContext();
  const sharePage = await shareContext.newPage();
  const shareErrors = collectPageErrors(sharePage);

  const response = await sharePage.goto(copied!);
  expect(response?.status()).toBe(200);
  await expect(
    sharePage.getByRole("heading", { level: 1, name: "Why averages hid the slow turn" }),
  ).toBeVisible();

  const reloadResponse = await sharePage.reload();
  expect([200, 304]).toContain(reloadResponse?.status());
  await expect(
    sharePage.getByRole("heading", { level: 1, name: "Why averages hid the slow turn" }),
  ).toBeVisible();
  await expect(sharePage.getByRole("link", { name: "Back to Notes" })).toHaveAttribute(
    "href",
    "/notes/",
  );

  expect(shareErrors).toEqual([]);
  await shareContext.close();
  expect(errors).toEqual([]);
});

test("note links open from keyboard focus", async ({ page }) => {
  const errors = collectPageErrors(page);

  await page.goto("/notes/");
  await ensureNotesListVisible(page);

  const first = page.locator("#all").getByRole("link", {
    name: /Why averages hid the slow turn/,
  });
  await first.focus();
  await expect(first).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/notes\/why-averages-hid-the-slow-turn\/$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Why averages hid the slow turn" }),
  ).toBeVisible();

  if ((await viewportWidth(page)) < 700) {
    await page.getByRole("link", { name: "Back to Notes" }).click();
    await ensureNotesListVisible(page);
  }

  const listId = (await viewportWidth(page)) < 700 ? "#all" : "#engineering";
  const second = page.locator(listId).getByRole("link", {
    name: /How we chose an agent gateway/,
  });
  await second.focus();
  await expect(second).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/notes\/how-we-chose-an-agent-gateway\/$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "How we chose an agent gateway" }),
  ).toBeVisible();

  expect(errors).toEqual([]);
});

test("notes remain readable with JavaScript disabled", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();

  await page.goto("/notes/start-here/");
  await expect(page.getByRole("heading", { level: 1, name: "Start here" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to Notes" })).toHaveAttribute(
    "href",
    "/notes/",
  );

  await context.close();
});
