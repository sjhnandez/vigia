# 0020. Embeddings: Voyage AI and pgvector, mixed with full-text search

- Status: Accepted (default chosen without discussion; open to change through a new ADR)
- Date: 2026-12-11
- Deciders: Sebastian Hernandez P.
- Source: plan sections 3 and 5.7

## Decision

A Voyage AI multilingual embedding model, with vectors in pgvector behind an HNSW index. Keyword search uses a Postgres `tsvector` with the `simple` configuration, which works for both languages. One SQL query merges the two rankings with reciprocal rank fusion.

Why: Anthropic has no embedding model, and mixing keyword and vector search improves recall.

## Consequences

- One more external API and key. Its free allowance and terms are confirmed in M6.
- CI uses stored embeddings and makes no API calls.
- The retrieval eval (20 labeled queries; recall@5 and MRR) shows whether the mix pays off.
