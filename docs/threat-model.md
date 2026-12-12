# Threat model

What could go wrong with Vigía, and what stops it. Starts from plan section 6.5; expanded in M4 (the analyst) and M7 (hardening). The security reviewer subagent works from this page.

## What needs protecting

- The Anthropic budget (USD 5 a month in production).
- The integrity of the analyst's answers: every number traceable to a query, and no hidden instructions followed.
- Ground truth (`incident_truth`, `drills`), which the analyst must never see.
- Visitors' session data: rules, approved notes, questions.

## LLM risks (OWASP Top 10 for LLM applications, 2025)

| Risk                                   | How Vigía handles it                                                                                                                 |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| LLM01 Prompt injection                 | Tool data and questions are treated as data. Eval scenarios use hostile merchant names and questions. The analyst can only read.     |
| LLM02 Sensitive information disclosure | Synthetic data only; no secrets in prompts.                                                                                          |
| LLM05 Improper output handling         | Markdown is rendered without raw HTML. Charts come from stored results, never from numbers the model typed. CSP with nonces.         |
| LLM06 Excessive agency                 | Read-only tools on a read-only database role with no access to ground truth. The only write, an incident note, needs human approval. |
| LLM07 System prompt leakage            | The prompt is public in the repository by design; nothing in it is secret.                                                           |
| LLM10 Unbounded consumption            | Turnstile, per-IP limits, per-run caps, a monthly budget with replay mode, and a Console spend limit.                                |

## Web and supply chain

- Zod validation on every input; origin checks on server actions; security headers and a nonce-based CSP (M7).
- gitleaks in the pre-commit hook and in CI, plus GitHub push protection. API keys only in gitignored `.env.local` files and the hosting provider's environment variables, separate per environment.
- Dependabot (weekly, with a cooldown) and CodeQL. pnpm refuses versions published less than a day ago and runs install scripts only for allow-listed packages. GitHub Actions are pinned to commit SHAs. CI tools are verified against `mise.lock` checksums.

## Privacy

- No accounts and no tracking cookies. The locale cookie only remembers the chosen language.
- IPs are stored only as salted hashes that rotate daily, used for rate limits.
- Questions are kept 30 days for debugging and to find new eval scenarios; the About page says so.
