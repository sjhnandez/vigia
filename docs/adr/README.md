# Architecture decision records

Why Vigía is built the way it is. The process is in [ADR 0001](0001-record-architecture-decisions.md): one numbered file per decision, written from [template.md](template.md) (the `/adr` command drafts one), and never rewritten once accepted. Since [ADR 0027](0027-automated-pr-workflow.md), an ADR is accepted when the PR that adds it merges, unless it changes one of Sebastian's decisions. A change of mind is a new ADR that supersedes the old one.

ADRs 0002 to 0023 record the decisions in section 3 of the [v1 plan](../plan.md). Those marked "default" were chosen without discussion and can change through a new ADR.

| #                                                                 | Decision                                                                 | Status                     |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------ | -------------------------- |
| [0001](0001-record-architecture-decisions.md)                     | Record architecture decisions                                            | Accepted (amended by 0027) |
| [0002](0002-operator-and-domain.md)                               | Operator: an ops team at a card network watching eight fictional issuers | Accepted                   |
| [0003](0003-demo-flow-seeded-incidents-and-drills.md)             | Demo flow: seeded daily incidents and visitor drills                     | Accepted                   |
| [0004](0004-ai-access-anonymous-with-guards.md)                   | AI access: anonymous, with guards and a hard budget                      | Accepted                   |
| [0005](0005-app-shape-nextjs-in-a-pnpm-workspace.md)              | App shape: one Next.js app and plain TypeScript packages                 | Accepted                   |
| [0006](0006-data-deterministic-simulator-materialized-on-read.md) | Data: a deterministic simulator, materialized into Postgres on read      | Accepted                   |
| [0007](0007-toolchain-mise-node-pnpm.md)                          | Toolchain: mise pins Node and pnpm                                       | Accepted                   |
| [0008](0008-hosting-vercel-and-neon.md)                           | Hosting: Vercel Hobby and Neon Free                                      | Accepted                   |
| [0009](0009-agent-loop-hand-written-on-the-messages-api.md)       | Agent loop: hand-written by Sebastian on the Messages API                | Accepted                   |
| [0010](0010-charts-from-ai-by-reference.md)                       | Charts from the AI by reference                                          | Accepted                   |
| [0011](0011-default-model-sonnet-5-5.md)                          | Default model: Claude Sonnet 5.5, with evals across three models         | Accepted                   |
| [0012](0012-v1-extras-spanish-and-rag.md)                         | v1 extras: Spanish and retrieval over past incidents                     | Accepted                   |
| [0013](0013-public-repository-from-the-first-commit.md)           | Public repository from the first commit                                  | Accepted                   |
| [0014](0014-orm-drizzle-with-raw-sql-for-analytics.md)            | ORM: Drizzle, with raw SQL for analytics                                 | Accepted (default)         |
| [0015](0015-ui-kit-tailwind-and-shadcn.md)                        | UI kit: Tailwind CSS v4 tokens and shadcn/ui                             | Accepted (default)         |
| [0016](0016-charts-recharts-with-visx-fallback.md)                | Charts: Recharts, with visx as the accessibility fallback                | Accepted (default)         |
| [0017](0017-data-fetching-swr-polling-and-nuqs.md)                | Data fetching: SWR polling and filters in the URL                        | Accepted (default)         |
| [0018](0018-forms-react-hook-form-and-zod.md)                     | Forms: React Hook Form and Zod                                           | Accepted (default)         |
| [0019](0019-i18n-next-intl-locale-routes.md)                      | Internationalization: next-intl with locale routes                       | Accepted (default)         |
| [0020](0020-embeddings-voyage-pgvector-hybrid-search.md)          | Embeddings: Voyage AI and pgvector, mixed with full-text search          | Accepted (default)         |
| [0021](0021-limits-and-budget-in-postgres.md)                     | Rate limits and the budget live in Postgres                              | Accepted (default)         |
| [0022](0022-errors-sentry.md)                                     | Error reporting: Sentry                                                  | Accepted (default)         |
| [0023](0023-license-mit.md)                                       | License: MIT                                                             | Accepted (default)         |
| [0024](0024-quality-toolchain.md)                                 | Quality toolchain and the M0 gates                                       | Accepted                   |
| [0025](0025-repository-workflow-and-git-hooks.md)                 | Repository workflow, git hooks and supply-chain checks                   | Accepted                   |
| [0026](0026-typescript-6-and-eslint-10.md)                        | TypeScript 6.0 and ESLint 10                                             | Accepted                   |
| [0027](0027-automated-pr-workflow.md)                             | Automated PR workflow                                                    | Accepted                   |
