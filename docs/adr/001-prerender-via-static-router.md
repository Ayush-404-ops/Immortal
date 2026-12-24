# ADR 001: Static Pre-rendering via Vite SSR + StaticRouter

## Context
Client-side-only SPAs serve empty `<div id="root"></div>` shells to crawlers and link unfurlers, and lack route-specific metadata and JSON-LD in raw HTML.

## Decision
Use `vite build` for the client bundle followed by `vite build --ssr src/entry-server.tsx` and `scripts/prerender.mjs` rendering each route via React Router's `StaticRouter` into static HTML files inside `dist/`.

## Consequences
- Zero additional framework migration or Vite 8 compatibility issues.
- Every route (`/`, `/info`, `/notes`, `/notes/:slug`, `/work/:slug`, `/resume`) ships full pre-rendered HTML, route-specific `<title>`, Open Graph tags, JSON-LD, `sitemap.xml`, and `robots.txt`.
- Non-Home routes stay lazy-loaded on the client while rendering synchronously during SSR.
