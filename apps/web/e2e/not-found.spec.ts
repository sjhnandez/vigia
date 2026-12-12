import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { WCAG_2_2_AA } from "./wcag";

// URLs that match no route: an unknown first segment, unknown paths under a locale, and an
// unknown API path. All of them get app/global-not-found.tsx.
const unknownPaths = ["/unknown.txt", "/es/no-existe", "/en/a/b/c", "/api/nothing"];

for (const path of unknownPaths) {
  test(`${path} returns 404 with the not-found page rendered on the server`, async ({
    request,
  }) => {
    const response = await request.get(path, { maxRedirects: 0 });

    expect(response.status()).toBe(404);
    // The server sends the page itself, not an empty shell that only JavaScript fills in.
    const html = await response.text();
    expect(html).toContain('<html lang="en"');
    expect(html).toContain("Page not found");
    expect(html).toContain("Página no encontrada");
  });
}

test("the not-found page offers both languages and has no axe violations", async ({ page }) => {
  await page.goto("/unknown.txt");

  await expect(page).toHaveTitle("Page not found · Página no encontrada");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
  await expect(page.getByRole("link", { name: "Go to the home page" })).toHaveAttribute(
    "href",
    "/en",
  );
  const spanish = page.locator('section[lang="es"]');
  await expect(spanish.getByRole("heading", { level: 2 })).toHaveText("Página no encontrada");
  await expect(spanish.getByRole("link", { name: "Ir a la página de inicio" })).toHaveAttribute(
    "href",
    "/es",
  );

  const results = await new AxeBuilder({ page }).withTags(WCAG_2_2_AA).analyze();
  expect(results.violations).toEqual([]);
});

test("a path that only starts with a reserved segment name still gets a locale", async ({
  request,
}) => {
  // The proxy skips the api, _next and _vercel segments, not every path starting with them.
  const response = await request.get("/apiary", { maxRedirects: 0 });

  expect(response.status()).toBe(307);
  expect(response.headers().location).toMatch(/\/en\/apiary$/);
});
