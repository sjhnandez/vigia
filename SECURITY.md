# Security policy

## Reporting a vulnerability

Please don't open a public issue. Report it privately through GitHub: the repository's **Security** tab → **Report a vulnerability**. Include what you found, how to reproduce it, and the impact you expect.

The maintainer will acknowledge the report and keep you updated on the fix.

## Scope

- The application in this repository and its live demo.
- All data in Vigía is synthetic. There is no real payment data and there are no user accounts.
- Abusing the live demo to run up AI costs is out of scope: it is rate-limited and capped by design.

There is no bug bounty.

## What we do

The threat model is in [docs/threat-model.md](docs/threat-model.md). Secret scanning runs before every commit and in CI, dependencies are updated through Dependabot, and CodeQL analyzes every change.
