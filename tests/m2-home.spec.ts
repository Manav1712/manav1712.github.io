import { expect, test, type Page } from "@playwright/test";
import { collectPageErrors } from "./console";

const HOME_VIEWPORTS = [
  { name: "narrow-phone", width: 320, height: 568 },
  { name: "phone", width: 390, height: 844 },
  { name: "tablet-portrait", width: 820, height: 1180 },
  { name: "tablet-landscape", width: 1180, height: 820 },
  { name: "laptop", width: 1440, height: 900 },
  { name: "short-landscape", width: 844, height: 390 },
] as const;

async function expectNoHorizontalOverflow(page: Page, label: string) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow, `${label} should not overflow horizontally`).toBeLessThanOrEqual(0);
}

async function expectDecodedIcons(page: Page, root: string) {
  await expect
    .poll(async () =>
      page.locator(`${root} img`).evaluateAll((imgs) =>
        imgs.length > 0 &&
        imgs.every((img) => {
          const image = img as HTMLImageElement;
          return image.complete && image.naturalWidth === 256 && image.naturalHeight === 256;
        }),
      ),
    )
    .toBe(true);
}

async function expectInteractiveTargets(page: Page, label: string) {
  const targets = page.locator("a, button");
  const count = await targets.count();
  for (let i = 0; i < count; i++) {
    const target = targets.nth(i);
    if (!(await target.isVisible())) {
      continue;
    }
    const box = await target.boundingBox();
    expect(box, `target #${i} at ${label} must have bounding box`).not.toBeNull();
    expect(box!.width, `target #${i} width at ${label}`).toBeGreaterThanOrEqual(44);
    expect(box!.height, `target #${i} height at ${label}`).toBeGreaterThanOrEqual(44);
  }
}

test("Desk renders clock, notebook, shortcuts, Directory, and a 4-icon dock", async ({
  page,
}) => {
  const errors = collectPageErrors(page);
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1, name: "Manav Jairam" })).toBeVisible();
  await expect(page.locator(".home-clock-time.tabular-nums")).toBeVisible();
  await expect(page.locator(".home-clock-time")).toHaveCSS(
    "font-variant-numeric",
    /tabular-nums/,
  );

  const notebook = page.locator('[data-launch-id="widget-notebook"]');
  await expect(notebook).toBeVisible();
  await expect(notebook).toHaveAttribute("href", "/notes/");
  await expect(notebook).toContainText("Start here");

  const booksWidget = page.locator('[data-launch-id="widget-desk-books"]');
  await expect(booksWidget).toBeVisible();
  await expect(booksWidget).toHaveAttribute("data-home-page", "desk");

  const deskShortcuts = page.getByRole("navigation", { name: "Desk shortcuts" });
  await expect(deskShortcuts.getByRole("link", { name: "Files" })).toHaveAttribute(
    "href",
    "/projects/",
  );
  await expect(deskShortcuts.getByRole("link", { name: "Contact" })).toHaveAttribute(
    "href",
    "/contact/",
  );
  await expect(deskShortcuts.getByRole("link", { name: "Résumé" })).toHaveAttribute(
    "href",
    "/cv/",
  );
  const github = deskShortcuts.getByRole("link", { name: "GitHub" });
  await expect(github).toHaveAttribute("href", "https://github.com/Manav1712");
  await expect(github).toHaveAttribute("rel", /noopener/);
  await expect(deskShortcuts.getByRole("link", { name: "Books" })).toHaveAttribute(
    "href",
    "/books/",
  );

  await expect(page.getByRole("link", { name: "Directory" })).toHaveAttribute(
    "href",
    "/overview/",
  );
  await expect(page.getByRole("link", { name: "Text view" })).toHaveCount(0);

  const dock = page.getByRole("navigation", { name: "Core apps" });
  const expectedDock: Array<{ name: string; href: string }> = [
    { name: "Files", href: "/projects/" },
    { name: "Notes", href: "/notes/" },
    { name: "Contacts", href: "/contact/" },
    { name: "GitHub", href: "https://github.com/Manav1712" },
  ];
  await expect(dock.getByRole("link")).toHaveCount(4);
  for (const item of expectedDock) {
    const link = dock.getByRole("link", { name: item.name, exact: true });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", item.href);
  }
  await expect(dock.getByRole("link", { name: "Photos", exact: true })).toHaveCount(0);
  await expect(dock.getByRole("link", { name: "GitHub", exact: true })).toHaveAttribute(
    "rel",
    /noopener/,
  );

  await expectDecodedIcons(page, '[data-home-page="desk"]');
  await expectDecodedIcons(page, ".home-dock");

  await notebook.click();
  await expect(page).toHaveURL(/\/notes\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Notes" })).toBeVisible();
  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);

  await dock.getByRole("link", { name: "Files", exact: true }).click();
  await expect(page).toHaveURL(/\/projects\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Files" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Core apps" })).toHaveCount(0);

  expect(errors).toEqual([]);
});

