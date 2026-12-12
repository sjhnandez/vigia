#!/usr/bin/env node
// Lints changed files and typechecks the workspace packages that contain them.
//
//   node scripts/check-packages.mjs --hook     Claude Code PostToolUse hook: reads the edited
//                                              file from the hook input on stdin. Exit code 2
//                                              hands the failures back to Claude.
//   node scripts/check-packages.mjs --staged   pre-commit hook: checks the staged files.
//   node scripts/check-packages.mjs <files…>   checks the given files.
//
// CI runs the full checks; this script keeps the feedback loop to the code that changed.
import { execFileSync, spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const root = path.resolve(import.meta.dirname, "..");
const SOURCE = /\.(?:[cm]?[jt]sx?|json)$/;
const LINTABLE = /\.(?:[cm]?[jt]sx?)$/;

/** @param {string | undefined} mode */
function changedFiles(mode) {
  if (mode === "--hook") {
    const input = JSON.parse(readFileSync(0, "utf8") || "{}");
    const file = input?.tool_input?.file_path;
    return typeof file === "string" ? [path.resolve(root, file)] : [];
  }
  if (mode === "--staged") {
    const output = execFileSync(
      "git",
      ["diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z"],
      { cwd: root, encoding: "utf8" },
    );
    return output
      .split("\0")
      .filter(Boolean)
      .map((file) => path.join(root, file));
  }
  return process.argv.slice(2).map((file) => path.resolve(file));
}

/**
 * The workspace package that owns `file`: one under apps/ or packages/, or the root
 * package for the repository's own scripts and config files.
 * @param {string} file
 */
function ownerOf(file) {
  const [top, name] = path.relative(root, file).split(path.sep);
  if ((top === "apps" || top === "packages") && name) {
    const dir = path.join(root, top, name);
    const manifest = path.join(dir, "package.json");
    if (!existsSync(manifest)) return undefined;
    const { name: packageName, scripts = {} } = JSON.parse(readFileSync(manifest, "utf8"));
    return {
      dir,
      name: packageName,
      lint: Boolean(scripts.lint),
      typecheck: Boolean(scripts.typecheck),
      typegen: Boolean(scripts.typegen),
    };
  }
  const atRoot = path.dirname(file) === root;
  if (atRoot || top === "scripts")
    return { dir: root, name: "repository", lint: true, typecheck: false, typegen: false };
  return undefined;
}

/**
 * @param {string} label
 * @param {string[]} args
 * @param {string} cwd
 * @returns {Promise<{ label: string, code: number | null, output: string }>}
 */
function pnpm(label, args, cwd) {
  return new Promise((resolve) => {
    const child = spawn("pnpm", args, { cwd, stdio: ["ignore", "pipe", "pipe"] });
    let output = "";
    child.stdout.on("data", (chunk) => (output += chunk));
    child.stderr.on("data", (chunk) => (output += chunk));
    child.on("error", (error) => resolve({ label, code: 1, output: String(error) }));
    child.on("close", (code) => resolve({ label, code, output }));
  });
}

const mode = process.argv[2];
const owners = new Map();
for (const file of changedFiles(mode)) {
  if (!SOURCE.test(file) || !existsSync(file)) continue;
  const owner = ownerOf(file);
  if (!owner) continue;
  const entry = owners.get(owner.dir) ?? { ...owner, files: [] };
  entry.files.push(file);
  owners.set(owner.dir, entry);
}

/** Lints the owner's changed files and typechecks the owner, in parallel. */
async function check(owner) {
  // Type-aware lint rules need generated types (Next.js routes and root params). Generate
  // them once, first; the typecheck then calls tsc directly so nothing rewrites them while
  // ESLint reads them.
  if (owner.typegen) {
    const typegen = await pnpm(`${owner.name}: typegen`, ["run", "--silent", "typegen"], owner.dir);
    if (typegen.code !== 0) return [typegen];
  }
  const runs = [];
  const lintFiles = owner.files.filter((file) => LINTABLE.test(file));
  if (owner.lint && lintFiles.length > 0) {
    runs.push(
      pnpm(
        `${owner.name}: eslint`,
        ["exec", "eslint", "--max-warnings", "0", "--no-warn-ignored", ...lintFiles],
        owner.dir,
      ),
    );
  }
  if (owner.typecheck) {
    const args = owner.typegen ? ["exec", "tsc", "--noEmit"] : ["run", "--silent", "typecheck"];
    runs.push(pnpm(`${owner.name}: typecheck`, args, owner.dir));
  }
  return Promise.all(runs);
}

const results = (await Promise.all([...owners.values()].map(check))).flat();
const failures = results.filter((result) => result.code !== 0);
if (failures.length > 0) {
  const report = failures.map((check) => `✖ ${check.label}\n${check.output.trim()}`).join("\n\n");
  process.stderr.write(`${report}\n`);
  process.exit(mode === "--hook" ? 2 : 1);
}
