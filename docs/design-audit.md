# Design Audit & Baseline (Phase 0)

Date: 2026-12-30  
Scope: `d:\Ayush_portfolio\immortal_check` — full art-direction & layout-rhythm redesign keeping accessibility, prerendering, and performance.  
**No application code was modified in Phase 0.**

---

## 1. Baseline Checks

| Check | Result | Notes |
| --- | --- | --- |
| `npm ci` | **Skipped (offline sandbox)** | Skipping destructive reinstall because sandbox has no outbound network; `node_modules` already matches `package-lock.json`. |
| `npm run lint` (`oxlint`) | **PASS** | 0 warnings, 0 errors across 65 files (116 rules, 92 ms). |
| `npm test` (`vitest run`) | **PASS** | 2 test files, 26 tests passed (`noteValidation.test.ts` 12, `ticTacToe.test.ts` 14). |
| `npm run build` | **PASS** | `tsc -b` + Vite client + Vite SSR + `scripts/prerender.mjs` succeeded. Pre-rendered `/`, `sitemap.xml`, `robots.txt`. |
| `git status` / branch | **NOTE** | Workspace is **not a git repository** (`fatal: not a git repository`). Branch `redesign/layout-rhythm`, commits, and PR in Phase 7 will require `git init` or applying to a cloned repo. |
| Lighthouse CLI | **Not installed offline** | Run locally against `npm run preview` (`http://localhost:4173`) in Phase 7. |

---

## 2. Baseline Bundle Sizes (`npm run build`)

| Asset | Raw | Gzip |
| --- | ---: | ---: |
| `dist/index.html` | 1.45 kB | 0.75 kB |
| `dist/assets/index-DUHe-mey.css` | 77.64 kB | 15.12 kB |
| `dist/assets/rolldown-runtime-Dl_DZoUm.js` | 0.59 kB | 0.35 kB |
| `dist/assets/index-DJDGulT7.js` | 131.68 kB | 42.06 kB |
| `dist/assets/vendor-react-Dz2iKChd.js` | 267.86 kB | 85.15 kB |
| `dist/assets/TicTacToe-CA1XpRP3.js` *(lazy)* | 8.64 kB | 3.19 kB |
| `dist/assets/NotesWall-CSwfS-dX.js` *(lazy)* | 14.79 kB | 5.50 kB |

- **Critical initial JS:** `400.13 kB` raw / **`127.56 kB` gzipped**
- **Total JS (incl. lazy chunks):** `423.56 kB` raw / **`136.25 kB` gzipped**
- **CSS:** `77.64 kB` raw / **`15.12 kB` gzipped**
- **SSR entry:** `111.22 kB` raw / `28.20 kB` gzipped

---

## 3. Baseline Screenshots Reviewed

Captured at `1440×900` (dark & light, motion on & off) and `390×844` (dark & light, motion on), plus mobile `#work`:

- **1440×900 Dark (Motion ON):** Hero (`step_4_shot_1`), `#work` (`step_4_shot_2`), `#about` (`step_4_shot_3`), `#stack` (`step_4_shot_4`), `#play` (`step_4_shot_5`), `#notes` (`step_4_shot_6`), `#contact` + footer (`step_4_shot_7`)
- **1440×900 Dark (Motion OFF):** Hero (`step_6_shot_1`)
- **1440×900 Light (Motion ON):** Hero (`step_8_shot_1`), `#work` (`step_8_shot_2`)
- **390×844 Mobile:** Light Hero (`step_8_shot_3`), Dark Hero (`step_18_shot_1`), Dark `#work` (`step_46_shot_1`)

---

## 4. Six Core Diagnosis Points + Additional Findings

1. **Monotone section headers & repeated boxes:** Every single section (`#work`–`#contact`) uses the exact same `SectionHeading` (circular badge + wavy squiggle + bordered `nb-card`). Scroll rhythm feels uniform instead of varied.
2. **Work list has no visuals & truncates titles on mobile:** Desktop `1440px` fits all 4 titles, but **at `390px` mobile, 2 of 4 titles are truncated** (`SmartContainer Risk...` and `MERN Doctor Appoi...`, confirmed in `step_46_shot_1.png`). Rows lack hover/focus preview cards and optional project cover visuals.
3. **Dead areas on right side of Hero, About & Play:**
   - **Hero:** Right third (`x > 1050px`) is empty blueprint grid.
   - **About:** Copy sits in a plain card with two small stacked cards on the right. Needs an editorial pull-quote + structured facts/timeline column.
   - **Play:** `TicTacToe` is left-aligned inside `max-w-xl`, leaving ~40% dead empty space on the right. Needs a centered arcade-cabinet frame with a win-line SVG draw animation.
