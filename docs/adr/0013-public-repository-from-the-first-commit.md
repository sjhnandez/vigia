# 0013. Public repository from the first commit

- Status: Accepted
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.
- Source: plan sections 3 and 10

## Context

The way the project is built (issues, PRs, reviews, CI runs and the AI log) is part of the showcase. Public repositories also get free GitHub Actions minutes.

## Decision

The repository `vigia` on GitHub is public from its first commit.

## Consequences

- Everything is reviewable, including mistakes.
- Nothing secret may ever be committed, since history can't be made private again: gitleaks runs in the pre-commit hook and in CI, GitHub push protection is on, and keys live only in gitignored `.env.local` files.
- Commit metadata is public. Commits use the same identity as Sebastian's other public repositories (decided 2026-12-11).
- The system prompt is public by design ([threat model](../threat-model.md), LLM07).
