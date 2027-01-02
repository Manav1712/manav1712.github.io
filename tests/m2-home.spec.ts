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

test("Home page 1 shows launcher apps, Search, and a 4-icon dock", async ({
  page,
}) => {
  const errors = collectPageErrors(page);
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1, name: "Manav Jairam" })).toBeVisible();
  await expect(page.locator(".home-status-time.tabular-nums")).toBeVisible();
  await expect(page.locator(".home-widget")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Desk" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Play" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Directory" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Text view" })).toHaveCount(0);

  const pageOne = page.getByRole("navigation", { name: "Apps, page 1" });
  await expect(pageOne.getByRole("link", { name: "Files" })).toHaveAttribute(
    "href",
    "/projects/",
  );
  await expect(pageOne.getByRole("link", { name: "Notes" })).toHaveAttribute(
    "href",
    "/notes/",
  );
  await expect(pageOne.getByRole("link", { name: "Books" })).toHaveAttribute(
    "href",
    "/books/",
  );
  await expect(pageOne.getByRole("link", { name: "Contact" })).toHaveAttribute(
    "href",
    "/contact/",
  );
  await expect(pageOne.getByRole("link", { name: "Résumé" })).toHaveAttribute(
    "href",
    "/cv/",
  );
  const github = pageOne.getByRole("link", { name: "GitHub" });
  await expect(github).toHaveAttribute("href", "https://github.com/Manav1712");
  await expect(github).toHaveAttribute("rel", /noopener/);

  await expect(page.getByRole("button", { name: "Search" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Page 1 of 2" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(page.getByRole("button", { name: "Page 2 of 2" })).toBeVisible();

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

  await expectDecodedIcons(page, '[data-home-page="1"]');
  await expectDecodedIcons(page, ".home-dock");

  await pageOne.getByRole("link", { name: "Notes" }).click();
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

test("Home page 2 exposes Calculator, Neural Lab, Photo Booth, and Arcade", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Page 2 of 2" }).click();

  await expect(page.locator("[data-home-pager]")).toHaveAttribute(
    "data-active-page",
    "2",
  );
  await expect(page.getByRole("button", { name: "Page 2 of 2" })).toHaveAttribute(
    "aria-current",
    "page",
  );

  const pageTwo = page.getByRole("navigation", { name: "Apps, page 2" });
  await expect(pageTwo.getByRole("link", { name: "Calculator" })).toHaveAttribute(
    "href",
    "/calculator/",
  );
  await expect(pageTwo.getByRole("link", { name: "Neural Lab" })).toHaveAttribute(
    "href",
    "/neural-lab/",
  );
  await expect(pageTwo.getByRole("link", { name: "Photo Booth" })).toHaveAttribute(
    "href",
    "/photo-booth/",
  );
  await expect(pageTwo.getByRole("link", { name: "Arcade" })).toHaveAttribute(
    "href",
    "/arcade/",
  );
  await expect(pageTwo.getByRole("link")).toHaveCount(4);

  await expectDecodedIcons(page, '[data-home-page="2"]');

  await pageTwo.getByRole("link", { name: "Calculator" }).click();
  await expect(page).toHaveURL(/\/calculator\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Calculator" })).toBeVisible();
});

test("both Home pages stay usable across viewports without overflow or a clipped dock", async ({
  page,
}) => {
  for (const vp of HOME_VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto("/");

    await expectNoHorizontalOverflow(page, `${vp.name} page 1`);
    await expectInteractiveTargets(page, `${vp.name} page 1`);
    await expect(page.locator(".home-widget")).toHaveCount(0);
    await expect(page.getByRole("navigation", { name: "Apps, page 1" })).toBeVisible();

    const dock = page.locator(".home-dock");
    await dock.scrollIntoViewIfNeeded();
    const dockBox = await dock.boundingBox();
    expect(dockBox).not.toBeNull();
    expect(dockBox!.x).toBeGreaterThanOrEqual(0);
    expect(dockBox!.x + dockBox!.width).toBeLessThanOrEqual(vp.width + 1);

    await page.getByRole("button", { name: "Page 2 of 2" }).click();
    await expect(page.locator("[data-home-pager]")).toHaveAttribute(
      "data-active-page",
      "2",
    );
    await expectNoHorizontalOverflow(page, `${vp.name} page 2`);
    await expectInteractiveTargets(page, `${vp.name} page 2`);
    await expect(page.getByRole("navigation", { name: "Apps, page 2" })).toBeVisible();

    await dock.scrollIntoViewIfNeeded();
    const dockAfter = await dock.boundingBox();
    expect(dockAfter).not.toBeNull();
    expect(dockAfter!.x).toBeGreaterThanOrEqual(0);
    expect(dockAfter!.x + dockAfter!.width).toBeLessThanOrEqual(vp.width + 1);
  }
});

test("page indicators, keyboard arrows, swipe, and inert keep paging accessible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await expect(page.locator('.home-page[data-home-page="2"]')).toHaveAttribute("inert", "");
  await expect(page.locator('.home-page[data-home-page="1"]')).not.toHaveAttribute("inert");
  await expect(page.locator("[data-home-pager]")).toHaveAttribute("data-pager-ready", "true");

  await page.keyboard.press("ArrowRight");
  await expect(page.locator("[data-home-pager]")).toHaveAttribute(
    "data-active-page",
    "2",
  );
  await expect(page.getByRole("button", { name: "Page 2 of 2" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(page.locator('.home-page[data-home-page="1"]')).toHaveAttribute("inert", "");
  await expect(page.locator('.home-page[data-home-page="2"]')).not.toHaveAttribute("inert");

  await page.keyboard.press("ArrowRight");
  await expect(page.locator("[data-home-pager]")).toHaveAttribute(
    "data-active-page",
    "2",
  );

  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("[data-home-pager]")).toHaveAttribute(
    "data-active-page",
    "1",
  );
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("[data-home-pager]")).toHaveAttribute(
    "data-active-page",
    "1",
  );

  const icon = page.locator('[data-launch-id="grid-1-files"]');
  await expect
    .poll(async () => {
      const box = await icon.boundingBox();
      return box ? Math.round(box.x) : -1;
    })
    .toBeGreaterThanOrEqual(16);
  const iconBox = await icon.boundingBox();
  expect(iconBox).not.toBeNull();
  const startX = iconBox!.x + iconBox!.width / 2;
  const startY = iconBox!.y + iconBox!.height / 2;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX - 96, startY, { steps: 12 });
  await page.mouse.up();
  await expect(page.locator("[data-home-pager]")).toHaveAttribute(
    "data-active-page",
    "2",
  );

  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("[data-home-pager]")).toHaveAttribute(
    "data-active-page",
    "1",
  );
});

test("keyboard tab order and dock tooltips work cleanly", async ({ page }) => {
  await page.setViewportSize({ width: 1180, height: 820 });
  await page.goto("/");

  const expectedHrefs = [
    "/projects/",
    "/notes/",
    "/books/",
    "/contact/",
    "/cv/",
    "https://github.com/Manav1712",
    "/calculator/",
    "/neural-lab/",
    "/photo-booth/",
    "/arcade/",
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

test("short-height viewports scroll cleanly without clipping the dock", async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/");

  const shortcutsBox = await page
    .locator('[data-home-page="1"] .home-shortcuts')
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
