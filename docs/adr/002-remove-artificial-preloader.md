# ADR 002: Remove the Artificial Percentage Preloader

## Context
The previous portfolio held all page content at `opacity: 0` behind a 1-second fake percentage counter (`Preloader.tsx`).

## Decision
Delete the artificial preloader completely and paint the hero (`CursorRevealHeading`, thesis `<h1>`, and navigation) immediately at `opacity: 1`.

## Consequences
- Eliminates a forced 1,000 ms delay to Largest Contentful Paint (LCP).
- Removes the unstable `onDone` callback effect and its accompanying `oxlint` warning.
