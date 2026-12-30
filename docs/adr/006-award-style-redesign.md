# ADR 006: Award-Style Two-Color Redesign & Motion Layer

## Context
The portfolio already had strong engineering foundations (prerendering via `StaticRouter`, dual reduced-motion control, lazy-loaded `TicTacToe` and `NotesWall`, 7 palettes, and clean `oxlint`/Vitest checks). Visually, however, heavy offset-shadow neo-brutalist boxes, a 5-color rainbow hero gradient, and overlapping decorative stickers diluted focus and introduced a light-mode `#work` index contrast bug.

## Decision
1. **Two-color default palette ("Ember"):** Add `ember` to `src/palettes.css` and `src/lib/palette.ts` as the default (inspired by restrained two-color award-winning portfolios). All 7 previous palettes remain functional.
   - Dark: `#14100D` warm near-black, `#F8EEE8` cream text, `#FF5400` fills/display, `#FF7029` small accent text (`6.85:1`).
   - Light: `#F8EEE8` warm cream, `#1A1410` text, `#FF5400` fills (`5.66:1`), `#D94600` large display orange (`3.81:1`), `#B83800` small orange text (`5.10:1`).
   - Verified via `node scripts/check-contrast.mjs` (`25/25 PASS`).
2. **Flat-editorial treatment scoped to `ember`:** Use `1px` crisp borders, flat fills, larger fluid `clamp()` display typography (`clamp(3.2rem, 11.5vw, 8.75rem)`), and generous vertical rhythm while preserving neo-brutalist offset shadows for legacy palettes.
3. **Reusable, zero-dependency motion system:**
   - `IntroMark.tsx`: `< 1.1s` stroke-drawn `"AP"` mark with `clip-path` wipe, session-once, **excluded from SSR/prerendered HTML** (preserving ADR 002), skipped when motion is reduced.
   - `SplitHeading.tsx`: accessible masked word-reveal headings (`aria-label` on heading, `aria-hidden` word spans).
   - `useParallax.ts`: GPU-composited scroll parallax pausing when off-screen or tab-hidden.
   - Hand-drawn `stroke-dashoffset` hero arrow and oversized `"Let's talk ↗"` footer CTA.
4. **View Transitions API for `#work`:** Detached editorial index rows transition into full case-study views (`document.startViewTransition` via `src/lib/viewTransition.ts`) with graceful CSS fallback, AbortError handling, `#work-<slug>` deep links, browser Back/Forward, `Escape`, focus move/restore, and Previous/Next navigation.
5. **Signature interaction (Option A):** Pointer-reactive letter push/tilt + radial Ember reveal on `CursorRevealHeading` (word-grouped with `whitespace-nowrap` so 320px viewports never break mid-word), paired with an accessible `TicTacToeOverlay` modal (`role="dialog"`, focus trap, `Escape`, focus restore) and GPU-composited `WinConfetti`.

## Tradeoffs
- Pure `#FF5400` text on `#F8EEE8` cream measured `2.82:1`, so small light-mode text uses `#B83800` and large light-mode display text uses `#D94600`.
- Fonts could not be downloaded inside the offline build sandbox, so `preconnect` + `display=swap` remain active in `index.html`.
- No animation library was installed; critical JS grew by only `+3.02 kB` gzipped (`124.50 kB` → `127.52 kB`).

## Consequences
- Stronger editorial hierarchy and distinctive motion without sacrificing prerendering, accessibility, or bundle budget.
- Every new animation honors both `html[data-motion="reduced"]` and `@media (prefers-reduced-motion: reduce)`.
