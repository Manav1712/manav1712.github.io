import { expect, test } from "@playwright/test";

test("Home renders widgets, shortcuts, and 4-icon dock with working destinations", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });

  await page.goto("/");

  // Profile widget -> Start here note
  const profileWidget = page.getByRole("link", { name: /Manav Jairam/i });
  await expect(profileWidget).toBeVisible();
  await expect(profileWidget).toHaveAttribute("href", "/notes/start-here/");

  // Trace widget -> Agent observability
  const traceWidget = page.getByRole("link", { name: /Inside an agent trace/i });
  await expect(traceWidget).toBeVisible();
  await expect(traceWidget).toHaveAttribute("href", "/projects/agent-observability/");
  await expect(
    traceWidget.getByText("Where did this request spend 1.2 seconds?"),
  ).toBeVisible();

  // Shortcuts: Résumé & GitHub
  const shortcutsNav = page.getByRole("navigation", { name: "Home shortcuts" });
  const resumeShortcut = shortcutsNav.getByRole("link", { name: "Résumé" });
  const githubShortcut = shortcutsNav.getByRole("link", { name: "GitHub" });
  await expect(resumeShortcut).toHaveAttribute("href", "/cv/");
  await expect(githubShortcut).toHaveAttribute("href", "https://github.com/Manav1712");
  await expect(githubShortcut).toHaveAttribute("rel", /noopener/);

  // 4-icon Dock with accessible labels and decoded images
  const dock = page.getByRole("navigation", { name: "Core apps" });
  const expectedDock: Array<{ name: string; href: string }> = [
    { name: "Files", href: "/projects/" },
    { name: "Notes", href: "/notes/" },
    { name: "Photos", href: "/photos/" },
    { name: "Contacts", href: "/contact/" },
  ];

  for (const item of expectedDock) {
    const link = dock.getByRole("link", { name: item.name, exact: true });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", item.href);
  }

  // Verify every icon image on Home decoded with natural dimensions
  const imageStates = await page.evaluate(() =>
    Array.from(document.querySelectorAll("img")).map((img) => ({
      src: img.getAttribute("src"),
      complete: img.complete,
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
    })),
  );
  expect(imageStates.length).toBe(6);
  for (const img of imageStates) {
    expect(img.complete, `image ${img.src} should finish loading`).toBe(true);
    expect(img.naturalWidth, `image ${img.src} should have naturalWidth`).toBe(256);
    expect(img.naturalHeight, `image ${img.src} should have naturalHeight`).toBe(256);
  }

  // Verify clicking Profile widget lands on Start here note with common toolbar
  await profileWidget.click();
  await expect(page).toHaveURL(/\/notes\/start-here\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Start here" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Core apps" })).toHaveCount(0);
  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);

  // Verify clicking Photos in dock lands on /photos/ and returns Home via toolbar
  await dock.getByRole("link", { name: "Photos", exact: true }).click();
  await expect(page).toHaveURL(/\/photos\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Photos" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Core apps" })).toHaveCount(0);

  expect(errors).toEqual([]);
});

test("meets >= 44x44 target sizes, layout geometry, and no horizontal overflow across viewports", async ({
  page,
}) => {
  const viewports = [
    { name: "narrow-phone", width: 320, height: 568, stacked: true },
    { name: "phone", width: 390, height: 844, stacked: true },
    { name: "tablet-portrait", width: 820, height: 1180, stacked: false },
    { name: "tablet-landscape", width: 1180, height: 820, stacked: false },
    { name: "laptop", width: 1440, height: 900, stacked: false },
  ];

  for (const vp of viewports) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto("/");

    // No horizontal overflow
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, `${vp.name} should not overflow horizontally`).toBeLessThanOrEqual(0);

    // Every interactive link meets >= 44 x 44 CSS px
    const links = page.locator("a");
    const count = await links.count();
    for (let i = 0; i < count; i++) {
      const box = await links.nth(i).boundingBox();
      expect(box, `link #${i} at ${vp.name} must have bounding box`).not.toBeNull();
      expect(box!.width, `link #${i} width at ${vp.name}`).toBeGreaterThanOrEqual(44);
      expect(box!.height, `link #${i} height at ${vp.name}`).toBeGreaterThanOrEqual(44);
    }

    // Profile & Trace widget composition
    const profileBox = await page.locator(".home-widget--profile").boundingBox();
    const traceBox = await page.locator(".home-widget--trace").boundingBox();
    expect(profileBox).not.toBeNull();
    expect(traceBox).not.toBeNull();

    if (vp.stacked) {
      expect(traceBox!.y).toBeGreaterThanOrEqual(profileBox!.y + profileBox!.height - 1);
    } else {
      expect(Math.abs(profileBox!.y - traceBox!.y)).toBeLessThanOrEqual(2);
      expect(traceBox!.x).toBeGreaterThan(profileBox!.x + profileBox!.width);
    }

    // Dock bounds stay inside viewport
    const dockBox = await page.locator(".home-dock").boundingBox();
    expect(dockBox).not.toBeNull();
    expect(dockBox!.x).toBeGreaterThanOrEqual(0);
    expect(dockBox!.x + dockBox!.width).toBeLessThanOrEqual(vp.width + 1);
  }
});

test("keyboard tab order and dock tooltips work cleanly", async ({ page }) => {
  await page.setViewportSize({ width: 1180, height: 820 });
  await page.goto("/");

  // Verify logical DOM/tab order of all interactive links on Home
  const expectedHrefs = [
    "/notes/start-here/",
    "/projects/agent-observability/",
    "/cv/",
    "https://github.com/Manav1712",
    "/overview/",
    "/projects/",
    "/notes/",
    "/photos/",
    "/contact/",
  ];

  const actualHrefs = await page.evaluate(() =>
    Array.from(document.querySelectorAll("a")).map((a) => a.getAttribute("href")),
  );
  expect(actualHrefs).toEqual(expectedHrefs);

  // Focus a dock item and verify tooltip settles to visible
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

  const shortcutsBox = await page.locator(".home-shortcuts").boundingBox();
  const dockBox = await page.locator(".home-dock").boundingBox();
  expect(shortcutsBox).not.toBeNull();
  expect(dockBox).not.toBeNull();

  // Dock stays below shortcuts in document flow (no overlap)
  expect(dockBox!.y).toBeGreaterThanOrEqual(shortcutsBox!.y + shortcutsBox!.height - 1);

  // Scrolling to bottom reveals the dock cleanly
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
