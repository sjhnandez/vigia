import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const WCAG_2_2_AA = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

test("redirects / to the English home page by default", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Payments monitoring console");
});

test("redirects / to Spanish when the browser prefers it", async ({ browser }) => {
  const context = await browser.newContext({ locale: "es-MX" });
  const page = await context.newPage();

  await page.goto("/");

  await expect(page).toHaveURL(/\/es$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await context.close();
});

test("switches language from the header", async ({ page }) => {
  await page.goto("/en");

  await page
    .getByRole("navigation", { name: "Language" })
    .getByRole("link", { name: "Español" })
    .click();

  await expect(page).toHaveURL(/\/es$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Consola de monitoreo de pagos");
});

test("the skip link is the first tab stop and moves focus to the main content", async ({
  page,
  browserName,
}) => {
  await page.goto("/en");

  // WebKit, like Safari, puts links in the tab order only with Option+Tab.
  await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
});

for (const locale of ["en", "es"]) {
  test(`has no WCAG 2.2 AA violations that axe can detect (${locale})`, async ({ page }) => {
    await page.goto(`/${locale}`);

    const results = await new AxeBuilder({ page }).withTags(WCAG_2_2_AA).analyze();

    expect(results.violations).toEqual([]);
  });
}

test("unknown pages return 404 with a localized message", async ({ page }) => {
  const response = await page.goto("/es/no-existe");

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Página no encontrada");
});
