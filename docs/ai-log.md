# AI log

Substantive mistakes the AI made while building Vigía: what was wrong, how it was caught, the fix and the lesson (plan section 7.4). The `/ai-log` command adds entries. The log is deliberately specific; it's part of the evidence that AI-written code here is checked.

## 1. Pinned an end-of-life ESLint because of peer ranges (2026-12-11, M0)

- **What was wrong:** three plugins that eslint-config-next depends on declare peer ranges up to ESLint 9, so Claude pinned ESLint 9 without checking its support status. ESLint 9 is end of life.
- **How it was caught:** pnpm flagged `eslint@9.39.5` as deprecated during the first install.
- **Fix:** checked what Next.js itself installs (create-next-app 16.5.1 uses ESLint `^10`), moved to ESLint 10, and confirmed that lint passes with the plugins' full rule sets active. Recorded in [ADR 0026](adr/0026-typescript-6-and-eslint-10.md).
- **Lesson:** a peer range says what a plugin has declared, not what works. Check the dependency's support status and the framework's own defaults too.

## 2. Overstated the first-load JavaScript budget use (2026-12-11, M0)

- **What was wrong:** the first size-limit config counted every script the prerendered `/en` page references, including the `noModule` legacy polyfills that modern browsers never load. It reported 193 kB against the 200 kB budget.
- **How it was caught:** a cross-check with Lighthouse's network records showed 8 scripts and 157 kB transferred, against 9 files counted.
- **Fix:** excluded `noModule` scripts from the measurement, which gave 153.6 kB.
- **Lesson:** check a new measurement against an independent one before trusting a budget built on it.

## 3. Turned on typed message declarations that broke the Spanish catalog (2026-12-11, M0)

- **What was wrong:** next-intl's `createMessagesDeclaration` types the English messages as literal strings. Combined with typed per-locale imports, the Spanish catalog no longer type-checked.
- **How it was caught:** `pnpm typecheck`.
- **Fix:** removed the option; no message takes arguments yet.
- **Lesson:** check what a type-generation feature produces before combining it with your own typing. Revisit when messages get ICU arguments (M2).
