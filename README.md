# Immortal Portfolio

> *"I build the systems underneath the interface — the parts that decide, classify, and enforce."*

One-page personal engineering portfolio for **Ayush Patel** (B.Tech Computer Science, Nirma University), built with React 19, Vite 8, TypeScript, Tailwind CSS 4, and Vercel Serverless Functions.

- **Live URL**: `https://immortal-portfolio.vercel.app`
- **Repository**: `https://github.com/Ayush-404-ops/Immortal`

## What's Inside

1. **Hero (`#top`)** — Oversized pointer-reactive `"Ayush Patel"` heading (with Ember radial reveal), thesis line, availability, `"See work"`, `"Leave a note"`, and `"Play a game"` overlay launcher, plus a hand-drawn stroke arrow.
2. **Selected work (`#work`)** — Detached editorial index rows that transition into full case-study views via the View Transitions API (with CSS fallback), interactive `ArchitectureDiagram`, deep links (`#work-<slug>`), `Escape`/Back support, and Previous/Next navigation.
3. **How I think (`#about`)** — Short summary of engineering focus and priorities.
4. **Stack (`#stack`)** — Interactive `stack.inspect()` terminal panel paired with clickable technology tiles.
5. **Take a break (`#play`)** — Lazy-loaded, keyboard-accessible **Tic-Tac-Toe** (`src/lib/ticTacToe.ts`, `src/components/TicTacToe.tsx`), also launchable from the hero via `TicTacToeOverlay` with a win confetti burst.
6. **Notes (`#notes`)** — Lazy-loaded **sticky-note board** (`src/components/NotesWall.tsx`, `api/notes.ts`) on a dark slate board with 5 high-contrast pastel notes (`yellow`, `pink`, `mint`, `blue`, `lavender`).
7. **Contact (`#contact`)** & **Footer** — GitHub link and oversized `"Let's talk ↗"` closing call to action.

## Design Tokens, Palettes & Motion

- **Default palette (`ember`):** Warm two-color editorial system (`#14100D` / `#F8EEE8` + `#FF5400` orange fills, `#FF7029` dark accent text, `#D94600` large light display text, `#B83800` small light text). Verified via `node scripts/check-contrast.mjs` (`25/25 PASS`). All 7 previous palettes (`obsidian`, `emerald`, `cocoa`, `midnight`, `forest`, `mono`, `berry`) remain available via the `Colors` picker.
- **Motion system & teleport navigation:** Unified `goToSection()` (`src/lib/motion.ts`) powers the header, mobile drawer, hero CTAs, `Next: <section>` cues, footer, and command palette with View Transitions API orange-edge portal wipes (and a two-panel curtain fallback), a sliding active nav pill, heading focus + `aria-live` announcements, per-section `@supports (animation-timeline: scroll())` entrances, and SVG section seams. OS `prefers-reduced-motion` is respected by default with a first-visit `"Turn on effects?"` hint and explicit `"Motion on/off"` override. See [`docs/adr/006-award-style-redesign.md`](./docs/adr/006-award-style-redesign.md) and [`docs/adr/007-section-transitions.md`](./docs/adr/007-section-transitions.md).

## Tic-Tac-Toe

- Modes: **vs computer** (`Easy` random legal move, `Unbeatable` depth-scored minimax) and **2 players** (same device).
- Choose `X` or `O`, who moves first, and `Restart`.
- Scoreboard (`Wins`, `Losses`, `Draws`) persists in `localStorage` inside `try/catch`.
- Keyboard navigation: arrow keys move focus across cells (roving `tabIndex`); status updates via `aria-live="polite"`.

## Sticky-Note Board & Backend

- **Board & contrast**: Responsive CSS grid (`2` cols at `360px`, `3` tablet, `4` desktop), `Patrick Hand` handwriting font (`display=swap`), deterministic `-3°..+3°` rotation from note `id`, and hover/focus straightening (disabled under `prefers-reduced-motion` / `Motion off`). Every pastel passes WCAG AAA contrast with `#121212` ink:
  - `yellow` `#fef08a` (`16.10:1`) · `pink` `#fbcfe8` (`13.55:1`) · `mint` `#bbf7d0` (`15.46:1`) · `blue` `#bfdbfe` (`13.18:1`) · `lavender` `#ddd6fe` (`13.49:1`)
- **Composer**: Lives in the first grid cell with a live `1–280` counter, optional name (`<=40`), labeled 5-color radio swatches, hidden honeypot (`website`), and `3s` minimum fill time.
- **Security**: `api/notes.ts` validates all fields server-side (`src/lib/noteValidation.ts`), enforces strict color enum checking, strips control characters, rejects links and blocklisted words (`src/lib/noteBlocklist.ts`), caps request body at `4096B`, limits each salted IP hash to `3` notes/hour, locks CORS to `ALLOWED_ORIGIN`, and never stores raw IPs or logs note text. All notes render as plain text (never `dangerouslySetInnerHTML`).

### Database Setup (Supabase Postgres)

1. Create a Supabase project and run [`supabase/schema.sql`](./supabase/schema.sql) in the SQL Editor.
2. Row Level Security (RLS) is enabled with public read access for `status = 'approved'` only; writes happen strictly server-side using `SUPABASE_SERVICE_ROLE_KEY`.

### Environment Variables

See [`.env.example`](./.env.example). Set these in **Vercel → Project Settings → Environment Variables** (never prefix secrets with `VITE_`):

- `SUPABASE_URL` — Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY` — Server-side service role key
- `IP_HASH_SALT` — Random secret salt used to hash client IPs for rate limiting
- `ALLOWED_ORIGIN` — Your production origin (e.g. `https://immortal-portfolio.vercel.app`)
- `ADMIN_TOKEN` — Local token required to run `scripts/moderate.mjs`
- `GITHUB_TOKEN` *(optional)* — Read-only token for `npm run fetch-proof`

### Moderation CLI (No Public Admin Page)

Run locally with your environment variables loaded:

```bash
node scripts/moderate.mjs list
node scripts/moderate.mjs approve <uuid>
node scripts/moderate.mjs reject <uuid>
node scripts/moderate.mjs delete <uuid>
```

## Development & Verification

```bash
npm install
npm run dev         # Start local Vite dev server
npm test            # Run Vitest suite (Tic-Tac-Toe & note validation)
npm run typecheck   # tsc -b
npm run lint        # oxlint
npm run build       # Client + SSR + pre-rendered HTML, sitemap.xml, robots.txt
npm run preview     # Serve production dist/ locally
node scripts/check-contrast.mjs  # Verify Ember palette WCAG AA contrast ratios
```

## Post-Deploy Manual Checklist

1. Submit a real note from the live site and confirm it shows **Waiting for approval** only for you.
2. Run `node scripts/moderate.mjs list` and confirm the note is `pending`, not yet on the public board.
3. Run `node scripts/moderate.mjs approve <uuid>`, reload the live site, and verify it appears publicly with the right color and plain-text escaping (including `<script>alert(1)</script>`).
4. Submit 4 rapid notes from the same IP and confirm the 4th returns HTTP `429`.
5. Run Lighthouse (mobile) and Google's Rich Results Test on the deployed URL.
