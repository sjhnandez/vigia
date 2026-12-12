# 0026. TypeScript 6.0 and ESLint 10

- Status: Proposed
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.

## Context

From the npm registry on 2026-12-11:

- `typescript@latest` is 7.0.2, the native compiler. typescript-eslint 8.75 and eslint-config-next 16.5.1 both require TypeScript at least 4.8.4 and below 6.1. create-next-app 16.5.1 still installs TypeScript `^5`.
- `eslint@latest` is 10.17. ESLint 9 is end of life: npm marks 9.39.5 "no longer supported". create-next-app 16.5.1 installs ESLint `^10`.
- Three plugins that eslint-config-next depends on still declare peer ranges that stop at ESLint 9: eslint-plugin-react 7.37.5, eslint-plugin-import 2.32.0 and eslint-plugin-jsx-a11y 6.10.2.

## Decision

- TypeScript `~6.0.3`: the newest version that typed linting supports. Its deprecations prepare code for 7.
- ESLint `^10.16`: the supported line, and the one Next.js installs. We accept pnpm's three peer-range warnings. At M0, lint runs clean on ESLint 10 with those plugins' full rule sets active.
- Dependabot ignores TypeScript major versions.

## Consequences

- Type checking stays on the slower JavaScript-based compiler for now.
- If one of the three plugins breaks on ESLint 10, the fix is to pin it and report upstream, or to fall back to ESLint 9 temporarily.

## Revisit when

typescript-eslint and eslint-config-next support TypeScript 7. Then move for faster type checks.
