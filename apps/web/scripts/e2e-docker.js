// Runs the Playwright suite inside the official Playwright image, as CI does. Screenshots
// only match when they are rendered in the same environment, so refresh visual baselines
// with `pnpm e2e:docker --update-snapshots`. Run `pnpm build` first.
//
// The container reuses this checkout's node_modules and build output, so the host must be
// Linux with glibc, like the image (Ubuntu).
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

/** @param {string} message */
function fail(message) {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

const webDir = path.resolve(import.meta.dirname, "..");
const repoDir = path.resolve(webDir, "../..");

const glibc = process.report.getReport().header?.glibcVersionRuntime;
if (process.platform !== "linux" || !glibc) {
  fail(
    "pnpm e2e:docker needs a Linux host with glibc: the container reuses this checkout's " +
      "node_modules, whose native binaries are built for the host. Elsewhere, run `pnpm e2e` " +
      "for the functional tests and leave screenshots to CI.",
  );
}

if (!existsSync(path.join(webDir, ".next/BUILD_ID"))) {
  fail("No production build found: run `pnpm build` first.");
}

const { version } = JSON.parse(
  readFileSync(path.join(webDir, "node_modules/@playwright/test/package.json"), "utf8"),
);
const image = `mcr.microsoft.com/playwright:v${version}-noble`;

// The image ships its own Node. A self-contained Node install (such as mise's) is mounted
// so the app server runs on the version CI uses; a system install isn't, because mounting
// /usr would hide the image's own libraries.
const nodeHome = path.dirname(path.dirname(process.execPath));
const systemPrefixes = ["/", "/usr", "/usr/local", "/bin", "/opt/homebrew"];
const nodeArgs = systemPrefixes.includes(nodeHome)
  ? []
  : [
      "--env",
      `PATH=${nodeHome}/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin`,
      "--volume",
      `${nodeHome}:${nodeHome}:ro`,
    ];
if (nodeArgs.length === 0) {
  process.stderr.write(
    `Node runs from ${nodeHome}, so the image's own Node runs the app server (CI uses mise.toml's).\n`,
  );
}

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
    ...nodeArgs,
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
if (result.error) {
  fail(`Could not run docker: ${result.error.message}`);
}
process.exit(result.status ?? 1);
