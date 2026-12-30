# Motion & Navbar Transition Diagnosis (Phase 1)

Date: 2026-12-31  
Branch: `feat/section-transitions`

---

## 1. End-to-End Trace of Navbar / Jump Clicks

| Entry Point | Handler | Code Path |
| --- | --- | --- |
| Desktop navbar links (`Work`..`Contact`) | `onClick` | Calls `goToSection(item.id, { origin, onNavigate })` (`src/components/Header.tsx`) |
| Mobile drawer links | `onClick` | Closes drawer, waits `120ms`, calls `goToSection(item.id, { origin: menuBtn })` |
| Command palette (`Ctrl/Cmd+K`) | `jump(hash)` | Calls `goToSection(hash)` (`src/components/CommandPalette.tsx`) |
| Hero CTAs (`See work`, `Leave a note`, `Scroll to explore`) | `onClick` | Calls `goToSection(...)` (`src/pages/Home.tsx`) |
| Footer (`Let's talk`, `Back to top`) | `onClick` | Calls `goToSection(...)` (`src/components/Footer.tsx`) |

---

## 2. Root Cause: Why No Navbar Transition Was Visible

### Cause A — Unscoped `@media (prefers-reduced-motion: reduce)` Overrode Explicit `"Motion on"`
- When Windows **Animation effects** is disabled (or OS reduced motion is active), `window.matchMedia("(prefers-reduced-motion: reduce)").matches` evaluates to **`true`**.
- `MotionContext` previously allowed the user to toggle `html[data-motion="full"]` in `localStorage` (`"Motion on"`), **but `src/index.css` had 5 unscoped `@media (prefers-reduced-motion: reduce)` blocks** with:
  ```css
  *, *::before, *::after { animation: none !important; transition-duration: 0.001ms !important; }
  ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; }
  ```
- Because CSS media queries ignore `data-motion="full"`, **every view transition, keyframe, and CSS transition was forced to `0.001ms` / `none`** even when the UI button displayed `"Motion on"`.
- Similarly, `Reveal.tsx` checked `window.matchMedia("(prefers-reduced-motion: reduce)").matches` directly instead of `prefersReducedMotion()`, ignoring `html[data-motion="full"]`.

### Cause B — Portal Wipe Without a Visible Leading-Edge Accent
- Even with motion active, `html[data-vt="portal"]` clipped `#top` → `#contact` across two dark `#14100D` surfaces with `::view-transition-old(root) { animation: none; }` and no accent edge ring, making the circular reveal subtle to the point of looking like an instant jump.

---

## 3. Phase 1 Fix Applied
1. **Scoped all `@media (prefers-reduced-motion: reduce)` rules in `src/index.css` to `html:not([data-motion="full"])`:**
   - Default (no `localStorage` preference): OS `prefers-reduced-motion: reduce` is **100% respected** (`html[data-motion="reduced"]`).
   - Explicit override (`"Motion on"` or `"Turn on effects?"`): `html[data-motion="full"]` is persisted in `localStorage` and **actually enables animations and View Transitions** even when the OS setting is reduced.
2. **Updated `MotionContext.tsx` & `Header.tsx`:**
   - Added `osReducedMotion`, `hasExplicitOverride`, `showOsHint`, `enableMotionOverride()`, and `dismissOsHint()`.
   - When the OS forces reduced motion on first visit (`osReducedMotion && reducedMotion && !savedPref && !hintDismissed`), the header shows:  
     `"Your system asks for reduced motion. Turn on effects? · Dismiss"`
3. **Updated `Reveal.tsx` and `src/lib/motion.ts`:**
   - Both now honor `html[data-motion="full"]` before falling back to `matchMedia("(prefers-reduced-motion: reduce)")`.

---

## 4. Next Steps (Phase 2 & 3)
- **Phase 2:** Upgrade `goToSection` with an unmistakable orange leading-edge portal ring during the `560ms` View Transition wipe, plus a two-panel **curtain fallback** (`500–700ms`) when `document.startViewTransition` is unavailable.
- **Phase 3:** Distinct scroll-driven entrances (`animation-timeline: view()`) for every section (`#top`, `#work`, `#about`, `#stack`, `#play`, `#notes`, `#contact` + footer) and consistent SVG seams between every pair of sections.
