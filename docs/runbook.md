# Runbook

How to set up, deploy and operate Vigía. Sections marked with a milestone are filled in when that milestone ships.

## Accounts and setup (M0)

Sebastian's steps; plan section 10 lists every account.

### Vercel

1. Create a Vercel account (Hobby), signed in with GitHub. Give the Vercel GitHub app access to the `vigia` repository only.
2. Add New → Project → import `sjhnandez/vigia`.
   - Root Directory: `apps/web`. The Next.js preset is detected; keep the default build and install commands (Vercel installs from the workspace root).
   - Environment variable for all environments: `ENABLE_EXPERIMENTAL_COREPACK=1`, so the build uses the pnpm version in `packageManager`.
3. Deploy, then check the build log: pnpm 12.29.0 and Node 24.x (from `engines.node`).
4. Settings → Git: the production branch is `main`. Every PR gets a preview deployment, and Vercel comments the URL on the PR.

### Neon

1. In the Vercel project: Storage → create a Neon Postgres database on the Free plan, in the same region as the Vercel functions (by default Washington, D.C., which is AWS us-east-1). Postgres 18 is the default.
2. Connect it to Production and Preview, and turn on a database branch for each preview deployment. The database environment variables (such as `DATABASE_URL`) appear in the project; nothing uses them until M1.
3. In the Neon SQL editor, run `select default_version from pg_available_extensions where name = 'vector';`. The integration tests pin pgvector 0.8.7 (`packages/db/test/postgres-image.ts`); update the tag if Neon differs.

### Domain (any time before launch)

Settings → Domains → add `vigia.superseb.xyz`, then create the DNS record Vercel shows, with Cloudflare's proxy off (DNS only).

## Environment variables

| Variable                       | Used by            | From                                          |
| ------------------------------ | ------------------ | --------------------------------------------- |
| `ENABLE_EXPERIMENTAL_COREPACK` | Vercel builds      | Vercel project settings                       |
| `DATABASE_URL` and related     | `packages/db` (M1) | Vercel–Neon integration; `.env.local` locally |

Secrets live only in Vercel's environment variables and in gitignored `.env.local` files. Never export `ANTHROPIC_API_KEY` in a shell profile.

## Deploys and rollback

- Production deploys on every merge to `main`; previews deploy on every PR push.
- Rollback: Vercel → Deployments → promote the last good production deployment (Instant Rollback), then fix forward with a PR.

## Key rotation (M4)

## When the AI budget is reached (M4)

## Retention job (M1)
