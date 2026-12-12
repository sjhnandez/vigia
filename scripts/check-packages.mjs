#!/usr/bin/env node
// Lints changed files and typechecks the workspace packages that contain them.
//
//   node scripts/check-packages.mjs --hook     Claude Code PostToolUse hook: reads the edited
//                                              file from the hook input on stdin. Exit code 2
//                                              hands the failures back to Claude.
//   node scripts/check-packages.mjs --staged   pre-commit hook: checks the staged files.
//   node scripts/check-packages.mjs <files…>   checks the given files.
//
// Each file is checked in the checkout it belongs to, so edits inside a git worktree are
// checked in that worktree. CI runs the full checks; this keeps the loop to what changed.
import { execFileSync, spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const SOURCE = /\.(?:[cm]?[jt]sx?|json)$/;
const LINTABLE = /\.(?:[cm]?[jt]sx?)$/;

/** @type {Map<string, string | undefined>} */
const checkouts = new Map();

/**
 * The root of the git checkout (main or worktree) that contains `file`, which may no
 * longer exist.
 * @param {string} file
 */
function checkoutOf(file) {
  let dir = path.dirname(file);
  while (!existsSync(dir)) dir = path.dirname(dir);
  return rootOf(dir);
}

/**
 * The root of the git checkout that contains the directory `dir`.
 * @param {string} dir
 */
function rootOf(dir) {
  if (!checkouts.has(dir)) {
    let root;
    try {
      root = execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd: dir, encoding: "utf8" });
    } catch {
      root = undefined;
    }
    checkouts.set(dir, root?.trim());
  }
  return checkouts.get(dir);
}

/**
 * @param {string | undefined} mode
 * @returns {{ file: string, deleted: boolean }[]}
 */
function changedFiles(mode) {
  if (mode === "--hook") {
    const input = JSON.parse(readFileSync(0, "utf8") || "{}");
    const file = input?.tool_input?.file_path;
    if (typeof file !== "string") return [];
    const cwd = typeof input.cwd === "string" ? input.cwd : process.cwd();
    return [{ file: path.resolve(cwd, file), deleted: false }];
  }
  if (mode === "--staged") {
    const root = rootOf(process.cwd());
    if (!root) return [];
    // Deletions count too: removing a module can break the code that imports it.
    const output = execFileSync(
      "git",
      ["diff", "--cached", "--name-status", "--no-renames", "--diff-filter=ACMD", "-z"],
      { cwd: root, encoding: "utf8" },
    );
    const fields = output.split("\0").filter(Boolean);
    const files = [];
    for (let i = 0; i + 1 < fields.length; i += 2) {
      files.push({ file: path.join(root, fields[i + 1] ?? ""), deleted: fields[i] === "D" });
    }
    return files;
  }
  return process.argv.slice(2).map((file) => ({ file: path.resolve(file), deleted: false }));
}

/**
 * The workspace package that owns `file`: one under apps/ or packages/, or the root
 * package for the repository's own scripts and config files.
 * @param {string} file
 * @param {string} root
 */
function ownerOf(file, root) {
  const [top, name] = path.relative(root, file).split(path.sep);
  if ((top === "apps" || top === "packages") && name) {
    const dir = path.join(root, top, name);
    const manifest = path.join(dir, "package.json");
    if (!existsSync(manifest)) return undefined;
    const { name: packageName, scripts = {} } = JSON.parse(readFileSync(manifest, "utf8"));
    return {
      root,
      dir,
      name: packageName,
      lint: Boolean(scripts.lint),
      typecheck: Boolean(scripts.typecheck),
      typegen: Boolean(scripts.typegen),
    };
  }
  const atRoot = path.dirname(file) === root;
  if (atRoot || top === "scripts") {
    return { root, dir: root, name: "repository", lint: true, typecheck: false, typegen: false };
  }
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

/** Lints the owner's changed files and typechecks the owner, in parallel. */
async function check(owner) {
  if (!existsSync(path.join(owner.root, "node_modules"))) {
    return [
      {
        label: `${owner.name}: setup`,
        code: 1,
        output: `${owner.root} has no node_modules: run \`pnpm install\` there first.`,
      },
    ];
  }
  // Type-aware lint rules need generated types (Next.js routes and root params). Generate
  // them once, first; the typecheck then calls tsc directly so nothing rewrites them while
  // ESLint reads them.
  if (owner.typegen) {
    const typegen = await pnpm(`${owner.name}: typegen`, ["run", "--silent", "typegen"], owner.dir);
    if (typegen.code !== 0) return [typegen];
  }
  const runs = [];
  if (owner.lint && owner.lintFiles.length > 0) {
    runs.push(
      pnpm(
        `${owner.name}: eslint`,
        ["exec", "eslint", "--max-warnings", "0", "--no-warn-ignored", ...owner.lintFiles],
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

const mode = process.argv[2];
const owners = new Map();
for (const { file, deleted } of changedFiles(mode)) {
  if (!SOURCE.test(file) || (!deleted && !existsSync(file))) continue;
  const root = checkoutOf(file);
  const owner = root ? ownerOf(file, root) : undefined;
  if (!owner) continue;
  const entry = owners.get(owner.dir) ?? { ...owner, lintFiles: [] };
  if (!deleted && LINTABLE.test(file)) entry.lintFiles.push(file);
  owners.set(owner.dir, entry);
}

const results = (await Promise.all([...owners.values()].map(check))).flat();
const failures = results.filter((result) => result.code !== 0);
if (failures.length > 0) {
  const report = failures.map((check) => `✖ ${check.label}\n${check.output.trim()}`).join("\n\n");
  process.stderr.write(`${report}\n`);
  process.exit(mode === "--hook" ? 2 : 1);
}
