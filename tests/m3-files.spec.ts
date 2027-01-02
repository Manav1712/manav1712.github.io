import { expect, test, type Page } from "@playwright/test";

async function viewportWidth(page: Page): Promise<number> {
  return page.viewportSize()?.width ?? 0;
}

function researchLink(page: Page) {
  return page.locator('.files-item-link[href="/projects/princeton/"]');
}

function folderLink(page: Page, name: string) {
  return page
    .getByRole("navigation", { name: "Folders" })
    .getByRole("link", { name });
}

async function expectResearchSelected(page: Page) {
  const folders = page.getByRole("navigation", { name: "Folders" });
  if (await folders.isVisible()) {
    await expect(folderLink(page, "Research")).toHaveAttribute(
      "aria-current",
      "true",
    );
    await expect(folderLink(page, "Featured Work")).not.toHaveAttribute(
      "aria-current",
      "true",
    );
    return;
  }

  await expect(page.locator(".files-shell")).toHaveAttribute(
    "data-folder",
    "research",
  );
}

test("files index shows the three folders and files the Princeton research entry", async ({
  page,
}) => {
  await page.goto("/projects/");

  await expect(page.locator("#work")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Files" })).toBeVisible();
  await expect(folderLink(page, "Featured Work")).toBeVisible();
  await expect(folderLink(page, "Research")).toBeVisible();
  await expect(folderLink(page, "Archive")).toBeVisible();
  await expect(page.getByRole("link", { name: "Download Résumé (PDF)" })).toBeVisible();

  const width = await viewportWidth(page);
  const princetonLink = researchLink(page);

  if (width < 700) {
    await expect(page.locator("#research")).toBeHidden();
    await expect(page.locator("#featured-work")).toBeHidden();
    await page.goto("/projects/#research");
    await expect(princetonLink).toHaveAttribute("href", "/projects/princeton/");
    await page.goto("/projects/#archive");
    await expect(page.locator("#archive").getByText("Nothing in Archive yet.")).toBeVisible();
    await page.goto("/projects/#featured-work");
    await expect(
      page.locator("#featured-work").getByText("Nothing in Featured Work yet."),
    ).toBeVisible();
    return;
  }

  await expect(folderLink(page, "Research")).toHaveAttribute(
    "aria-current",
    "true",
  );
  await expect(folderLink(page, "Featured Work")).not.toHaveAttribute(
    "aria-current",
    "true",
  );
  await expect(page.locator("#research")).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Research" })).toBeVisible();
  await expect(princetonLink).toHaveAttribute("href", "/projects/princeton/");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Learning for Optimization under Uncertainty",
    }),
  ).toBeVisible();
  await expect(page.getByText("Select a project.")).toHaveCount(0);
  await expect(
    page.locator("#featured-work").getByText("Nothing in Featured Work yet."),
  ).toBeHidden();

  await folderLink(page, "Archive").click();
  await expect(page).toHaveURL(/#archive$/);
  await expect(folderLink(page, "Archive")).toHaveAttribute(
    "aria-current",
    "true",
  );
  await expect(
    page.locator("#archive").getByText("Nothing in Archive yet."),
  ).toBeVisible();
});

test("/projects/#research marks Research current and Featured Work not current", async ({
  page,
}) => {
  await page.goto("/projects/#research");

  await expect(page.locator("#work")).toBeVisible();
  await expectResearchSelected(page);
  await expect(page.locator("#research")).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Research" })).toBeVisible();
  await expect(researchLink(page)).toHaveAttribute("href", "/projects/princeton/");
});