test("Play page exposes working Calculator widget, New note shortcut, and app tiles", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Play" }).click();

  await expect(page.locator("[data-home-pager]")).toHaveAttribute(
    "data-active-page",
    "play",
  );
  await expect(page.getByRole("button", { name: "Play" })).toHaveAttribute(
    "aria-current",
    "page",
  );

  const calcWidgetLink = page.locator('[data-launch-id="widget-play-calculator"]');
  await expect(calcWidgetLink).toBeVisible();
  await expect(calcWidgetLink).toHaveAttribute("href", "/calculator/");

  const composeWidget = page.locator('[data-launch-id="widget-play-new-note"]');
  await expect(composeWidget).toBeVisible();
  await expect(composeWidget).toHaveAttribute("href", "/notes/?compose=1");

  const playShortcuts = page.getByRole("navigation", { name: "Play shortcuts" });
  await expect(playShortcuts.getByRole("link", { name: "Calculator" })).toHaveAttribute(
    "href",
    "/calculator/",
  );
  await expect(playShortcuts.getByRole("link", { name: "Neural Lab" })).toHaveAttribute(
    "href",
    "/neural-lab/",
  );
  await expect(playShortcuts.getByRole("link", { name: "Arcade" })).toHaveAttribute(
    "href",
    "/arcade/",
  );
  await expect(playShortcuts.getByRole("link", { name: "Notes" })).toHaveAttribute(
    "href",
    "/notes/",
  );
  await expect(playShortcuts.getByRole("link", { name: "Files" })).toHaveAttribute(
    "href",
    "/projects/",
  );
  await expect(playShortcuts.getByRole("link", { name: "Contact" })).toHaveAttribute(
    "href",
    "/contact/",
  );

  await expectDecodedIcons(page, '[data-home-page="play"]');

  await calcWidgetLink.click();
  await expect(page).toHaveURL(/\/calculator\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Calculator" })).toBeVisible();
});

test("Desk and Play stay usable across viewports without overflow or moving the dock", async ({
  page,
}) => {
  for (const vp of HOME_VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto("/");

    await expectNoHorizontalOverflow(page, `${vp.name} Desk`);
    await expectInteractiveTargets(page, `${vp.name} Desk`);
    await expect(page.locator(".home-widget--clock")).toBeVisible();
    await expect(page.locator(".home-widget--notebook")).toBeVisible();
    await expect(page.locator(".home-widget--books")).toBeVisible();

    const clockBox = await page.locator(".home-widget--clock").boundingBox();
    const notebookBox = await page.locator(".home-widget--notebook").boundingBox();
    expect(clockBox).not.toBeNull();
    expect(notebookBox).not.toBeNull();
    expect(Math.abs(clockBox!.y - notebookBox!.y)).toBeLessThanOrEqual(2);
    expect(notebookBox!.x).toBeGreaterThan(clockBox!.x + clockBox!.width - 1);

    const dockBefore = await page.locator(".home-dock").boundingBox();
    expect(dockBefore).not.toBeNull();
    expect(dockBefore!.x).toBeGreaterThanOrEqual(0);
    expect(dockBefore!.x + dockBefore!.width).toBeLessThanOrEqual(vp.width + 1);

    await page.getByRole("button", { name: "Play" }).click();
    await expect(page.locator("[data-home-pager]")).toHaveAttribute(
      "data-active-page",
      "play",
    );
    await expectNoHorizontalOverflow(page, `${vp.name} Play`);
    await expectInteractiveTargets(page, `${vp.name} Play`);
    await expect(page.locator('[data-launch-id="widget-play-calculator"]')).toBeVisible();
    await expect(page.locator('[data-launch-id="widget-play-new-note"]')).toBeVisible();

    const dockAfter = await page.locator(".home-dock").boundingBox();
    expect(dockAfter).not.toBeNull();
    expect(Math.abs(dockAfter!.x - dockBefore!.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(dockAfter!.y - dockBefore!.y)).toBeLessThanOrEqual(1);
  }
});

test("page indicators, keyboard arrows, swipe, and inert keep paging accessible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await expect(page.locator('.home-page[data-home-page="play"]')).toHaveAttribute("inert", "");
  await expect(page.locator('.home-page[data-home-page="desk"]')).not.toHaveAttribute("inert");
  await expect(page.locator("[data-home-pager]")).toHaveAttribute("data-pager-ready", "true");

  await page.keyboard.press("ArrowRight");
  await expect(page.locator("[data-home-pager]")).toHaveAttribute(
    "data-active-page",
    "play",
  );
  await expect(page.getByRole("button", { name: "Play" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(page.locator('.home-page[data-home-page="desk"]')).toHaveAttribute("inert", "");
  await expect(page.locator('.home-page[data-home-page="play"]')).not.toHaveAttribute("inert");

  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("[data-home-pager]")).toHaveAttribute(
    "data-active-page",
    "desk",
  );

  const clock = page.locator(".home-widget--clock");
  await expect
    .poll(async () => {
      const box = await clock.boundingBox();
      return box ? Math.round(box.x) : -1;
    })
    .toBe(20);
  const clockBox = await clock.boundingBox();
  expect(clockBox).not.toBeNull();
  const startX = clockBox!.x + clockBox!.width / 2;
  const startY = clockBox!.y + clockBox!.height / 2;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX - 96, startY, { steps: 12 });
  await page.mouse.up();
  await expect(page.locator("[data-home-pager]")).toHaveAttribute(
    "data-active-page",
    "play",
  );

  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("[data-home-pager]")).toHaveAttribute(
    "data-active-page",
    "desk",
  );
});

