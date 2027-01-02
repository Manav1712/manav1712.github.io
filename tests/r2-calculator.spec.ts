import { expect, test, type Page } from "@playwright/test";
import { collectPageErrors } from "./console";

async function clickKeys(page: Page, names: readonly string[]) {
  const keypad = page.getByRole("group", { name: "Calculator keypad" });
  for (const name of names) {
    await keypad.getByRole("button", { name, exact: true }).click();
  }
}

test("calculator app handles percentage, decimals, repeated equals, and divide-by-zero recovery", async ({
  page,
}) => {
  const errors = collectPageErrors(page);
  await page.goto("/calculator/");

  await expect(page.getByRole("heading", { level: 1, name: "Calculator" })).toBeVisible();
  const display = page.getByTestId("calculator-display");
  await expect(display).toHaveText("0");
  await expect(display).toHaveCSS("font-variant-numeric", /tabular-nums/);
  await expect(page.getByText(/Supports keypad taps and keyboard input/)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Keyboard shortcuts" })).toBeVisible();

  const firstKey = page.getByRole("group", { name: "Calculator keypad" }).getByRole("button", { name: "All clear" });
  const firstKeyBox = await firstKey.boundingBox();
  expect(firstKeyBox?.y ?? 999).toBeLessThan(240);

  await clickKeys(page, ["2", "Add"]);
  await expect(page.getByRole("button", { name: "Add", exact: true })).toHaveAttribute("aria-pressed", "true");
  await clickKeys(page, ["3", "Equals"]);
  await expect(display).toHaveText("5");

  await clickKeys(page, ["All clear", "9", "9", "9", "9", "9", "9", "9", "9", "9", "9", "9", "9"]);
  await expect(display).toHaveText("999999999999");
  await clickKeys(page, ["Multiply", "2", "Equals"]);
  await expect(display).toHaveText("2e+12");

  // 1. Additive & subtractive percentage semantics
  await clickKeys(page, ["2", "0", "0", "Add", "1", "0", "Percent", "Equals"]);
  await expect(display).toHaveText("220");

  await clickKeys(page, ["All clear", "8", "0", "Subtract", "2", "5", "Percent", "Equals"]);
  await expect(display).toHaveText("60");

  // Multiplicative & standalone percentage semantics
  await clickKeys(page, ["All clear", "5", "0", "Percent"]);
  await expect(display).toHaveText("0.5");

  await clickKeys(page, ["All clear", "2", "0", "0", "Multiply", "1", "5", "Percent", "Equals"]);
  await expect(display).toHaveText("30");

  // 2. Decimal formatting without floating-point noise, duplicate decimals, leading decimal
  await clickKeys(page, ["All clear", "0", "Decimal point", "1", "Add", "0", "Decimal point", "2", "Equals"]);
  await expect(display).toHaveText("0.3");

  await clickKeys(page, ["All clear", "1", "Decimal point", "Decimal point", "5"]);
  await expect(display).toHaveText("1.5");

  await clickKeys(page, ["All clear", "Decimal point", "5"]);
  await expect(display).toHaveText("0.5");

  // 3. Repeated equals
  await clickKeys(page, ["All clear", "5", "Add", "3", "Equals"]);
  await expect(display).toHaveText("8");
  await clickKeys(page, ["Equals"]);
  await expect(display).toHaveText("11");
  await clickKeys(page, ["Equals"]);
  await expect(display).toHaveText("14");

  await clickKeys(page, ["All clear", "1", "0", "0", "Divide", "2", "Equals"]);
  await expect(display).toHaveText("50");
  await clickKeys(page, ["Equals"]);
  await expect(display).toHaveText("25");

  // 4. Divide-by-zero recovery (digit starts fresh; AC clears cleanly)
  await clickKeys(page, ["All clear", "8", "Divide", "0", "Equals"]);
  await expect(display).toHaveText("Cannot divide by zero");
  await clickKeys(page, ["5"]);
  await expect(display).toHaveText("5");

  await clickKeys(page, ["Divide", "0", "Equals"]);
  await expect(display).toHaveText("Cannot divide by zero");
  await clickKeys(page, ["All clear"]);
  await expect(display).toHaveText("0");

  // Sign toggle and backspace
  await clickKeys(page, ["4", "2", "Toggle sign"]);
  await expect(display).toHaveText("-42");
  await clickKeys(page, ["Backspace"]);
  await expect(display).toHaveText("-4");

  expect(errors).toEqual([]);
});

test("calculator supports keyboard input without hijacking Search shortcut", async ({
  page,
}) => {
  const errors = collectPageErrors(page);
  await page.goto("/calculator/");

  const display = page.getByTestId("calculator-display");
  await expect(display).toHaveText("0");

  await page.keyboard.type("200+10%");
  await page.keyboard.press("Enter");
  await expect(display).toHaveText("220");

  await page.keyboard.press("Escape");
  await expect(display).toHaveText("0");

  await page.keyboard.type("123");
  await page.keyboard.press("Backspace");
  await expect(display).toHaveText("12");

  await page.getByRole("button", { name: "Keyboard shortcuts" }).click();
  await expect(page.getByText(/Keyboard: 0–9/)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByText(/Keyboard: 0–9/)).toHaveCount(0);
  await expect(display).toHaveText("12");

  // Cmd/Ctrl+K still opens Search, and typing inside Search does not mutate Calculator
  await expect(async () => {
    const dialog = page.getByRole("dialog", { name: "Search" });
    if ((await dialog.count()) === 0) {
      await page.keyboard.press("Control+K");
    }
    await expect(dialog).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 5_000 });

  await page.keyboard.type("9");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Search" })).toHaveCount(0);
  await expect(display).toHaveText("12");

  expect(errors).toEqual([]);
});

test("Home page 2 Calculator tile launches /calculator/ and returns with focus", async ({
  page,
}) => {
  const errors = collectPageErrors(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Page 2 of 2" }).click();

  const tile = page.locator('[data-launch-id="grid-2-calculator"]');
  await expect(tile).toBeVisible();
  await expect(tile).toHaveAttribute("href", "/calculator/");
  await tile.click();
  await expect(page).toHaveURL(/\/calculator\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Calculator" })).toBeVisible();

  const display = page.getByTestId("calculator-display");
  await expect(display).toHaveText("0");
  await clickKeys(page, ["2", "Add", "3", "Equals"]);
  await expect(display).toHaveText("5");

  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("[data-home-pager]")).toHaveAttribute(
    "data-active-page",
    "2",
  );
  await expect(page.locator('[data-launch-id="grid-2-calculator"]')).toBeFocused();

  expect(errors).toEqual([]);
});

test("calculator route remains readable with JavaScript disabled", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();

  const response = await page.goto("/calculator/");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1, name: "Calculator" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Home", exact: true })).toHaveAttribute(
    "href",
    "/",
  );

  await context.close();
});
