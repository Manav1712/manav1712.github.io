import type { Page } from "@playwright/test";

function isStaticExportNoise(text: string): boolean {
  return /access\s*control\s*checks/i.test(text);
}

export function collectPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (err) => {
    if (!isStaticExportNoise(err.message)) {
      errors.push(err.message);
    }
  });
  page.on("console", (msg) => {
    if (msg.type() === "error" && !isStaticExportNoise(msg.text())) {
      errors.push(msg.text());
    }
  });
  return errors;
}
