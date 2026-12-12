# 0005. App shape: one Next.js app and plain TypeScript packages

- Status: Accepted
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.
- Source: plan sections 3 and 5.2

## Context

Vigía has a UI, an API, a simulator, a data layer, an agent and an eval runner. The eval runner needs the simulator and the analyst without the web app, and each piece should be testable on its own.

## Decision

One Next.js App Router app, `apps/web`, in a pnpm workspace. Domain logic lives in framework-free TypeScript packages:

- `packages/sim`: traffic generator, incident catalog, daily schedule.
- `packages/db`: Drizzle schema, migrations, materializer, SQL queries, database roles.
- `packages/analyst`: tools, system prompt, LLM client, fake model, recorder, loop, grounding check.
- `packages/evals`: scenarios, graders, runner, reports.
- `packages/config`: shared TypeScript, ESLint and Prettier presets.

## Consequences

- One deployment target; route handlers and server actions call the packages directly.
- Packages never import Next.js or React. They run on Node directly (type stripping), so their relative imports carry the `.ts` extension and use only erasable TypeScript syntax (`erasableSyntaxOnly`).
- Vercel builds `apps/web` as its root directory, with the rest of the workspace available ([ADR 0008](0008-hosting-vercel-and-neon.md)).
