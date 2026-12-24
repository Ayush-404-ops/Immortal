# ADR 004: Build-Time GitHub Proof Fetching

## Context
Live project telemetry (last push date, languages, CI conclusion) builds trust, whereas calling GitHub from the browser hits unauthenticated rate limits and leaks latency into page load.

## Decision
Run `scripts/fetch-proof.mjs` at build time (using an optional read-only `GITHUB_TOKEN` environment variable) to write `src/data/proof.generated.json`. On network failure or missing token, keep the existing JSON without failing the build.

## Consequences
- Zero client-side GitHub API calls or secrets in browser bundles.
- Proof strips reflect real repository activity without fragile runtime dependencies.
