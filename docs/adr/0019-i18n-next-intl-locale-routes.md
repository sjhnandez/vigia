# 0019. Internationalization: next-intl with locale routes

- Status: Accepted (default chosen without discussion; open to change through a new ADR)
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.
- Source: plan sections 3 and 7.4

## Decision

next-intl, with locale routes `/en` and `/es`.

Why: ICU messages and support for server components.

## Consequences

- Set up in M0 rather than M2, so the rule that every user-facing string goes through next-intl applies from the first page. A unit test checks that `messages/es.json` has exactly the keys of `messages/en.json`.
- With Next.js 16, next-intl reads the locale from the `[locale]` root segment through `next/root-params` (next-intl 4.17 deprecates `setRequestLocale` and `requestLocale`). A proxy (`src/proxy.ts`, formerly middleware) redirects `/` by cookie or `Accept-Language`.
- `<html lang>` follows the locale, and text in the other language carries its own `lang` attribute.
