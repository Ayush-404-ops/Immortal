# ADR 007: Section Transitions, Portal Wipe & OS Reduced-Motion Override

## Context
Two issues were diagnosed in `docs/motion/00-diagnosis.md`:
1. **No visible navbar transition:** On systems where `prefers-reduced-motion: reduce` is enabled (such as Windows "Animation effects" off), five unscoped `@media (prefers-reduced-motion: reduce)` blocks in `src/index.css` forced `animation: none !important` and `::view-transition-* { animation: none !important; }` even when the visitor explicitly clicked `"Motion on"` (`html[data-motion="full"]`). `Reveal.tsx` also read `matchMedia` directly instead of `MotionContext`.
2. **Low-contrast wipe & uniform scroll entrances:** Even with motion enabled, a bare `clip-path` wipe across two `#14100D` surfaces lacked a visible leading edge, and consecutive sections needed distinct scroll-driven entrances.

## Decisions
1. **Deliberate OS Reduced-Motion Override (`MotionContext.tsx`, `Header.tsx`, `src/index.css`):**
   - Keep `prefers-reduced-motion: reduce` **100% respected by default** when no `localStorage` choice exists.
   - Scope all `@media (prefers-reduced-motion: reduce)` CSS blocks to `html:not([data-motion="full"])`.
   - Show a non-intrusive first-visit header hint (`"Your system asks for reduced motion. Turn on effects? · Dismiss"`) whenever the OS forces reduced motion.
   - If the visitor explicitly enables effects (`"Turn on effects?"` or `"Motion on"`), persist `"full"` in `localStorage` and allow animations to run for this site.
2. **Unified `goToSection(id, origin?)` (`src/lib/motion.ts`):**
   - Single path for Header links, Mobile Drawer, Hero CTAs, `Next: <section>` cues, Footer, and `CommandPalette`.
   - **View Transitions API (`580ms`):** Far jumps (`distance >= 2`) expand a circular `clip-path` wipe with an Ember orange (`#FF5400`) leading-edge portal ring (`.vt-portal-ring`); adjacent jumps slide-and-fade vertically.
   - **Fallback without API (`580ms`):** Two-panel curtain (`.vt-curtain`, `#FF5400` top + `#1D1713` bottom) sliding in, jumping while covered, then sliding out.
   - **Reduced motion:** Instant jump + `150ms` opacity cue.
   - **Safety:** Cancels any in-flight `skipTransition()` / overlay before starting a new jump; runs a post-transition `requestAnimationFrame` reflow buffer for Safari GPU `clip-path` layers.
3. **Per-Section Scroll-Driven Entrances & Seams (`src/index.css`, `SectionSeam.tsx`, `ScrubbedQuote.tsx`):**
   - Gated inside `@supports (animation-timeline: scroll())` with `1ms` duration (Firefox requirement) and `animation-timeline` declared after `animation`.
   - Distinct entrance per section: `#top` 3-speed parallax, `#work` seam `clip-path` grow + alternating row slide-ins, `#about` word-by-word scrubbed pull-quote + facts settle, `#stack` diagonal tile pop, `#play` scale/tilt + circular iris, `#notes` staggered drop-in, `#contact` circular iris + `"Let's talk"` elastic bounce + `"Back to top"` circular progress ring, plus `<SectionSeam />` SVG waves between every pair of sections.

## Tradeoffs
- Zero new dependencies; critical initial JS is `133.59 kB` gzip (`+3.14 kB` vs baseline `130.45 kB`).
- No scroll-jacking, forced snapping, or wheel interception.
