/**
 * Postgres image for integration tests. Keep the major version equal to the Neon
 * project's (Postgres 18) and the pgvector version equal to what Neon provides.
 */
export const POSTGRES_IMAGE = "pgvector/pgvector:0.8.7-pg18";
