# Redesign Audit & Baseline (Phase 0)

Date: 2026-12-30  
Scope: `d:\Ayush_portfolio\immortal_check` — upgrade to Awwwards-level visual & motion craft while keeping WCAG 2.1 AA, prerendering, and high performance.  
**No application code was modified in Phase 0.**

---

## 1. Environment & Baseline Verification

| Check | Result | Notes |
| --- | --- | --- |
| `npm run lint` (`oxlint`) | **PASS** | 0 warnings, 0 errors across 58 files (116 rules, 147 ms). |
| `npm test` (`vitest run`) | **PASS** | 2 test files, 26 tests passed (`noteValidation.test.ts` 12, `ticTacToe.test.ts` 14). |
| `npm run build` | **PASS** | `tsc -b` + Vite client + Vite SSR + `scripts/prerender.mjs` succeeded. Pre-rendered `/`, `sitemap.xml`, `robots.txt`. |
| `git status` / branch | **NOTE** | Workspace is **not a git repository** (`fatal: not a git repository`). Phase 7 branch/commits/PR will require initializing or cloning into a git repo first. |
| Lighthouse | **Not run yet** | Will run against built `dist/` during Phase 6 pass (no global `lighthouse` CLI checked yet). |

---

## 2. Baseline Bundle Sizes (`npm run build`)

| Asset | Raw | Gzip |
| --- | ---: | ---: |
| `dist/index.html` | 1.45 kB | 0.76 kB |
| `dist/assets/index-DNHbkzyI.css` | 71.91 kB | 13.98 kB |
| `dist/assets/rolldown-runtime-Dl_DZoUm.js` | 0.59 kB | 0.35 kB |
| `dist/assets/index-C_UQu8uh.js` | 119.20 kB | 39.00 kB |
| `dist/assets/vendor-react-Dz2iKChd.js` | 267.86 kB | 85.15 kB |
| `dist/assets/TicTacToe-BWChhviH.js` *(lazy)* | 7.84 kB | 2.81 kB |
| `dist/assets/NotesWall-CsPnnSd1.js` *(lazy)* | 12.28 kB | 4.33 kB |

- **Initial critical JS:** `387.65 kB` raw / **`124.50 kB` gzipped**
- **Total JS (incl. lazy chunks):** `407.77 kB` raw / **`131.64 kB` gzipped**
- **CSS:** `71.91 kB` raw / **`13.98 kB` gzipped**
- **SSR entry:** `90.39 kB` raw / `23.36 kB` gzipped

---

## 3. Baseline Screenshots Reviewed

Captured at `1440×900` (desktop) and `390×844` (mobile) in both dark (`data-theme="dark"`) and light (`data-theme="light"`) modes:

- **Desktop 1440px Dark:** Hero, `#work`, `#about`, `#stack`, `#play`, `#notes`, `#contact` / footer
- **Desktop 1440px Light:** Hero, `#work`
- **Mobile 390px:** Hero (light & dark)

### What Already Works Well
- **Clean architectural blueprint grid** (`BgBlueprintGrid`) + `SystemPulseDivider` signal trace between Hero and `#work` give strong engineering identity without clutter.
- **Zero-CLS prerendered HTML** and strict `Reveal` SSR safety (content starts visible without JS).
- **Strong existing architecture:** 7 contrast-checked palettes (`src/palettes.css`), dual reduced-motion control (`MotionContext` + `prefers-reduced-motion`), lazy-loaded `TicTacToe` and `NotesWall`, working command palette (`Ctrl/Cmd+K`), and `skip to content` link.
- **Detached editorial `#work` rows** (`WorkEditorialIndex`) and **Interactive Terminal Stack Inspector** (`StackTerminalTiles`) are clear, scannable, and distinct.
- **Graceful offline degradation** in `#notes` (displays friendly fallback message + Retry button when `/api/notes` is unreachable locally).
- **Zero horizontal overflow** observed on 390px mobile hero.

