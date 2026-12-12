import { defineConfig, devices } from "@playwright/test";

const port = 3101;
const baseURL = `http://127.0.0.1:${port}`;
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI
    ? [["github"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    locale: "en-US",
    trace: "retain-on-failure",
  },
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.001 },
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] }, testIgnore: "visual/**" },
    { name: "firefox", use: { ...devices["Desktop Firefox"] }, testIgnore: "visual/**" },
    { name: "webkit", use: { ...devices["Desktop Safari"] }, testIgnore: "visual/**" },
    { name: "mobile", use: { ...devices["Pixel 7"] }, testIgnore: "visual/**" },
    // Screenshots match only when rendered in the same environment: the official
    // Playwright image, both in CI and locally (pnpm e2e:docker).
    { name: "visual", use: { ...devices["Desktop Chrome"] }, testMatch: "visual/**/*.spec.ts" },
  ],
  webServer: {
    // Tests run against the production build: run `pnpm build` first.
    command: `./node_modules/.bin/next start --port ${port}`,
    url: `${baseURL}/en`,
    reuseExistingServer: !isCI,
    timeout: 60_000,
  },
});
