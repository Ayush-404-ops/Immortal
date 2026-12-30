# ADR 006: Layout Rhythm, Case-Study Previews & Polish Redesign

## Context
The portfolio had a working Ember two-color palette, prerendering (`StaticRouter`), dual reduced-motion control, lazy-loaded `TicTacToe` and `NotesWall`, and 7 selectable palettes. Our Phase 0 audit (`docs/design-audit.md`) identified six concrete UX/art-direction gaps:
1. Repeating header/card pattern across every section.
2. Missing visuals and mobile title truncation (`390px`) in `#work`.
3. Dead space on the right side of Hero, About, and Play.
4. Subpixel orange halo on `"Ayush Patel"` even with Motion OFF.
5. Contact showing only GitHub (other fields unset in `siteConfig`).
6. `"local dev preview"` copy leaking into the Visitor Wall UI, plus no custom 404 route.

## Decision
1. **12/4 grid & varied section rhythm (`src/index.css`, `src/components/SectionHeading.tsx`):**
   - Defined `.layout-grid` (12-column desktop, 4-column mobile) and shared motion tokens (`--ease-out-expo`, `--ease-spring`, `--ease-stroke`, `--dur-fast/base/slow`).
   - Replaced uniform squiggle headers with 6 distinct heading treatments (`underline`, `editorial`, `ruler`, `centered`, `split`, `closing`).
   - Separated `#contact` with a full-bleed Ember orange `.band-accent` band (dark ink contrast `≥ 5.66:1`).
2. **Hero signature composition & halo fix (`CursorRevealHeading.tsx`, `HeroComposition.tsx`):**
   - Inverted the radial mask on `CursorRevealHeading` so the orange layer renders strictly inside the cursor circle (zero halo when idle or motion is off), with word-grouped `whitespace-nowrap` wrapping.
   - Added a pointer-reactive `AP` orbital SVG composition (`aria-hidden="true"`, GPU-only transforms, static fallback when reduced motion is active) on the right side of the hero, plus a crisp scroll cue.
3. **Work index & case studies (`src/data/projects.ts`, `src/components/WorkOptions.tsx`):**
   - Added optional `coverImage` / `coverAlt` fields with an abstract architectural cover fallback using HTML `rounded-full` nodes + `vectorEffect="non-scaling-stroke"` so nodes never stretch.
   - Removed `truncate` on row titles so all 4 project names wrap cleanly on `390px` mobile.
   - Added a desktop fine-pointer hover/focus preview card (`aria-hidden="true"`), while preserving View Transitions API navigation, `#work-<slug>` deep links, Back/Forward, `Escape`, focus move/restore, and Previous/Next navigation.
4. **About, Stack & Play (`Home.tsx`, `StackOptions.tsx`, `TicTacToe.tsx`):**
   - Rebuilt `#about` as an editorial pull-quote + hairline facts column using real `siteConfig` data only.
   - Grouped `#stack` tiles by layer (`01 // LANGUAGES` .. `05 // TOOLS`) beside a sticky `>_ stack.inspect()` terminal card with full arrow-key navigation.
   - Centered `#play` inside an arcade cabinet frame (`ARCADE // TTT-01`) with an SVG `stroke-dashoffset` winning-line draw animation + `WinConfetti`.
5. **Notes, Footer & 404 (`NotesWall.tsx`, `Footer.tsx`, `NotFound.tsx`, `App.tsx`):**
   - Gated `"Local dev preview — notes stay in memory."` behind `import.meta.env.DEV`.
   - Added an inline Thank-You confirmation banner after posting a note.
   - Added a live `IST HH:MM` readout to the `"Let's talk ↗"` footer.
   - Added a custom 404 page (`NotFound.tsx`) wired to `<Route path="*" />`.

## Tradeoffs
- No external animation or 3D libraries were added; all motion uses CSS + native View Transitions API + lightweight cursor subscriptions.
- Pure `#FF5400` text on `#F8EEE8` cream fails 3.0:1, so small light-mode text uses `#B83800` (`5.10:1`) and large display orange uses `#D94600` (`3.81:1`).
- Offline sandbox prevents running Lighthouse CLI or `npm ci`; local verification instructions are provided in `README.md`.

## Consequences
- Stronger editorial hierarchy and clear visual variety across every scroll band.
- Full keyboard operability and dual reduced-motion compliance (`html[data-motion="reduced"]` + `@media (prefers-reduced-motion: reduce)`).
