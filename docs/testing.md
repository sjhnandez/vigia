# Testing

How Vigía is tested, and how to run each layer. The strategy comes from plan section 6.1, and the tools are recorded in [ADR 0024](adr/0024-quality-toolchain.md).

## Rules

- Every change ships with tests.
- Tests never call a live API (Anthropic, Voyage AI). They use the fake model or recorded fixtures.
- Coverage is reported but doesn't gate merges. Mutation score gates the core packages (target 70%, from M1).

## Layers

| Layer       | Tools                                                             | Where                           | Command                                            | In CI                                        |
| ----------- | ----------------------------------------------------------------- | ------------------------------- | -------------------------------------------------- | -------------------------------------------- |
| Static      | TypeScript strict, ESLint (type-aware, jsx-a11y strict), Prettier | everywhere                      | `pnpm format:check`, `pnpm lint`, `pnpm typecheck` | Checks job; pre-commit hook                  |
| Unit        | Vitest, fast-check (from M1)                                      | `src/**/*.test.ts`              | `pnpm test:unit`                                   | Checks job                                   |
| Component   | Testing Library on jsdom; Storybook from M2                       | `src/**/*.test.tsx`             | `pnpm test:unit`                                   | Checks job                                   |
| Integration | Vitest, Testcontainers (`pgvector/pgvector`, Postgres 18)         | `packages/*/test/*.int.test.ts` | `pnpm test:integration` (needs Docker)             | Checks job                                   |
| Loop        | Vitest, scripted fake model, recorded fixtures (from M4)          | `packages/analyst`              | `pnpm test:unit`                                   | Checks job                                   |
| End to end  | Playwright (Chromium, Firefox, WebKit, Pixel 7 viewport), axe     | `apps/web/e2e/`                 | `pnpm e2e:docker`                                  | E2E job                                      |
| Visual      | Playwright screenshots in Chromium, light and dark, EN and ES     | `apps/web/e2e/visual/`          | `pnpm e2e:docker`                                  | E2E job                                      |
| Performance | size-limit (first-load JS at most 200 KB gzipped), Lighthouse CI  | `apps/web`                      | `pnpm size`, `pnpm lighthouse`                     | Checks job                                   |
| Mutation    | StrykerJS (from M1)                                               | sim, grounding, limits, budget  | —                                                  | Weekly and on the `mutation` label           |
| Evals       | Custom runner (from M5)                                           | `packages/evals`                | see [evals.md](evals.md)                           | On the `evals` label and by hand             |
| Manual      | Exploratory charters; NVDA, Narrator, VoiceOver                   | —                               | —                                                  | Logged in [qa/](qa/README.md) each milestone |

End-to-end, screenshot, size and Lighthouse checks run against the production build: run `pnpm build` first.

## End-to-end tests and screenshots

Screenshots only match when they're rendered in the same environment. CI runs every Playwright test inside the official Playwright image, whose tag comes from the exact `@playwright/test` version. Locally:

- `pnpm e2e:docker` runs the same image with the repository mounted at the same path and Node from `mise.toml`. The container reuses this checkout's `node_modules`, so it needs a Linux host with glibc; elsewhere, run `pnpm e2e` and leave screenshots to CI.
- `pnpm e2e:docker --update-snapshots` refreshes the visual baselines. Look at every changed image before committing it.
- `pnpm e2e` runs on the host. It's handy for headed debugging (`pnpm e2e --headed --project=chromium`), but its screenshots won't match the baselines. On the development machine, WebKit needs one system library first: `sudo apt-get install libavif16`.

WebKit, like Safari, puts links in the tab order only with Option+Tab, so keyboard tests press Alt+Tab there.

## What M0 covers

- Message catalogs: Spanish has exactly the English keys, and no message is empty.
- The language switch: links, `lang` and `hreflang`, and `aria-current` on the current language only.
- The Postgres test container runs Postgres 18 and provides pgvector.
- Redirects from `/` by browser language, switching language, the skip link as the first tab stop, and axe with no WCAG 2.2 AA violations in both languages.
- Unknown URLs (an unknown first segment, unknown paths under a locale, unknown API paths) return 404 with the bilingual not-found page in the server's HTML, without JavaScript; the page passes axe; and `/apiary` still gets a locale prefix.
- Screenshots of the home page in both themes and both languages.
- First-load JavaScript and the Lighthouse budgets on `/en`.

A manual mutation check confirmed that the unit tests fail when a Spanish key is removed or the `aria-current` logic is inverted.
