---
description: Draft a new architecture decision record in docs/adr
argument-hint: <decision title>
---

Draft an ADR for: $ARGUMENTS

1. Read docs/adr/README.md for the format and index, and read the ADRs this decision relates to.
2. Take the next free number and create `docs/adr/NNNN-short-title.md` from docs/adr/template.md, with status Proposed and today's date.
3. Fill in Context (the forces, facts and constraints, with sources), Decision, Consequences (good and bad), Alternatives considered (each with the reason it lost), and Revisit when, if there's a trigger. If the conversation doesn't say what the context or the reason is, ask instead of inventing one.
4. If it replaces an earlier ADR, set that ADR's status to "Superseded by NNNN" and link the two both ways. Change nothing else in an accepted ADR.
5. Add the new ADR to the index in docs/adr/README.md.
6. Set the status to Accepted: it takes effect when the PR that adds it merges ([ADR 0027](../../docs/adr/0027-automated-pr-workflow.md)). If the ADR changes a decision Sebastian made in the plan or an earlier ADR, leave it Proposed, raise it in the conversation, and set it to Accepted only once he agrees.