4. **No unified hero right-side signature composition:** The hero name reacts subtly to cursor hover, and `"Play a game"` opens the modal, but the hero itself lacks a strong right-side decorative composition paired with a crisp scroll cue.
5. **Contact shows only a GitHub button:** `siteConfig.email`, `siteConfig.linkedinUrl`, and `siteConfig.hasResumePdf` are currently `undefined`/`false`. UI must cleanly handle both configured and missing states without inventing fake contact info.
6. **Local dev preview wording in `#notes`:** `vite.config.ts` dev mock currently responds with `"Note sent (local dev preview — saved in memory)."` and includes a seeded note author `"Dev Preview"`. Any dev-specific notice must be gated behind `import.meta.env.DEV`, with friendly production copy (`"Thanks, your note is waiting for review."`).

### Additional Findings Spotted in Screenshots
7. **Subpixel double-edge ghosting on `"Ayush Patel"` hero heading (`step_4_shot_1.png`, `step_6_shot_1.png`, `step_8_shot_1.png`):** Because the front layer splits letters into `inline-block` spans while the back layer renders solid word spans, a slight orange halo leaks along the right edge of `"Ayush Patel"` even when the pointer is away (especially visible with Motion OFF in `step_6_shot_1.png`). Matching exact glyph boxes between both layers (or hiding the back layer when the cursor is inactive) will make the hero razor-sharp.
8. **Duplicate `"Leave a note"` / `"Visitor wall"` subtitle copy in `#notes` (`step_4_shot_6.png`):** Section intro says `"New notes show up after a quick review."` and the sub-header immediately repeats `"Reviewed before going public."`
9. **No custom 404 route:** `App.tsx` currently redirects `*` silently to `/` (`<Navigate to="/" replace />`) instead of rendering a custom 404 page matching the design system.
10. **Stack tiles not grouped by layer or arrow-key navigable:** `StackTerminalTiles` renders a flat 17-tile grid without layer headings or roving `Arrow` key navigation.

---

## 5. Missing Real Data (User to Supply — Never Invented)

- `siteConfig.email` (`src/data/site.ts`) — for copy-to-clipboard email button in `#contact`
- `siteConfig.linkedinUrl` (`src/data/site.ts`) — for LinkedIn link in `#contact`
- `public/resume.pdf` + `siteConfig.hasResumePdf = true` — for résumé download CTA
- Optional real project screenshots under `public/projects/` (for `indievault`, `smartcontainer-risk-engine`, `github-pr-review-bot`, `mern-doctor-appointment`). Until supplied, Phase 3 will render clean abstract cover art derived from each project's accent color and architecture diagram.

---

## 6. Exact Files Planned to Touch (Phases 1–7)

- **Phase 1 (Layout System & Rhythm):** `src/index.css`, `src/palettes.css`, `src/components/SectionHeading.tsx`, `src/pages/Home.tsx`
- **Phase 2 (Hero):** `src/components/CursorRevealHeading.tsx`, `src/components/HeroComposition.tsx` *(new decorative right-side visual)*, `src/pages/Home.tsx`
- **Phase 3 (Work Index & Case Studies):** `src/data/projects.ts` (add optional `coverImage`), `src/components/WorkOptions.tsx` (fix mobile wrapping, floating hover/focus preview card, abstract cover fallback, View Transitions polish)
- **Phase 4 (About, Stack, Play):** `src/pages/Home.tsx` (pull-quote About + facts column, centered arcade cabinet frame for Play), `src/components/StackOptions.tsx` (grouped by layer + arrow-key nav), `src/components/TicTacToe.tsx` (centered layout + SVG winning-line draw animation)
- **Phase 5 (Notes, Contact, Footer, 404):** `src/components/NotesWall.tsx` (drop-in animation, thank-you state, DEV-gated copy), `vite.config.ts` (clean dev mock wording), `src/components/Footer.tsx` (elastic `"Let's talk"` + subtle local time), `src/pages/NotFound.tsx` *(new custom 404)*, `src/App.tsx`
- **Phase 6 (Motion System tokens):** `src/index.css`, `src/lib/motionTokens.ts` *(optional shared easing/duration constants if needed)*
- **Phase 7 (Verification & Docs):** `docs/adr/006-design-redesign.md`, `README.md`
