# Vigía

A payments monitoring console with an AI analyst, built on simulated data. The operations team of a fictional card network watches authorization approval rates for eight fictional Latin American issuer banks. When approvals drop, an analyst built on Claude investigates through read-only queries, charts what it found, and cites evidence you can check against the simulator's ground truth.

[![CI](https://github.com/sjhnandez/vigia/actions/workflows/ci.yml/badge.svg)](https://github.com/sjhnandez/vigia/actions/workflows/ci.yml)

> **Status:** under construction. M0 (foundations) is in progress; the [v1 plan](docs/plan.md) has the roadmap. This README is completed at launch (M8).

## Quick start

You need [mise](https://mise.jdx.dev) and Docker.

```sh
mise trust && mise install   # Node and pnpm at the pinned versions
pnpm install                 # also installs the git hooks
pnpm dev                     # http://localhost:3100
```

No API key is needed: without one, the analyst will run in replay mode.

## Scripts

| Command                        | What it does                                                                |
| ------------------------------ | --------------------------------------------------------------------------- |
| `pnpm dev`                     | Development server                                                          |
| `pnpm check`                   | Format check, lint, typecheck, unit and integration tests                   |
| `pnpm build`                   | Production build                                                            |
| `pnpm e2e:docker`              | End-to-end, accessibility and screenshot tests, in the same container as CI |
| `pnpm size`, `pnpm lighthouse` | Performance budgets                                                         |

## Documentation

- [docs/](docs/README.md): spec, architecture, ADRs, testing, evals, threat model, accessibility, runbook.
- [CONTRIBUTING.md](CONTRIBUTING.md): setup, workflow and checks.
- [AI log](docs/ai-log.md): Vigía is built with Claude Code, except the analyst's agent loop, which Sebastian writes by hand. The log records the AI's mistakes and how they were caught.

## License

[MIT](LICENSE)
