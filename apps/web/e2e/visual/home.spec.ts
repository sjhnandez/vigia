import { expect, test } from "@playwright/test";

for (const locale of ["en", "es"]) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`home page (${locale}, ${colorScheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(`/${locale}`);
      await page.evaluate(() => document.fonts.ready);

      await expect(page).toHaveScreenshot(`home-${locale}-${colorScheme}.png`, { fullPage: true });
    });
  }
}
