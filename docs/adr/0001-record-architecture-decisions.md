# 0001. Record architecture decisions

- Status: Accepted; who accepts ADRs is superseded by [ADR 0027](0027-automated-pr-workflow.md)
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.

## Context

Most of Vigía's code is written with AI assistance, and the project is a public portfolio piece: reviewers should be able to see why the system looks the way it does, not only what it does. The v1 plan ([plan.md](../plan.md), written 2026-12-11) fixed the main decisions before any code and states that they become ADRs in M0 and that later changes go through new ADRs, not edits to the plan.

## Decision

Architecture decisions are recorded as numbered Markdown files in `docs/adr/`, using [template.md](template.md).

- Statuses: Proposed, Accepted, Superseded by NNNN, Deprecated.
- Sebastian accepts ADRs, normally by approving the PR that adds them.
- An accepted ADR is not rewritten. A change of mind is a new ADR that supersedes the old one, and the old one's status links to it.
- A new dependency needs an ADR, or a mention in an existing one (CLAUDE.md).
- The `/adr` command drafts an ADR from the conversation.

ADRs 0002 to 0023 record the rows of plan section 3. Rows 0014 to 0023 were defaults chosen without discussion, which the plan says can change freely through an ADR; their status says so.

## Consequences

- The reasoning behind the design stays next to the code and is reviewed in the same PRs.
- Each decision costs a short document. That is also a brake on adding dependencies casually.
- The plan stays a dated record of the starting point.
