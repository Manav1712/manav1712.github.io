import { expect, test, type Page } from "@playwright/test";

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

async function stubClipboardFailure(page: Page) {
  await page.addInitScript(() => {
    const clipboard = {
      writeText: async () => {
        throw new Error("clipboard denied");
      },
    };
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      writable: true,
      value: clipboard,
    });
  });
}

test("contact card leads with identity, compact email/copy actions, and labeled rows", async ({
  page,
}) => {
  await stubClipboardSuccess(page);
  await page.goto("/contact/");

  await expect(page.getByRole("heading", { level: 1, name: "Contact" })).toBeVisible();
  await expect(page.locator(".contact-name")).toHaveText("Manav Jairam");
  await expect(page.locator(".contact-meta")).toContainText("Bay Area, CA");

  await expect(page.getByRole("link", { name: "manav172022@gmail.com" })).toHaveAttribute(
    "href",
    "mailto:manav172022@gmail.com",
  );
  await expect(page.getByRole("link", { name: "Send email" })).toHaveAttribute(
    "href",
    "mailto:manav172022@gmail.com",
  );
  await expect(page.getByRole("link", { name: /github\.com\/Manav1712/i })).toHaveAttribute(
    "href",
    "https://github.com/Manav1712",
  );
  await expect(page.getByRole("link", { name: /linkedin\.com\/in\/manav-jairam/i })).toHaveAttribute(
    "href",
    "https://www.linkedin.com/in/manav-jairam-0a881a1aa/",
  );
  await expect(page.getByRole("link", { name: "View résumé page" })).toHaveAttribute(
    "href",
    "/cv/",
  );
  await expect(page.getByRole("link", { name: "Download Résumé (PDF)" })).toHaveAttribute(
    "href",
    "/assets/resume.pdf",
  );

  await expect(page.locator("dt", { hasText: "GitHub" })).toBeVisible();
  await expect(page.locator("dt", { hasText: "LinkedIn" })).toBeVisible();
  await expect(page.locator("dt", { hasText: "Résumé" })).toBeVisible();

  const copyEmail = page.getByRole("button", { name: "Copy email" });
  const box = await copyEmail.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.width).toBeGreaterThanOrEqual(44);
  expect(box!.height).toBeGreaterThanOrEqual(44);

  await copyEmail.click();
  await expect(page.getByText("Email copied")).toBeVisible();
  const copied = await page.evaluate(
    () => (window as unknown as { __copiedText?: string }).__copiedText,
  );
  expect(copied).toBe("manav172022@gmail.com");
});

test("contact copy-email falls back to selectable text when clipboard fails", async ({
  page,
}) => {
  await stubClipboardFailure(page);
  await page.goto("/contact/");
  await page.getByRole("button", { name: "Copy email" }).click();

  await expect(page.getByText("Email copied")).toHaveCount(0);
  const fallback = page.getByRole("textbox", { name: "Email" });
  await expect(fallback).toBeVisible();
  await expect(fallback).toHaveAttribute("readonly", "");
  await expect(fallback).toHaveValue("manav172022@gmail.com");
});

test("résumé page links to PDF, files, research, notes, and contact", async ({ page }) => {
  await page.goto("/cv/");

  await expect(page.getByRole("heading", { level: 1, name: "Résumé" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Download Résumé (PDF)" })).toHaveAttribute(
    "href",
    "/assets/resume.pdf",
  );
  await expect(page.getByRole("link", { name: "Browse Files" })).toHaveAttribute(
    "href",
    "/projects/",
  );
  await expect(
    page.getByRole("link", { name: "Learning for Optimization under Uncertainty" }),
  ).toHaveAttribute("href", "/projects/princeton/");
  await expect(page.getByRole("link", { name: "Browse Notes" })).toHaveAttribute(
    "href",
    "/notes/",
  );
  await expect(page.getByRole("link", { name: "Contact Manav Jairam" })).toHaveAttribute(
    "href",
    "/contact/",
  );
});

test("contact, résumé, and princeton remain readable with JavaScript disabled", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();

  await page.goto("/contact/");
  await expect(page.getByRole("heading", { level: 1, name: "Contact" })).toBeVisible();
  await expect(page.getByRole("link", { name: "manav172022@gmail.com" })).toHaveAttribute(
    "href",
    "mailto:manav172022@gmail.com",
  );

  await page.goto("/cv/");
  await expect(page.getByRole("heading", { level: 1, name: "Résumé" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Download Résumé (PDF)" })).toHaveAttribute(
    "href",
    "/assets/resume.pdf",
  );
  await expect(
    page.getByRole("link", { name: "Learning for Optimization under Uncertainty" }),
  ).toHaveAttribute("href", "/projects/princeton/");

  await page.goto("/projects/princeton/");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Learning for Optimization under Uncertainty",
    }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "stellatogrp/lropt on GitHub" })).toHaveAttribute(
    "href",
    "https://github.com/stellatogrp/lropt",
  );

  await context.close();
});
