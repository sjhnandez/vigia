# Contributing

Vigía is a portfolio project, so most changes come from Sebastian, with Claude Code helping. The same workflow applies to everyone.

## Setup

1. Install [mise](https://mise.jdx.dev) and Docker.
2. `mise trust && mise install` installs Node 24, pnpm 12 and gitleaks at the versions in `mise.toml`, verified against `mise.lock`.
3. `pnpm install` installs dependencies and the git hooks.
4. Optional, to run Playwright on the host instead of in Docker: `pnpm --filter @vigia/web exec playwright install`, then install the system libraries Playwright reports (on Ubuntu 24.04-based systems, WebKit may need `sudo apt-get install libavif16`).

## Workflow

1. Open an issue with acceptance criteria (the Task template).
2. Branch from `main`. Keep branches short-lived.
3. Commit with [Conventional Commits](https://www.conventionalcommits.org) (`feat:`, `fix:`, `docs:`, `chore:` …). The commit-msg hook checks them.
4. Open a PR. Its title is a Conventional Commit too, because PRs are squash-merged and CI checks the title. Fill in the template, including the explain-back.
5. CI must pass: checks, end-to-end and visual tests, secret scan, CodeQL. Vercel posts a preview deployment.
6. Squash merge.

## Checks

The pre-commit hook scans staged changes for secrets, formats staged files, lints them and typechecks their packages. Run everything with `pnpm check`. For UI changes, also run `pnpm build && pnpm e2e:docker`.

Screenshots only match when rendered in the same container as CI. After an intended visual change, run `pnpm e2e:docker --update-snapshots`, look at every changed image, and commit them with the change. Never regenerate them on the host. `pnpm e2e:docker` needs a Linux host, because the container reuses the checkout's `node_modules`.

See [docs/testing.md](docs/testing.md) for every test layer.

## Rules

- Tests come with every change, and never call a live API.
- A new dependency needs an ADR ([docs/adr/](docs/adr/README.md)).
- User-facing text goes through next-intl, in English and Spanish together.
- Never commit secrets. Keys go in gitignored `.env.local` files.
- Update the docs, and the [AI log](docs/ai-log.md) when an AI mistake mattered, in the same PR.

## Security

Report vulnerabilities privately; see [SECURITY.md](SECURITY.md).
