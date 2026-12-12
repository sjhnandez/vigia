# 0016. Charts: Recharts, with visx as the accessibility fallback

- Status: Accepted (default chosen without discussion; open to change through a new ADR)
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.
- Source: plan sections 3, 6.3 and 6.4

## Decision

Recharts, with its keyboard accessibility layer and a table view for every chart. Any chart that Recharts can't make accessible is built with visx.

Why: fast to build, with a fallback for accessibility.

## Consequences

- Every chart also needs a one-sentence summary, a table view and keyboard-focusable data points, whichever library draws it.
- Chart code counts against the first-load JavaScript budget of 200 KB gzipped. At M0 the skeleton already uses 154 kB of it ([ADR 0024](0024-quality-toolchain.md)), so charts must load lazily.