test("keyboard tab order and dock tooltips work cleanly", async ({ page }) => {
  await page.setViewportSize({ width: 1180, height: 820 });
  await page.goto("/");

  const expectedHrefs = [
    "/notes/",
    "/books/",
    "/projects/",
    "/contact/",
    "/cv/",
    "https://github.com/Manav1712",
    "/books/",
    "/calculator/",
    "/notes/?compose=1",
    "/photo-booth/",
    "/neural-lab/",
    "/arcade/",
    "/calculator/",
    "/photo-booth/",
    "/neural-lab/",
    "/arcade/",
    "/notes/",
    "/projects/",
    "/contact/",
    "/overview/",
    "/projects/",
    "/notes/",
    "/contact/",
    "https://github.com/Manav1712",
  ];

  const actualHrefs = await page.evaluate(() =>
    Array.from(document.querySelectorAll("a")).map((a) => a.getAttribute("href")),
  );
  expect(actualHrefs).toEqual(expectedHrefs);

  const filesDockItem = page
    .getByRole("navigation", { name: "Core apps" })
    .getByRole("link", { name: "Files", exact: true });
  await filesDockItem.focus();
  await expect(filesDockItem).toBeFocused();
  await expect(filesDockItem.locator(".dock-tooltip")).toHaveCSS("opacity", "1");
});

test("short-height viewports scroll cleanly without dock hiding widgets or shortcuts", async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/");

  const shortcutsBox = await page
    .locator('[data-home-page="desk"] .home-shortcuts')
    .boundingBox();
  const dockBox = await page.locator(".home-dock").boundingBox();
  expect(shortcutsBox).not.toBeNull();
  expect(dockBox).not.toBeNull();
  expect(dockBox!.y).toBeGreaterThanOrEqual(shortcutsBox!.y + shortcutsBox!.height - 1);

  await page.locator(".home-dock").scrollIntoViewIfNeeded();
  await expect(page.locator(".home-dock")).toBeVisible();
});

test("wallpaper crops serve successfully for portrait and landscape", async ({
  page,
  request,
}) => {
  const portraitRes = await request.get("/assets/wallpaper-portrait.webp");
  expect(portraitRes.status()).toBe(200);
  expect((await portraitRes.body()).byteLength).toBeLessThanOrEqual(450 * 1024);

  const landscapeRes = await request.get("/assets/wallpaper-landscape.webp");
  expect(landscapeRes.status()).toBe(200);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const portraitBg = await page
    .locator(".home-wallpaper")
    .evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(portraitBg).toContain("wallpaper-portrait.webp");

  await page.setViewportSize({ width: 1180, height: 820 });
  await page.goto("/");
  const landscapeBg = await page
    .locator(".home-wallpaper")
    .evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(landscapeBg).toContain("wallpaper-landscape.webp");
});
