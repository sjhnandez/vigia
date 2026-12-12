// First-load JavaScript of the overview page: every script that the prerendered /en page
// makes a modern browser load. Budget from docs/plan.md section 6.4: at most 200 KB gzipped.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const page = path.join(import.meta.dirname, ".next/server/app/en.html");
if (!existsSync(page)) {
  throw new Error(`${page} is missing: run \`pnpm build\` before \`pnpm size\`.`);
}

const html = readFileSync(page, "utf8");
const chunk = /\/_next\/(static\/[^"'\s\\]+?\.js)/;

// Script tags and the RSC payload both name chunks. Legacy polyfills sit in a `noModule`
// script, which modern browsers skip, so they don't count.
const legacy = new Set(
  [...html.matchAll(/<script\b[^>]*>/g)]
    .filter(([tag]) => /\bnoModule\b/i.test(tag))
    .map(([tag]) => chunk.exec(tag)?.[1])
    .filter((file) => file !== undefined),
);
const scripts = [...new Set([...html.matchAll(new RegExp(chunk, "g"))].map((m) => m[1]))]
  .filter((file) => file !== undefined && !legacy.has(file))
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