### What Looks Flat, Template-Like, or Broken (Visual & UX Audit)
1. **Light-mode contrast bug in `#work` (`obsidian` palette):** Row index numbers (`01`, `02`, `03`) use raw accent variables (`--color-butter` = `#f8fafc` on `#ffffff`!), making `02` nearly invisible in light mode and `01`/`03` weak.
2. **Too many boxed neo-brutalist cards & offset shadows:** Every section (`#work`, `#about`, `#stack`, `#play`, `#notes`, `#contact` buttons) uses thick `2px` borders + hard `4–6px` offset shadows (`nb-card`, `nb-btn`). This feels heavy and repetitive compared to editorial award-winning portfolios that use whitespace, typography scale, and crisp single-axis rules.
3. **Hero visual clutter:** The tic-tac-toe doodle overlaps the bottom-right edge of the `"l"` in `"Ayush Patel"` on 1440px desktop. The floating white star and sticky note compete with the headline instead of letting the display type command the viewport.
4. **Multi-color gradient heading & legacy copy:** `CursorRevealHeading` uses a 5-color rainbow gradient (`orange/butter/mint/sky/pink`), conflicting with the restrained two-color goal (`#FF5400` + `#F8EEE8` / `#14100D`). The footer still says `"too much cocoa"` regardless of palette.
5. **External Google Fonts dependency:** `index.html` loads 4 Google Font families (`Bricolage Grotesque`, `Inter`, `IBM Plex Mono`, `Patrick Hand`) from `fonts.googleapis.com` with no preloaded local `.woff2` files.
6. **Missing award-level motion layer:**
   - No short branded intro mark (must respect ADR 002: non-blocking for LCP/crawlers, session-once, skipped on reduced motion).
   - No masked line/word heading reveals.
   - No View Transitions API (`document.startViewTransition`) for `#work` card ↔ detail view, nor previous/next project navigation or focus return.
   - Footer is a quiet single line rather than an expressive elastic `"Let's talk"` closing statement.

---

## 4. Exact Files Planned to Touch (Phases 1–7)

### Phase 1 — Design Tokens: Two-Color "Ember" Default
- `src/palettes.css` (add `ember` dark + light tokens, single accent `#FF5400` + accessible text orange `#C23B00`)
- `src/lib/palette.ts` (add `ember` to `PALETTES`, set `DEFAULT_PALETTE = "ember"`)
- `index.html` (update default `theme-color` and inline palette bootstrap fallback to `ember`)
- `scripts/check-contrast.mjs` *(new small verification script to compute & print WCAG contrast ratios for all Ember pairs)*
- `docs/redesign-audit.md` (append verified contrast table)

### Phase 2 — Typography & Layout Rhythm
- `index.html` & `public/fonts/` (self-host & preload display font `.woff2` or `@fontsource`-free local subsets, remove unnecessary font weights)
- `src/index.css` (fluid `clamp()` display scale, cleaner flat-fill / hairline treatments for default `ember` palette while preserving neo-brutalist styling for legacy palettes)
- `src/pages/Home.tsx` (enlarged hero, cleaner spacing/rhythm, fewer boxes, remove cluttering overlapping doodle)
- `src/components/CursorRevealHeading.tsx` (monochrome + single Ember accent treatment)
- `src/components/Header.tsx` & `src/components/Footer.tsx` (remove hardcoded `"cocoa"` copy; refined editorial header)

### Phase 3 — Reusable Motion System
- `src/components/IntroMark.tsx` *(new: non-blocking `< 1.1s` stroke-drawn `"AP"` mark, session-once, skipped on reduced motion)*
- `src/components/SplitHeading.tsx` *(new: accessible masked word/line slide-up reveal with `aria-label` + `aria-hidden` spans)*
- `src/components/SectionHeading.tsx` (integrate `SplitHeading` + scroll-triggered `stroke-dashoffset` underline)
- `src/components/Footer.tsx` (elastic/bounce reveal with oversized `"Let's talk"` CTA)
- `src/lib/useParallax.ts` *(new lightweight hook, pauses when off-screen or hidden)*
- `src/index.css` (motion tokens, magnetic/springy hover states under 8px, strict `data-motion="reduced"` + `prefers-reduced-motion` disables)

### Phase 4 — Work-to-Project View Transitions
- `src/components/WorkOptions.tsx` (`WorkEditorialIndex` upgraded to use `document.startViewTransition` with `view-transition-name`, graceful CSS fallback, prev/next project controls, `#work-<slug>` deep links, Escape/back handling, and focus move/restore)
- `src/index.css` (view-transition keyframes + reduced-motion disable)

### Phase 5 — Signature Interaction *(awaiting choice before building)*
- `src/components/CursorRevealHeading.tsx` / `src/components/TicTacToeOverlay.tsx` *(Option A: pointer-reactive hero letters + `"Play"` overlay launcher for existing `TicTacToe` with canvas/CSS win celebration)*

### Phase 6 & 7 — Accessibility, Performance, Docs
- Verification & targeted fixes across touched components
- `README.md`
- `docs/adr/006-award-style-redesign.md`

---

