# 0007. Toolchain: mise pins Node and pnpm

- Status: Accepted
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.
- Source: plan sections 3 and 13

## Context

The development machine's system Node is 18, which other projects there still use, and it has no pnpm or corepack. CI and Vercel must run the same versions as local development. The facts at M0, from the [Node.js release schedule](https://github.com/nodejs/Release/blob/main/schedule.json) and the pnpm release notes:

- Node 24 ("Krypton") is an LTS line: maintenance since 2026-10-20, end of life on 2028-04-30. Node 26 has been the active LTS since 2026-10-28.
- pnpm 11 and later need Node 22 or newer. They keep all settings in `pnpm-workspace.yaml`, refuse versions published less than a day ago (`minimumReleaseAge`), and fail when a dependency's install script isn't listed in `allowBuilds`. pnpm 12 also fails on unknown settings.

## Decision

- [mise](https://mise.jdx.dev) pins exact versions in `mise.toml`: Node 24.24.0, pnpm 12.29.0 and gitleaks 8.30.1 at M0. `mise.lock` records each download's checksum for Linux and macOS on x64 and arm64.
- CI installs the same tools with `jdx/mise-action`, which uses the lock file.
- `package.json` mirrors the pins for Vercel: `packageManager` (pnpm) and `engines.node` (`24.x`, in the root and in `apps/web`).
- Docker is used only for tests: Postgres in integration tests. [ADR 0024](0024-quality-toolchain.md) proposes a second use, the Playwright image for screenshot tests.
- The system Node is left alone; mise activates the pinned versions only inside this repository.

## Consequences

- The same versions everywhere, and CI refuses a tool download whose checksum doesn't match.
- Dependabot doesn't update mise. Version bumps are manual and touch `mise.toml`, `mise.lock` (`mise lock`) and `package.json` together.

## Revisit when

After v1: moving to Node 26, once Vercel and the dependencies support it.
