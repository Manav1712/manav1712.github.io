import { expect, test, type Page } from "@playwright/test";

async function viewportWidth(page: Page): Promise<number> {
  return page.viewportSize()?.width ?? 0;
}

test("files index shows the three folders and files the observability project", async ({
  page,
}) => {
  await page.goto("/projects/");

  await expect(page.locator("#work")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Files" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Featured Work" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Research" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Archive" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Download Résumé (PDF)" })).toBeVisible();

  const width = await viewportWidth(page);
  const projectLink = page.getByRole("link", { name: "Inside an agent trace" });
  const princetonLink = page.getByRole("link", { name: /Learning for Optimization|Princeton|lropt/i });

  if (width < 700) {
    await expect(page.locator("#featured-work")).toBeHidden();
    await page.goto("/projects/#research");
    await expect(princetonLink).toHaveAttribute("href", "/projects/princeton/");
    await page.goto("/projects/#archive");
    await expect(page.getByText("Nothing in Archive yet.")).toBeVisible();
    await page.goto("/projects/#featured-work");
    await expect(projectLink).toHaveAttribute("href", "/projects/agent-observability/");
    return;
  }

  await expect(page.getByText("Select a project.")).toBeVisible();
  await expect(projectLink).toHaveAttribute("href", "/projects/agent-observability/");
  await page.getByRole("link", { name: "Research" }).click();
  await expect(princetonLink).toHaveAttribute("href", "/projects/princeton/");
  await page.getByRole("link", { name: "Archive" }).click();
  await expect(page.getByText("Nothing in Archive yet.")).toBeVisible();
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
    article.getByText(
      /During a summer internship at Princeton Research Computing under Professor Bartolomeo Stellato/i,
    ),
  ).toBeVisible();

  const lroptLink = article.getByRole("link", { name: "stellatogrp/lropt on GitHub" });
  await expect(lroptLink).toHaveAttribute("href", "https://github.com/stellatogrp/lropt");
  await expect(lroptLink).toHaveAttribute("rel", /noopener/);
});

test("document view keeps résumé and contact actions in the files sidebar", async ({
  page,
}) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1000, "wide three-column layout only");

  await page.goto("/projects/agent-observability/");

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

test("decision lead sits above the long narrative", async ({ page }) => {
  await page.goto("/projects/agent-observability/");

  await expect(page.getByRole("heading", { name: "Role" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Constraint" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Decision" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Outcome" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Why a session-level trace mattered" }),
  ).toBeVisible();

  const leadComesFirst = await page.evaluate(() => {
    const heading = (name: string) =>
      [...document.querySelectorAll("h2")].find((node) => node.textContent === name);
    const role = heading("Role");
    const narrative = heading("Why a session-level trace mattered");
    if (!role || !narrative) {
      return false;
    }
    return Boolean(role.compareDocumentPosition(narrative) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  expect(leadComesFirst).toBe(true);
});

test("document layout shows the columns that fit the viewport", async ({ page }) => {
  await page.goto("/projects/agent-observability/");

  const toolbar = page.locator(".files-toolbar");
  const toolbarBox = await toolbar.boundingBox();
  expect(toolbarBox).not.toBeNull();
  expect(toolbarBox!.height).toBeGreaterThanOrEqual(44);
  expect(toolbarBox!.height).toBeLessThanOrEqual(52);

  await expect(page.getByRole("link", { name: "Home", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Text view" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Back to Files" })).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 1, name: "Inside an agent trace" }),
  ).toBeVisible();

  const width = await viewportWidth(page);
  if (width >= 1000) {
    await expect(page.getByRole("navigation", { name: "Folders" })).toBeVisible();
    await expect(page.locator("#featured-work")).toBeVisible();
    await expect(page.locator(".files-reader")).toBeVisible();
    await expect(page.getByRole("link", { name: "Inside an agent trace" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    const columns = ["#folders", "#featured-work", ".files-reader"];
    const boxes = [];
    for (const selector of columns) {
      const box = await page.locator(selector).boundingBox();
      expect(box).not.toBeNull();
      boxes.push(box!);
    }
    const overlapTop = Math.max(...boxes.map((box) => box.y));
    const overlapBottom = Math.min(...boxes.map((box) => box.y + box.height));
    expect(overlapBottom).toBeGreaterThan(overlapTop);
    return;
  }

  await expect(page.getByRole("navigation", { name: "Folders" })).toBeHidden();
  await expect(page.locator("#featured-work")).toBeHidden();
  await expect(page.locator(".files-reader")).toBeVisible();
});

test("phone index opens a folder list from its anchor", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 700, "phone layout only");

  await page.goto("/projects/");
  await expect(page.getByRole("link", { name: "Featured Work" })).toBeVisible();
  await expect(page.locator("#featured-work")).toBeHidden();

  await page.goto("/projects/#featured-work");
  await expect(page.locator("#featured-work")).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to folders" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Inside an agent trace" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Folders" })).toBeHidden();
});

test("mid-width folders control opens and closes the folder rail", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 820 });
  await page.goto("/projects/agent-observability/");

  const foldersToggle = page.getByRole("link", { name: "Folders", exact: true });
  await expect(foldersToggle).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Folders" })).toBeHidden();
  await expect(page.locator("#featured-work")).toBeVisible();
  await expect(page.locator(".files-reader")).toBeVisible();

  await foldersToggle.click();
  await expect(page).toHaveURL(/#folders$/);
  await expect(page.getByRole("navigation", { name: "Folders" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Research" })).toBeVisible();
  await expect(page.locator("#featured-work")).toBeHidden();

  await page.getByRole("link", { name: "Close folders" }).click();
  await expect(page).toHaveURL(/#featured-work$/);
  await expect(page.getByRole("navigation", { name: "Folders" })).toBeHidden();
  await expect(page.locator("#featured-work")).toBeVisible();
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
    await page.goto("/projects/agent-observability/");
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

  const featured = page.getByRole("link", { name: "Featured Work" });
  await featured.focus();
  await expect(featured).toBeFocused();
  const box = await featured.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.height).toBeGreaterThanOrEqual(44);
  expect(box!.width).toBeGreaterThanOrEqual(44);

  const width = await viewportWidth(page);
  if (width < 700) {
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#featured-work$/);
  }

  const project = page.getByRole("link", { name: "Inside an agent trace" });
  await project.focus();
  await expect(project).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/projects\/agent-observability\/$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Inside an agent trace" }),
  ).toBeVisible();
});

test("files folders and decision lead are in the static HTML without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();

  await page.goto("/projects/");
  await expect(page.locator('.files-folder-link[href="#featured-work"]')).toHaveCount(1);
  await expect(page.locator('.files-folder-link[href="#research"]')).toHaveCount(1);
  await expect(page.locator('.files-folder-link[href="#archive"]')).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1, name: "Files" })).toBeVisible();

  await page.goto("/projects/agent-observability/");
  await expect(page.getByRole("heading", { name: "Role" })).toBeVisible();
  await expect(page.locator(".decision-lead")).toContainText("session-level trace view");
  await expect(page.getByRole("heading", { name: "Constraint" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Decision" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Outcome" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to Files" })).toHaveAttribute(
    "href",
    "/projects/",
  );

  await context.close();
});
