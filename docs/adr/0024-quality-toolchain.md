# 0024. Quality toolchain and the M0 gates

- Status: Accepted for the tools the plan names; Proposed for the M0 choices marked below
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.
- Source: plan sections 6 and 7.2

## Context

Plan section 6.1 names the testing tools, and section 7.2 says CI runs every gate from M0 on, on an empty app. Several details were left to M0.

## Decision

From the plan:

- Static checks: TypeScript strict, ESLint with jsx-a11y, Prettier.
- Unit: Vitest and fast-check. Component: Testing Library, plus Storybook interaction tests with the accessibility addon.
- Integration: Vitest and Testcontainers, with Postgres and pgvector.
- End to end: Playwright (Chromium, Firefox, WebKit and a mobile viewport) with axe. Visual: Playwright screenshots.
- Mutation testing: StrykerJS. Performance: Lighthouse CI and size-limit.
- Tests never call a live API.

M0 choices (Proposed):

1. Component tests run in Vitest with jsdom and Testing Library. Storybook arrives with the first designed components in M2.
2. StrykerJS arrives in M1 with the first core code (the simulator).
3. All Playwright tests run in the official Playwright Docker image, both in CI and locally (`pnpm e2e:docker`), because screenshots only match when they're rendered in the same environment. This adds a second use of Docker to [ADR 0007](0007-toolchain-mise-node-pnpm.md). The image tag is read from the exact `@playwright/test` version.
4. size-limit measures the scripts that the prerendered `/en` page makes a modern browser load. Legacy `noModule` polyfills are excluded, since modern browsers skip them.
5. Lighthouse CI uses the desktop preset on `/en` and asserts: performance at least 90, accessibility 100, best practices at least 90, LCP at most 2.5 s, CLS at most 0.1, and total blocking time at most 200 ms, as the lab stand-in for INP.
6. ESLint: typescript-eslint's strict and stylistic type-checked sets, eslint-config-next's Core Web Vitals rules, jsx-a11y's strict set, and eslint-comments requiring a reason on every disable comment, so that an `any` must explain itself. Lint fails on warnings.

## Consequences

Baseline at M0:

- First-load JavaScript: 153.6 kB gzipped of the 200 KB budget. React DOM is about 72 kB and the Next.js runtime about 87 kB; next-intl's message formatter adds about 10 kB. A webpack build (`next build --webpack`) measured about 16 kB smaller than Turbopack's.
- Lighthouse on `/en`: 100 for performance, accessibility, best practices and SEO.
- That leaves about 46 kB for M2. The overview's charts must load lazily, or the budget needs a new ADR.

Playwright upgrades usually need new visual baselines, so Dependabot opens them as their own PRs.
