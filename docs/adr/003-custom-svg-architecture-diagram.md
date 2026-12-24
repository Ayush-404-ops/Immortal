# ADR 003: Custom Keyboard-Accessible SVG Architecture Diagram

## Context
Case studies need system architecture diagrams where reviewers can inspect individual nodes without pulling heavy graph-layout libraries into the Home bundle.

## Decision
Implement a lazy-loaded, custom SVG + HTML `<button>` topology component (`src/components/ArchitectureDiagram.tsx`) driven by normalized `(x, y)` coordinates in `src/data/projects.ts`.

## Consequences
- Keeps bundle size lean and stays inside the `#050505` / `#ededed` / `#ff7a29` visual system.
- Supports keyboard arrow navigation (`ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown`), `Tab`, and `Enter`, updating a live inspector region below the diagram.
