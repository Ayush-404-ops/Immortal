# Motion & Teleport Navigation Baseline (Phase 0)

Date: 2026-12-31  
Branch: `feat/scroll-and-nav-transitions` (created from `main` at `6a1384b`)  
**No application code was modified in Phase 0.**

---

## 1. Baseline Checks

| Check | Result | Notes |
| --- | --- | --- |
| `npm run lint` (`oxlint`) | **PASS** | 0 warnings, 0 errors across 67 files (140 ms). |
| `npm run typecheck` (`tsc -b`) | **PASS** | Clean. |
| `npm test` (`vitest run`) | **PASS** | 2 test files, 26 tests passed (`noteValidation.test.ts` 12, `ticTacToe.test.ts` 14). |
| `npm run build` | **PASS** | Client + SSR + `scripts/prerender.mjs` succeeded. Pre-rendered `/`, `sitemap.xml`, `robots.txt`. |

---

## 2. Baseline Bundle Sizes (`npm run build`)

| Asset | Raw | Gzip |
| --- | ---: | ---: |
| `dist/index.html` | 1.45 kB | 0.76 kB |
| `dist/assets/index-C_Bgsdp9.css` | 81.99 kB | 15.96 kB |
| `dist/assets/rolldown-runtime-Dl_DZoUm.js` | 0.59 kB | 0.35 kB |
| `dist/assets/index-Ck9nVUxA.js` | 145.08 kB | 44.95 kB |
| `dist/assets/vendor-react-Dn-o2W69.js` | 267.86 kB | 85.15 kB |
| `dist/assets/TicTacToe-B6EsjK-E.js` *(lazy)* | 9.71 kB | 3.50 kB |
| `dist/assets/NotesWall-DPlxakhr.js` *(lazy)* | 15.43 kB | 5.65 kB |

- **Critical initial JS:** `413.53 kB` raw / **`130.45 kB` gzipped**
- **Budget for new JS across Phases 1–6:** ~`10 kB` gzipped max (no heavy animation library).

---

## 3. Current Navigation Behavior (`#top` → `Contact` in Navbar)

Tested live on `http://localhost:5173/` (`1440×900`, Ember dark, Motion ON):

| Behavior | Current State | Issue to Solve in Phases 1–2 |
| --- | --- | --- |
| **Shared nav path** | None — Header, mobile drawer, Hero buttons, and `CommandPalette` all use plain `<a href="#...">` or `window.location.hash = ...`. | Unify every jump through a single `goToSection(id, origin?)` helper. |
| **Transition** | No portal/wipe transition; `html[data-motion="full"]` sets `scroll-behavior: smooth`, yet anchor jump lands immediately at `#contact` (`y=80`). | Add View Transitions API circular clip-path wipe (far jumps) + vertical slide-fade (adjacent jumps), with safe mid-transition cancellation and clean fallback. |
| **Focus handling** | Focus **never** moves to `#contact` heading (`focusOnContactHeading: 0`). On keyboard `Enter`, focus stays on `<a href="#contact">`; on mouse click, neither holds focus. | Move focus to target section heading (`tabIndex={-1}`) and announce via polite `aria-live` region. |
| **URL hash & Back** | Hash updates to `#contact`; browser Back returns to `/` and `#top` (`y=0`). | Preserve `pushState` history and Back/Forward behavior inside `goToSection`. |
| **Scroll-spy stability** | ~580–738 ms after jumping to `#contact`, `#notes` lazy-loads above it and shifts `#contact` down by `+215px` (`y=80` → `y=295`), flipping the active pill from `Contact` to `Notes` while the URL stays `#contact`. | Keep scroll-spy accurate after lazy sections settle and give the active nav pill a smooth springy sliding indicator. |
| **Heading arrival** | Only `Reveal` on initial viewport entry; jumping via nav plays no arrival reveal. | Add a short non-CLS heading arrival reveal after `goToSection` completes. |

---

## 4. Baseline Screenshots (`1440×900` & `390×844`, Ember Dark)

- **Desktop 1440×900:** Hero (`step_26_shot_1_desktop_hero.png`), `#work` (`step_26_shot_2_desktop_work.png`), `#about` (`step_26_shot_3_desktop_about.png`), `#stack` (`step_26_shot_4_desktop_stack.png`), `#play` (`step_26_shot_5_desktop_play.png`), `#notes` (`step_26_shot_6_desktop_notes.png`), `#contact` + footer (`step_26_shot_7_desktop_contact.png`)
- **Mobile 390×844:** Hero (`step_30_shot_1_mobile_hero.png`), `#work` (`step_30_shot_2_mobile_work.png`)

---

## 5. Plan for Phases 1–6
- **Phase 1:** Shared motion tokens, `src/lib/motion.ts` capability layer (`supportsScrollTimeline`, `supportsViewTransitions`, `prefersReducedMotion`), unified `goToSection(id, origin?)` used by Header, mobile drawer, Hero buttons, Footer `Back to top`, and `CommandPalette`, plus `--scroll-p` section progress driver.
- **Phase 2:** Signature navbar **teleport** circular clip-path wipe (far jumps) / vertical slide-fade (adjacent jumps), sliding springy active nav pill (`aria-current="location"`), polite `aria-live` section announcer, focus move to heading (`tabIndex={-1}`), mobile drawer animated close → wipe, and Safari clip-path reflow buffer.
- **Phase 3:** Per-section CSS scroll-driven animations (`@supports (animation-timeline: scroll())` with static/Reveal fallback and reduced-motion disables): Hero parallax, `#work` scroll emphasis, `#about` word-by-word scrubbed pull-quote, `#stack` diagonal pop-in, `#play` scale/tilt settle, `#notes` drop-in, Footer `"Let's talk"` growth + circular progress ring on `Back to top`, and `04 Shipped` count-up.
- **Phase 4:** Consistent hand-drawn SVG seam dividers between sections + subtle `"next section"` peek cues using `goToSection`.
- **Phase 5 & 6:** Accessibility audit (keyboard, 200% zoom, 320px, forced-colors, reduced motion), bundle comparison, `docs/adr/007-scroll-and-navigation-transitions.md`, and README update.
