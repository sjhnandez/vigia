# 0027. Automated PR workflow

- Status: Accepted
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.
- Source: plan section 7.4; supersedes who accepts ADRs in [ADR 0001](0001-record-architecture-decisions.md)

## Context

The plan had Sebastian review every PR and write a 3-to-5-line explain-back in his own words, and ADR 0001 had him accept every ADR. His hands-on work is the analyst's agent loop ([ADR 0009](0009-agent-loop-hand-written-on-the-messages-api.md)). The rest of the workflow is checked by CI, the code review and the AI log, and a person in every PR mostly slows it down.

## Decision

- Claude runs each PR end to end: an issue with acceptance criteria, plan mode, a branch in a worktree, the change with its tests, `/code-review` with its findings posted, a fix for every finding, and a reply on each review thread before resolving it.
- PRs have no explain-back.
- Claude squash-merges once every required check passes and every review thread is resolved, then reports the merge in the conversation.
- PRs that touch `packages/analyst/src/loop.ts` wait for Sebastian. Claude reviews them but doesn't merge them.
- An ADR added in a PR is Accepted when that PR merges. An ADR that changes a decision Sebastian made, in the plan or in an earlier ADR, is raised in the conversation first and stays Proposed until he agrees.
- Questions for Sebastian go in the conversation, not in PR descriptions or issues.
- Claude still asks first before installing software, creating external resources (repositories, cloud projects, keys) or spending money (live-API evals).

## Consequences

- Routine PRs don't wait for a person.
- Mistakes can reach `main` without a person reading them first, so the gates carry more weight: required checks and resolved threads (enforced by the `main` ruleset), the code review, and the AI log.
- The plan's per-PR step 6 (review and explain-back) no longer applies.