test("/projects/#work keeps the Files root reachable", async ({ page }) => {
  await page.goto("/projects/#work");
  await expect(page.locator("#work")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Files" })).toBeVisible();
});

test("princeton research entry renders with verified attribution and public link", async ({
  page,
}) => {
  await page.goto("/projects/princeton/");

  await expect(page).toHaveURL(/\/projects\/princeton\/$/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://manav1712.github.io/projects/princeton/",
  );

  const article = page.getByRole("article");
  await expect(
    article.getByRole("heading", {
      level: 1,
      name: "Learning for Optimization under Uncertainty",
    }),
  ).toBeVisible();
  await expect(
    article
      .getByText(
        /During a summer internship at Princeton Research Computing under Professor Bartolomeo Stellato/i,
      )
  ).toBeVisible();

  const lroptLink = article.getByRole("link", { name: "stellatogrp/lropt on GitHub" });
  await expect(lroptLink).toHaveAttribute("href", "https://github.com/stellatogrp/lropt");
  await expect(lroptLink).toHaveAttribute("rel", /noopener/);

  await expectResearchSelected(page);
});

test("document view keeps résumé and contact actions in the files sidebar", async ({
  page,
}) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1000, "wide three-column layout only");

  await page.goto("/projects/princeton/");

  const folders = page.getByRole("navigation", { name: "Folders" });
  await expect(folders).toBeVisible();
  await expect(folders.getByRole("link", { name: "Résumé page" })).toHaveAttribute(
    "href",
    "/cv/",
  );
  await expect(folders.getByRole("link", { name: "Download Résumé (PDF)" })).toHaveAttribute(
    "href",
    "/assets/resume.pdf",
  );
  await expect(folders.getByRole("link", { name: "Contact", exact: true })).toHaveAttribute(
    "href",
    "/contact/",
  );
});

test("document layout shows the columns that fit the viewport", async ({ page }) => {
  await page.goto("/projects/princeton/");

  const toolbar = page.locator(".files-toolbar");
  const toolbarBox = await toolbar.boundingBox();
  expect(toolbarBox).not.toBeNull();
  expect(toolbarBox!.height).toBeGreaterThanOrEqual(44);
  expect(toolbarBox!.height).toBeLessThanOrEqual(52);

  await expect(page.getByRole("link", { name: "Home", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Text view" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Search" })).toBeVisible();
  const searchBox = await page.getByRole("button", { name: "Search" }).boundingBox();
  expect(searchBox).not.toBeNull();
  expect(searchBox!.x + searchBox!.width).toBeLessThanOrEqual(
    (page.viewportSize()?.width ?? 0) + 1,
  );
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Learning for Optimization under Uncertainty",
    }),
  ).toBeVisible();

  const width = await viewportWidth(page);
  if (width < 700) {
    await expect(page.getByRole("link", { name: "Back to Research" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Back to Files" })).toBeHidden();
  } else {
    await expect(page.getByRole("link", { name: "Back to Files" })).toBeVisible();
  }
  if (width >= 1000) {
    await expect(page.getByRole("navigation", { name: "Folders" })).toBeVisible();
    await expect(page.locator("#research")).toBeVisible();
    await expect(page.locator(".files-reader")).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Learning for Optimization under Uncertainty" }),
    ).toHaveAttribute("aria-current", "page");
    await expect(page.locator(".files-back-to-folders").first()).toBeHidden();

    const columns = ["#folders", "#research", ".files-reader"];
    const boxes = [];
    for (const selector of columns) {
      const box = await page.locator(selector).boundingBox();
      expect(box).not.toBeNull();
      boxes.push(box!);
    }
    const overlapTop = Math.max(...boxes.map((box) => box.y));
    const overlapBottom = Math.min(...boxes.map((box) => box.y + box.height));
    expect(overlapBottom).toBeGreaterThan(overlapTop);

    const readerBox = boxes[2];
    expect(readerBox.width).toBeGreaterThan(boxes[0].width);
    expect(readerBox.width).toBeGreaterThan(boxes[1].width);
    return;
  }

  await expect(page.getByRole("navigation", { name: "Folders" })).toBeHidden();
  await expect(page.locator("#research")).toBeHidden();
  await expect(page.locator(".files-reader")).toBeVisible();
});

test("phone index opens a folder list from its anchor", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 700, "phone layout only");

  await page.goto("/projects/");
  await expect(folderLink(page, "Research")).toBeVisible();
  await expect(page.locator("#research")).toBeHidden();

  await page.goto("/projects/#research");
  await expect(page.locator("#research")).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to folders" })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Learning for Optimization under Uncertainty" }),
  ).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Folders" })).toBeHidden();
});

