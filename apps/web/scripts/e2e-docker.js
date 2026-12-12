// Runs the Playwright suite inside the official Playwright image, as CI does. Screenshots
// only match when they are rendered in the same environment, so refresh visual baselines
// with `pnpm e2e:docker --update-snapshots`. Run `pnpm build` first.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const webDir = path.resolve(import.meta.dirname, "..");
const repoDir = path.resolve(webDir, "../..");

if (!existsSync(path.join(webDir, ".next/BUILD_ID"))) {
  process.stderr.write("No production build found: run `pnpm build` first.\n");
  process.exit(1);
}

const { version } = JSON.parse(
  readFileSync(path.join(webDir, "node_modules/@playwright/test/package.json"), "utf8"),
);
const image = `mcr.microsoft.com/playwright:v${version}-noble`;

// The image ships its own Node; mount the one running this script (pinned by mise) so the
// app server runs on the same Node version as in CI.
const nodeHome = path.dirname(path.dirname(process.execPath));

const result = spawnSync(
  "docker",
  [
    "run",
    "--rm",
    "--init",
    "--ipc=host",
    "--user",
    `${String(process.getuid?.())}:${String(process.getgid?.())}`,
    "--env",
    "HOME=/tmp",
    "--env",
    `PATH=${nodeHome}/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin`,
    "--volume",
    `${nodeHome}:${nodeHome}:ro`,
    // Same path inside the container, since the build output records absolute paths.
    "--volume",
    `${repoDir}:${repoDir}`,
    "--workdir",
    webDir,
    image,
    "./node_modules/.bin/playwright",
    "test",
    ...process.argv.slice(2),
  ],
  { stdio: "inherit" },
);
process.exit(result.status ?? 1);
