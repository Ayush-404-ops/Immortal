# ADR 007: Teleport Navigation & Native Scroll-Driven Transitions

## Context
Baseline testing (`docs/motion/00-baseline.md`) showed that anchor links, the mobile drawer, hero CTAs, and `CommandPalette` each navigated independently, never moved keyboard focus to the target heading, and suffered scroll-spy drift when lazy-loaded sections (`#play`, `#notes`) expanded above `#contact`.

## Decision
1. **Single `goToSection(id, options)` router (`src/lib/motion.ts`):**
   - Used by `Header` (desktop links, brand link, mobile drawer), `CommandPalette`, `Home` hero buttons, `Footer` (`Let's talk`, `Back to top`), and `Shell` `popstate`.
   - **Far jumps (`distance >= 2`):** View Transitions API circular `clip-path` wipe expanding from the clicked element/menu button (`560ms`).
   - **Adjacent jumps (`distance < 2`):** vertical slide-and-fade (`300–360ms`).
   - **Fallback (browsers without `startViewTransition`):** `rAF` `easeOutExpo` scroll capped at `600ms`.
   - **Reduced motion:** instant jump + `150ms` subtle opacity cue, no wipes or slides.
   - **Focus, `aria-live`, & scroll-spy:** moves focus to the target heading (`tabindex="-1"`), announces `"Navigated to <Section>"` in `Shell`'s polite live region, locks scroll-spy for `900ms` so lazy-loaded sections do not flip the active pill, and updates URL history cleanly.
   - **Mid-transition & Safari safety:** cancels any in-flight `activeTransition.skipTransition()` / `fallbackRaf` and runs a post-transition `requestAnimationFrame` reflow buffer.
2. **Sliding springy nav indicator (`Header.tsx`):** measures active link rects into `--pill-x` / `--pill-w` CSS variables (zero per-frame React re-renders).
3. **Native CSS scroll-driven effects (`src/index.css`, `ScrubbedQuote.tsx`, `SectionSeam.tsx`):**
   - Gated behind `@supports (animation-timeline: scroll())` with `1ms` duration (Firefox compatibility) and `animation-timeline` placed after `animation`.
   - Covers Hero 3-speed parallax, `#work` center-focus emphasis, `#about` scrubbed word-by-word pull-quote, `#play` scale/tilt settle, `04 Shipped` one-shot counter, Footer `"Let's talk"` growth + `"Back to top"` circular progress ring, and SVG wave section seams.
   - Every effect degrades statically when unsupported and is disabled under both `html[data-motion="reduced"]` and `@media (prefers-reduced-motion: reduce)`.

## Browser Fallback Matrix
- **Chromium / Edge 115+:** Full View Transitions circular/slide wipes + native CSS `animation-timeline: scroll()/view()`.
- **Safari 26+ / WebKit:** View Transitions + CSS scroll-driven animations; post-transition reflow buffer mitigates stale `clip-path` GPU layers. Older Safari falls back to `600ms` `easeOutExpo` scroll + static/rAF effects.
- **Firefox 159+ / older Firefox:** Non-zero `1ms` duration satisfies Firefox `animation-timeline`; older Firefox falls back cleanly to `600ms` `easeOutExpo` scroll + `Reveal` / `ScrubbedQuote` rAF fallback.

## Tradeoffs
- Zero external animation libraries added; critical initial JS grew by only `+2.54 kB` gzip (`130.45 kB` → `132.99 kB`), well under the `10 kB` gzip budget.
- No scroll-jacking or forced scroll snapping; native scroll bar and wheel speed remain untouched.