test("phone document back returns to the research list", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 700, "phone layout only");

  await page.goto("/projects/#research");
  await researchLink(page).click();
  await expect(page).toHaveURL(/\/projects\/princeton\/$/);
  await page.getByRole("link", { name: "Back to Research" }).click();
  await expect(page).toHaveURL(/\/projects\/#research$/);
  await expect(page.locator("#research")).toBeVisible();
});

test("mid-width folders control opens and closes the folder rail", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 820 });
  await page.goto("/projects/princeton/");

  const foldersToggle = page.getByRole("link", { name: "Folders", exact: true });
  await expect(foldersToggle).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Folders" })).toBeHidden();
  await expect(page.locator("#research")).toBeVisible();
  await expect(page.locator(".files-reader")).toBeVisible();

  await foldersToggle.click();
  await expect(page).toHaveURL(/#folders$/);
  await expect(page.getByRole("navigation", { name: "Folders" })).toBeVisible();
  await expect(folderLink(page, "Research")).toBeVisible();
  await expect(page.locator("#research")).toBeHidden();

  await page.getByRole("link", { name: "Close folders" }).click();
  await expect(page).toHaveURL(/#research$/);
  await expect(page.getByRole("navigation", { name: "Folders" })).toBeHidden();
  await expect(page.locator("#research")).toBeVisible();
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
    await page.goto("/projects/princeton/");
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

test("folder and project links accept keyboard focus", async ({ page }) => {
  await page.goto("/projects/");

  const research = folderLink(page, "Research");
  await research.focus();
  await expect(research).toBeFocused();
  const box = await research.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.height).toBeGreaterThanOrEqual(44);
  expect(box!.width).toBeGreaterThanOrEqual(44);

  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#research$/);

  const project = page.getByRole("link", {
    name: "Learning for Optimization under Uncertainty",
  });
  await project.focus();
  await expect(project).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/projects\/princeton\/$/);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Learning for Optimization under Uncertainty",
    }),
  ).toBeVisible();
});

test("folder selection follows browser history", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 700, "wide and mid layouts");

  await page.goto("/projects/");
  await folderLink(page, "Research").click();
  await expect(page).toHaveURL(/#research$/);
  await folderLink(page, "Archive").click();
  await expect(page).toHaveURL(/#archive$/);
  await expect(folderLink(page, "Archive")).toHaveAttribute(
    "aria-current",
    "true",
  );

  await page.goBack();
  await expect(page).toHaveURL(/#research$/);
  await expect(folderLink(page, "Research")).toHaveAttribute(
    "aria-current",
    "true",
  );
  await expect(folderLink(page, "Featured Work")).not.toHaveAttribute(
    "aria-current",
    "true",
  );
});

test("files folders and research narrative are in the static HTML without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();

  await page.goto("/projects/");
  await expect(page.locator('.files-folder-link[href="/projects/#featured-work"]')).toHaveCount(1);
  await expect(page.locator('.files-folder-link[href="/projects/#research"]')).toHaveCount(1);
  await expect(page.locator('.files-folder-link[href="/projects/#archive"]')).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1, name: "Files" })).toBeVisible();
  await expect(page.locator('.files-folder-link[href="/projects/#research"]')).toHaveAttribute(
    "aria-current",
    "true",
  );

  await page.goto("/projects/#research");
  await expect(page.locator("#research")).toBeVisible();
  await expect(page.locator('.files-folder-link[href="/projects/#research"]')).toHaveAttribute(
    "aria-current",
    "true",
  );

  await page.goto("/projects/princeton/");
  await expect(page.getByRole("heading", { name: "Problem and contribution" })).toBeVisible();
  const backToFiles = page.getByRole("link", { name: "Back to Files" });
  if (await backToFiles.isVisible()) {
    await expect(backToFiles).toHaveAttribute("href", "/projects/");
  } else {
    await expect(page.getByRole("link", { name: "Back to Research" })).toHaveAttribute(
      "href",
      "/projects/#research",
    );
  }

  await context.close();
});
