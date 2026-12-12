// First-load JavaScript of the overview page: every script that the prerendered /en page
// makes a modern browser load. Budget from docs/plan.md section 6.4: at most 200 KB gzipped.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const build = path.join(import.meta.dirname, ".next");
const page = path.join(build, "server/app/en.html");
if (!existsSync(page)) {
  throw new Error(`${page} is missing: run \`pnpm build\` before \`pnpm size\`.`);
}

// Legacy polyfills load only in browsers without ES modules, so they don't count. Next.js
// lists them in its build manifest.
const { polyfillFiles = [] } = JSON.parse(
  readFileSync(path.join(build, "build-manifest.json"), "utf8"),
);
const legacy = new Set(polyfillFiles);

// The script tags and the RSC payload together name every chunk the page loads.
const html = readFileSync(page, "utf8");
const scripts = [...new Set(html.match(/\/_next\/static\/[^"'\s\\]+?\.js/g) ?? [])]
  .map((url) => url.slice("/_next/".length))
  .filter((file) => !legacy.has(file))
  .map((file) => `.next/${file}`);

const config = [
  {
    name: "First-load JS for /en (gzipped)",
    path: scripts,
    limit: "200 KB",
    gzip: true,
  },
];

export default config;
