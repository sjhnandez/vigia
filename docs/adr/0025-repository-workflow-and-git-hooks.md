# 0025. Repository workflow, git hooks and supply-chain checks

- Status: Proposed
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.
- Source: plan sections 6.5, 7.2 and 7.3

## Context

The plan calls for trunk-based development with squash-merged PRs, Conventional Commits enforced by commitlint, release-please, branch protection, gitleaks in the pre-commit hook and in CI, Dependabot, and CodeQL. It doesn't name a git hook runner.

## Decision

- Git hooks with lefthook: one binary from npm and one YAML file, installed by `pnpm install` (skipped in CI). The pre-commit hook runs gitleaks on the staged changes, Prettier on the staged files, then ESLint on the staged files and a typecheck of their packages. The last step is `scripts/check-packages.mjs`, shared with the Claude Code edit hook. The commit-msg hook runs commitlint.
- CI checks the PR title with commitlint, because the squash merge makes it the commit message on `main`. That check is its own workflow, so editing the title re-runs only that check.
- CI scans the full history with gitleaks.
- GitHub Actions are pinned to commit SHAs with version comments, workflows get least-privilege permissions, and untrusted input (such as PR titles) reaches scripts only through environment variables.
- Dependabot runs weekly for npm and for GitHub Actions, with grouped updates and a 3-day cooldown; pnpm itself refuses versions published less than a day ago.
- CodeQL analyzes JavaScript/TypeScript and the workflows with the security-extended queries.
- release-please is deferred to the first release (M8). With the default `GITHUB_TOKEN`, its release PRs don't trigger CI, so it needs a separate token or GitHub App, and there's nothing to release before launch. Conventional Commits from day one mean it can build the changelog from the full history later.

## Consequences

- Fast feedback before a commit; CI remains the gate, since hooks can be skipped.
- Pinned actions need Dependabot to move them, which it does with grouped weekly PRs.

## Alternatives considered

- husky with lint-staged: the most common setup in JavaScript projects, but two tools and a prepare script for what lefthook does alone.
- simple-git-hooks: minimal, with no parallel or staged-file handling.
- pre-commit (the Python framework): brings a second language runtime into a Node repository.
