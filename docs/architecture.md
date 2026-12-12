# Architecture

How Vigía fits together. The decisions behind it are in [adr/](adr/README.md); the full design is in sections 5 and 8 of the [v1 plan](plan.md). This page describes what exists and grows with each milestone.

## Status

| Milestone | Adds                                                                   |
| --------- | ---------------------------------------------------------------------- |
| M0 (now)  | The workspace, a localized Next.js skeleton, CI gates, Vercel and Neon |
| M1        | Simulator, schema, materializer, SQL queries, drills                   |
| M2 to M3  | Dashboard, alerts, drill UI                                            |
| M4 to M6  | Analyst, evals, retrieval                                              |

## System view

The target design (plan section 5.1). In M0 only the browser, the Next.js app and its proxy exist.

```mermaid
flowchart LR
  B["Browser: Next.js UI"] -->|"poll every 15 s"| API["Route handlers and server actions"]
  B -->|"SSE"| AN["Analyst loop"]
  API --> MAT["Materializer"]
  MAT --> SIM["Simulator: pure function of seed, time and drills"]
  MAT --> PG[("Neon Postgres: rollups, alerts, notes, pgvector")]
  API --> PG
  AN --> CL["Claude API: Sonnet 5.5"]
  AN --> TO["Read-only tools"]
  TO --> PG
  TO --> VO["Voyage AI: query embeddings"]
  API --> TS["Cloudflare Turnstile"]
```

## Repository layout

```
vigia/
├─ apps/web/            Next.js app: routes, UI, route handlers, Playwright tests
│  ├─ messages/         en.json and es.json (next-intl)
│  ├─ e2e/              Playwright: journeys, axe, keyboard; visual/ holds screenshot tests
│  └─ src/
│     ├─ proxy.ts       locale redirects (Next.js 16 calls middleware "proxy")
│     ├─ i18n/          routing, request config, message tests
│     ├─ app/[locale]/  root layout and pages per locale
│     └─ components/
├─ packages/config/     shared tsconfig, ESLint and Prettier presets
├─ packages/db/         M0: the Postgres test-container smoke test; from M1: schema, migrations, materializer, queries
├─ packages/sim/        from M1: traffic generator, incident catalog, daily schedule
├─ packages/analyst/    from M4: tools, prompt, LLM client, fake model, recorder, loop, grounding
├─ packages/evals/      from M5: scenarios, graders, runner, results
├─ scripts/             repository scripts (tool wrapper, changed-package checks)
├─ docs/                plan, ADRs, this page, testing, evals, threat model, accessibility, runbook, AI log, QA logs
├─ .claude/             Claude Code settings, hooks, subagents, commands
└─ .github/             workflows, templates, Dependabot
```

Packages are plain TypeScript and never import Next.js; they run on Node directly ([ADR 0005](adr/0005-app-shape-nextjs-in-a-pnpm-workspace.md)).

## Web app (M0)

- Every page lives under `app/[locale]`, which is the root layout: there is no `app/layout.tsx`. The layout sets `<html lang>` from the locale.
- `src/proxy.ts` (next-intl) redirects `/` to `/en` or `/es`, from the locale cookie or `Accept-Language`.
- `src/i18n/request.ts` reads the locale from the root segment through `next/root-params` and loads that locale's messages.
- `[locale]` allows only `en` and `es` (`dynamicParams = false`). Any URL that matches no route, such as `/unknown.txt` or `/es/no-existe`, gets `app/global-not-found.tsx` (`experimental.globalNotFound`): a bilingual page, prerendered as static HTML, served with status 404.
- `/en`, `/es` and the not-found page are prerendered as static HTML at build time.
- When a page calls `notFound()` during a dynamic render, Next.js 16.5 sends an empty error shell and the browser renders the not-found content from the page data. Pages that need a localized not-found (from M2) add `[locale]/not-found.tsx` with a test, knowing its content won't be in the server HTML.

## Analyst request (from M4)

```mermaid
sequenceDiagram
  participant U as Browser
  participant R as /api/analyst (SSE)
  participant L as Loop
  participant C as Claude API
  participant T as Read-only tools
  participant DB as Postgres
  U->>R: question and Turnstile token
  R->>R: limits, budget, cache lookup
  R->>L: start run
  loop up to 8 rounds
    L->>C: messages and tools (streamed)
    C-->>L: progress, text, tool calls
    L-->>U: status and text events
    L->>T: validated tool calls, in parallel
    T->>DB: SQL as the analyst role
    T-->>L: rows and result id
    L-->>U: tool_result and chart events
  end
  L->>L: grounding check, finding validation
  L-->>U: finding, grounding, usage, done
```

## Data (from M1)

Tables, roles and the materialize-on-read flow are sketched in plan section 5.4 and [ADR 0006](adr/0006-data-deterministic-simulator-materialized-on-read.md). This section gets the real schema in M1.
