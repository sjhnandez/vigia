# 0012. v1 extras: Spanish and retrieval over past incidents

- Status: Accepted
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.
- Source: plan sections 3, 5.7 and 6.2

## Context

The audience is Latin American, and a payments operations team writes up incidents and learns from past ones. Retrieval is worth adding only if it has a real job.

## Decision

v1 ships a Spanish UI and Spanish eval questions, and retrieval over past incident notes. The analyst cites similar past incidents, and the Incidents page searches the same corpus.

## Consequences

- Every user-facing string exists in English and Spanish ([ADR 0019](0019-i18n-next-intl-locale-routes.md)), and eval scenarios cover both languages.
- A seeded bilingual corpus of about 24 notes, plus one runbook entry per incident kind, is written in M6, along with an embeddings provider ([ADR 0020](0020-embeddings-voyage-pgvector-hybrid-search.md)) and a retrieval eval.
- Roughly 4 to 6 hours of scope (M6), plus translation work throughout.
