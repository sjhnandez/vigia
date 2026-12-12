# CLAUDE.md

Vigía is a payments monitoring console with an AI analyst, built on simulated data: a portfolio project by Sebastian Hernandez P. The v1 plan is [docs/plan.md](docs/plan.md) (written 2026-12-11). Don't edit the plan; record changes as ADRs in [docs/adr/](docs/adr/README.md).

## Stack

- Node 24 and pnpm 12, pinned by mise (`mise.toml`, `mise.lock`). If `node` or `pnpm` isn't the pinned version in your shell, prefix commands with `./scripts/with-tools.sh`.
- Next.js 16 (App Router, Turbopack), React 19, Tailwind CSS 4, next-intl 4 (`/en`, `/es`).
- TypeScript 6.0, not 7: typed linting doesn't support 7 yet ([ADR 0026](docs/adr/0026-typescript-6-and-eslint-10.md)). ESLint 10, Prettier.
- Vitest 5 with Testing Library and jsdom; Testcontainers (Postgres 18 with pgvector); Playwright 1.66 with axe; Lighthouse CI; size-limit.
- Coming (ADRs 0009 to 0022): Drizzle, shadcn/ui, Recharts, SWR, nuqs, React Hook Form with Zod, the Anthropic TypeScript SDK (`claude-sonnet-5-5`), Voyage AI, Sentry.

## Commands

| Command                                    | What it does                                                                                                     |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`                                 | Dev server at http://localhost:3100 (ports 3000 to 3002 are taken on the dev machine)                            |
| `pnpm check`                               | Format check, lint, typecheck, unit and integration tests                                                        |
| `pnpm build`                               | Production build of `apps/web`                                                                                   |
| `pnpm test:unit` / `pnpm test:integration` | Vitest; integration tests need Docker                                                                            |
| `pnpm e2e:docker`                          | Playwright in the official image, as in CI (after `pnpm build`). Add `--update-snapshots` to refresh screenshots |
| `pnpm e2e`                                 | Playwright on the host, for debugging; its screenshots won't match                                               |
| `pnpm size` / `pnpm lighthouse`            | JavaScript budget / Lighthouse budgets (after `pnpm build`)                                                      |
| `pnpm --filter @vigia/web <script>`        | One package's script                                                                                             |

## Map

- `apps/web`: the Next.js app. Pages live under `src/app/[locale]`, which is the root layout. Messages are in `messages/{en,es}.json`; Playwright tests are in `e2e/`.
- `packages/config`: shared tsconfig, ESLint and Prettier presets.
- `packages/db`: Postgres (from M1). For now it holds only the test-container smoke test.
- `packages/sim` (M1), `packages/analyst` (M4), `packages/evals` (M5): not created yet.
- `scripts/`: `with-tools.sh` (run with the pinned tools), `check-packages.mjs` (lint and typecheck changed packages).
- `docs/`: plan, ADRs, spec, architecture, testing, evals, threat model, accessibility, runbook, AI log, QA logs.

## Rules

- Every change ships with tests. Tests never call a live API (Anthropic, Voyage AI); they use the fake model or recorded fixtures.
- `packages/analyst/src/loop.ts` is Sebastian's. Review it, point out bugs and suggest changes in review comments, but never write or rewrite it. Write the fake model and the loop's test cases from the spec.
- No new dependency without an ADR (`/adr`). TypeScript stays strict, and an `any` needs an eslint-disable comment that says why.
- Every user-facing string goes through next-intl, in `en.json` and `es.json` together; a test checks that the keys match.
- Every UI change passes axe and the keyboard checks in the end-to-end tests. Use the accessibility-reviewer subagent for non-trivial UI.
- Update the docs and the AI log (`/ai-log`) in the same PR.
- The PR workflow below runs without asking: pushing branches, opening issues and PRs, posting and resolving review comments, and squash-merging. Still ask Sebastian first before installing software, creating external resources (repositories, cloud projects, keys), spending money (live-API evals), or changing a decision he made in the plan or an ADR.
- Raise questions for Sebastian in the conversation, not in PR descriptions or issues.
- API keys live only in gitignored `.env.local` files. Never export `ANTHROPIC_API_KEY` in a shell profile and never run `ant auth login` on this machine: Claude Code would pick either up.
- Imports: in `packages/*`, relative imports carry the `.ts` extension, because that code runs on Node directly. In `apps/web`, imports are extensionless, and anything under `src/` is imported through the `@/` alias (the message catalogs in `messages/` stay relative).

## Workflow for each PR

Automated end to end ([ADR 0027](docs/adr/0027-automated-pr-workflow.md)):

1. An issue with acceptance criteria.
2. Plan mode.
3. Work in a git worktree, on a short-lived branch.
4. Tests pass: `pnpm check`, plus `pnpm build && pnpm e2e:docker` for UI changes.
5. `/code-review --comment`. Fix every finding, reply on each thread with what fixed it, and resolve it.
6. Squash-merge once every required check passes and every thread is resolved, then report the merge in the conversation. The PR title is a Conventional Commit, and CI checks it.

PRs that touch `packages/analyst/src/loop.ts` wait for Sebastian: review them, but don't merge them.

## Hooks and helpers

- After every edit, `.claude/settings.json` runs ESLint on the edited file and a typecheck of its package. Fix what it reports before moving on.
- Subagents: `accessibility-reviewer`, `security-reviewer`, `test-reviewer`. Commands: `/adr`, `/ai-log`, `/eval-smoke`.

## Gotchas

- pnpm 12 keeps its settings in `pnpm-workspace.yaml` and fails on unknown keys. A new dependency with an install script fails the install until it's listed in `allowBuilds`. Versions published less than a day ago aren't installed, so use a range that allows an older one.
- Generate visual baselines only with `pnpm e2e:docker --update-snapshots`, never on the host. It needs a Linux host, since the container reuses this checkout's `node_modules`.
- Unknown URLs get `app/global-not-found.tsx`, prerendered and served with status 404; `[locale]` allows only `en` and `es`. A `notFound()` call in a dynamically rendered page reaches the browser as an empty error shell that JavaScript fills in (Next.js 16.5 behavior).
- The locale comes from the `[locale]` root segment through `next/root-params`; next-intl 4.17 deprecates `setRequestLocale`.
- Route and root-params types are generated into `.next/types` by `next typegen`, which `pnpm typecheck` runs first.
- WebKit focuses links with Alt+Tab, not Tab.
