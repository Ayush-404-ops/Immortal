# Immortal Portfolio

> *"I build the systems underneath the interface — the parts that decide, classify, and enforce."*

Personal engineering portfolio for **Ayush Patel** (B.Tech Computer Science, Nirma University). Designed around a dark Swiss-editorial visual system (`#050505` ink, `#ededed` paper, `#ff7a29` signal) where every project is structured as a verifiable system dossier rather than a marketing card.

## Architecture Overview

- **Stack**: React 19, Vite 8, TypeScript, Tailwind CSS 4, React Router 7, `cmdk`, `lucide-react`, `oxlint`.
- **Pre-rendered static routes**: `npm run build` compiles the client bundle, builds an SSR bundle (`src/entry-server.tsx`), and executes `scripts/prerender.mjs` to emit static HTML with route-specific `<title>`, Open Graph/Twitter tags, JSON-LD (`Person`, `ProfilePage`, `SoftwareSourceCode`, `TechArticle`), SVG share images (`/og/*.svg`), `sitemap.xml`, and `robots.txt`.
- **Build-time proof strip**: `npm run fetch-proof` (`scripts/fetch-proof.mjs`) queries GitHub once per `repoSlug` at build time using an optional `GITHUB_TOKEN` and writes `src/data/proof.generated.json` (preserving previous data on failure).
- **Dossier case studies (`/work/:slug`)**: Conditional sections for outcome, proof strip, problem & constraints, lazy-loaded keyboard-accessible SVG architecture topology, `Choice / Over / Because` engineering decisions, incident postmortems, and retrospectives.
- **Navigation**: `Ctrl+K` / `⌘K` command palette (`cmdk`, lazy-loaded), View Transitions API on supported browsers, sticky scroll-spy dossier outline, and a persistent `Motion on/off` header control.

## Key Decisions

Detailed architecture decision records live in [`docs/adr/`](./docs/adr):

- [001 — Static Pre-rendering via StaticRouter](./docs/adr/001-prerender-via-static-router.md)
- [002 — Remove the Artificial Percentage Preloader](./docs/adr/002-remove-artificial-preloader.md)
- [003 — Custom Keyboard-Accessible SVG Architecture Diagram](./docs/adr/003-custom-svg-architecture-diagram.md)
- [004 — Build-Time GitHub Proof Fetching](./docs/adr/004-build-time-github-proof.md)
- [005 — Responsible Cursor and Motion Policy](./docs/adr/005-motion-and-cursor-policy.md)

## Running Locally

```bash
npm install
npm run dev
```

Optional build-time proof refresh:

```bash
# Optionally export GITHUB_TOKEN for higher rate limits (never prefix with VITE_)
npm run fetch-proof
```

Verify types, lint, and full pre-rendered build:

```bash
npm run typecheck
npm run lint
npm run build
npm run preview
```