## 6. Phase 1 — Ember Two-Color Palette Contrast Table

Verified with `node scripts/check-contrast.mjs` (**25 / 25 PASS**):

| Mode | Role | FG | BG | Ratio | Min | Status |
| --- | --- | --- | --- | ---: | ---: | --- |
| dark | Primary text on ink | `#F8EEE8` | `#14100D` | 16.57:1 | 4.5:1 | PASS |
| dark | Primary text on raised | `#F8EEE8` | `#1D1713` | 15.53:1 | 4.5:1 | PASS |
| dark | Primary text on surface | `#F8EEE8` | `#271F1A` | 14.17:1 | 4.5:1 | PASS |
| dark | Dim text on ink | `#C9B9AE` | `#14100D` | 9.94:1 | 4.5:1 | PASS |
| dark | Dim text on raised | `#C9B9AE` | `#1D1713` | 9.32:1 | 4.5:1 | PASS |
| dark | Dim text on surface | `#C9B9AE` | `#271F1A` | 8.51:1 | 4.5:1 | PASS |
| dark | Signal orange text on ink | `#FF7029` | `#14100D` | 6.85:1 | 4.5:1 | PASS |
| dark | Signal orange text on raised | `#FF7029` | `#1D1713` | 6.42:1 | 4.5:1 | PASS |
| dark | Orange fill (`#FF5400`) with dark ink text | `#14100D` | `#FF5400` | 5.88:1 | 4.5:1 | PASS |
| dark | Large display orange (`#FF5400`) on ink | `#FF5400` | `#14100D` | 5.88:1 | 3.0:1 | PASS |
| dark | Strong border/edge on ink | `#F8EEE8` | `#14100D` | 16.57:1 | 3.0:1 | PASS |
| dark | Subtle UI border on ink | `#75655C` | `#14100D` | 3.40:1 | 3.0:1 | PASS |
| light | Primary text on ink | `#1A1410` | `#F8EEE8` | 15.97:1 | 4.5:1 | PASS |
| light | Primary text on raised | `#1A1410` | `#FFF8F4` | 17.36:1 | 4.5:1 | PASS |
| light | Primary text on surface | `#1A1410` | `#EFE1D8` | 14.27:1 | 4.5:1 | PASS |
| light | Dim text on ink | `#5C4B41` | `#F8EEE8` | 7.24:1 | 4.5:1 | PASS |
| light | Dim text on raised | `#5C4B41` | `#FFF8F4` | 7.87:1 | 4.5:1 | PASS |
| light | Dim text on surface | `#5C4B41` | `#EFE1D8` | 6.47:1 | 4.5:1 | PASS |
| light | Signal orange text on ink | `#B83800` | `#F8EEE8` | 5.10:1 | 4.5:1 | PASS |
| light | Signal orange text on raised | `#B83800` | `#FFF8F4` | 5.55:1 | 4.5:1 | PASS |
| light | Signal orange text on surface | `#B83800` | `#EFE1D8` | 4.56:1 | 4.5:1 | PASS |
| light | Orange fill (`#FF5400`) with dark ink text | `#1A1410` | `#FF5400` | 5.66:1 | 4.5:1 | PASS |
| light | Large display orange text on ink | `#D94600` | `#F8EEE8` | 3.81:1 | 3.0:1 | PASS |
| light | Strong border/edge on ink | `#1A1410` | `#F8EEE8` | 15.97:1 | 3.0:1 | PASS |
| light | Subtle UI border on ink | `#8C786C` | `#F8EEE8` | 3.66:1 | 3.0:1 | PASS |

> **Accessibility adjustment:** Pure `#FF5400` text on `#F8EEE8` cream measured `2.82:1` (fails WCAG 3.0:1 large-text threshold). So `#FF5400` is used for **fills** (`5.66:1` with `#1A1410` text) and **dark-mode display text** (`5.88:1`), `#D94600` for **large light-mode orange text** (`3.81:1`), and `#B83800` for **small light-mode orange text** (`5.10:1`).

---

## 5. Decisions Needed Before Continuing
1. **Confirm Phase 1–4 plan:** Reply `"continue"` to start **Phase 1 (Ember two-color palette + contrast table)**.
2. **Signature Interaction (Phase 5):** Confirm **Option A** (pointer-reactive oversized hero name + Tic-Tac-Toe overlay launcher with win celebration) or **Option B** (lazy-loaded lightweight wireframe 3D hero element).
3. **Git repo (Phase 7):** This folder currently has no `.git` directory. Please confirm if you want me to run `git init` later or leave version control manual.
