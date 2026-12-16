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

  const gatewayLink = page.getByRole("link", { name: "A shared agent gateway" });
  const researchLink = page.getByRole("link", { name: "Convex optimization under uncertainty" });

  if (width < 700) {
    await expect(page.locator("#featured-work")).toBeHidden();
    await page.goto("/projects/#research");
    await expect(researchLink).toHaveAttribute("href", "/projects/princeton/");
    await page.goto("/projects/#archive");
    await expect(page.getByText("Nothing in Archive yet.")).toBeVisible();
    await page.goto("/projects/#featured-work");
    await expect(projectLink).toHaveAttribute("href", "/projects/agent-observability/");
    await expect(gatewayLink).toHaveAttribute("href", "/projects/agent-gateway/");
    return;
  }

  await expect(page.getByText("Select a project.")).toBeVisible();
  await expect(projectLink).toHaveAttribute("href", "/projects/agent-observability/");
  await expect(gatewayLink).toHaveAttribute("href", "/projects/agent-gateway/");
  await page.getByRole("link", { name: "Research" }).click();
  await expect(researchLink).toHaveAttribute("href", "/projects/princeton/");
  await page.getByRole("link", { name: "Archive" }).click();
  await expect(page.getByText("Nothing in Archive yet.")).toBeVisible();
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
  await expect(page.getByRole("link", { name: "Text view" })).toBeVisible();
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

test("gateway case study leads with the decision and has no trace", async ({ page }) => {
  await page.goto("/projects/agent-gateway/");

  await expect(page.getByRole("heading", { level: 1, name: "A shared agent gateway" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Role" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Constraint" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Decision" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Outcome" })).toBeVisible();
  await expect(page.locator(".decision-lead")).toContainText("Apigee");
  await expect(page.locator(".decision-lead")).toContainText("About ten agents");
  await expect(page.locator(".trace-specimen")).toHaveCount(0);

  const leadComesFirst = await page.evaluate(() => {
    const heading = (name: string) =>
      [...document.querySelectorAll("h2")].find((node) => node.textContent === name);
    const role = heading("Role");
    const narrative = heading("The shared routing problem");
    if (!role || !narrative) {
      return false;
    }
    return Boolean(role.compareDocumentPosition(narrative) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  expect(leadComesFirst).toBe(true);
});

test("princeton research entry links to the public package", async ({ page }) => {
  await page.goto("/projects/princeton/");

  await expect(
    page.getByRole("heading", { level: 1, name: "Convex optimization under uncertainty" }),
  ).toBeVisible();
  await expect(page.getByText("Manav Jairam")).toBeVisible();
  await expect(page.getByRole("link", { name: "stellatogrp/lropt" })).toHaveAttribute(
    "href",
    "https://github.com/stellatogrp/lropt",
  );
  await expect(page.locator(".decision-lead")).toHaveCount(0);
  await expect(page.locator(".trace-specimen")).toHaveCount(0);
});

test("text view lists the gateway and princeton projects", async ({ page }) => {
  await page.goto("/overview/");

  await expect(page.getByRole("link", { name: "A shared agent gateway" })).toHaveAttribute(
    "href",
    "/projects/agent-gateway/",
  );
  await expect(
    page.getByRole("link", { name: "Convex optimization under uncertainty" }),
  ).toHaveAttribute("href", "/projects/princeton/");
});
