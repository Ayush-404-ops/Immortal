/**
 * WCAG 2.1 contrast checker for the "Powder aqua" palette (light & dark).
 * Run with: node scripts/check-aqua-contrast.mjs
 */

function srgbToLinear(channel) {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "").trim();
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(srgbToLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg, bg) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

// Check no pure white / pure black
const AQUA_LIGHT = {
  ink: "#EAF5F6",
  inkRaised: "#F4FAFB",
  inkSurface: "#DCEEF0",
  paper: "#14282D",
  paperDim: "#365056", // adjusted from #3F5A60 for >= 7:1 on #DCEEF0
  edge: "#14282D",
  signal: "#0B6579",
  orange: "#0B6579",
  statusOk: "#0D6A62",
  cocoa: "#F2FBFC",
  cream: "#F2FBFC",
  butter: "#6B5E2A",
  mint: "#16655C",
  sky: "#1E5A7A",
  pink: "#7A455E",
  lilac: "#4E4D7A",
};

const AQUA_DARK = {
  ink: "#0E1F23",
  inkRaised: "#14292F",
  inkSurface: "#1C363E",
  paper: "#E6F4F6",
  paperDim: "#ABCAD1", // adjusted from #A4C4CB for >= 7:1 on #1C363E
  edge: "#E6F4F6",
  signal: "#5CC8DC",
  orange: "#5CC8DC",
  statusOk: "#6DD5B8",
  cocoa: "#0E1F23",
  cream: "#E6F4F6",
  butter: "#E6D9A2",
  mint: "#86D9C6",
  sky: "#95D1E8",
  pink: "#E0B4C8",
  lilac: "#C2C4E8",
};

const CHECKS = [
  // Light mode
  { mode: "light", role: "Body text (paper) on ink", fg: AQUA_LIGHT.paper, bg: AQUA_LIGHT.ink, min: 7.0 },
  { mode: "light", role: "Body text (paper) on ink-raised", fg: AQUA_LIGHT.paper, bg: AQUA_LIGHT.inkRaised, min: 7.0 },
  { mode: "light", role: "Body text (paper) on ink-surface", fg: AQUA_LIGHT.paper, bg: AQUA_LIGHT.inkSurface, min: 7.0 },
  { mode: "light", role: "Muted text (paper-dim) on ink", fg: AQUA_LIGHT.paperDim, bg: AQUA_LIGHT.ink, min: 7.0 },
  { mode: "light", role: "Muted text (paper-dim) on ink-raised", fg: AQUA_LIGHT.paperDim, bg: AQUA_LIGHT.inkRaised, min: 7.0 },
  { mode: "light", role: "Muted text (paper-dim) on ink-surface", fg: AQUA_LIGHT.paperDim, bg: AQUA_LIGHT.inkSurface, min: 7.0 },
  { mode: "light", role: "Accent (signal) text on ink", fg: AQUA_LIGHT.signal, bg: AQUA_LIGHT.ink, min: 4.5 },
  { mode: "light", role: "Accent (signal) text on ink-raised", fg: AQUA_LIGHT.signal, bg: AQUA_LIGHT.inkRaised, min: 4.5 },
  { mode: "light", role: "Accent (signal) text on ink-surface", fg: AQUA_LIGHT.signal, bg: AQUA_LIGHT.inkSurface, min: 4.5 },
  { mode: "light", role: "Text (cocoa) on accent fill (orange)", fg: AQUA_LIGHT.cocoa, bg: AQUA_LIGHT.orange, min: 4.5 },
  { mode: "light", role: "Text (cocoa) on butter pill", fg: AQUA_LIGHT.cocoa, bg: AQUA_LIGHT.butter, min: 4.5 },
  { mode: "light", role: "Text (cocoa) on mint pill", fg: AQUA_LIGHT.cocoa, bg: AQUA_LIGHT.mint, min: 4.5 },
  { mode: "light", role: "Text (cocoa) on sky pill", fg: AQUA_LIGHT.cocoa, bg: AQUA_LIGHT.sky, min: 4.5 },
  { mode: "light", role: "Text (cocoa) on pink pill", fg: AQUA_LIGHT.cocoa, bg: AQUA_LIGHT.pink, min: 4.5 },
  { mode: "light", role: "Text (cocoa) on lilac pill", fg: AQUA_LIGHT.cocoa, bg: AQUA_LIGHT.lilac, min: 4.5 },
  { mode: "light", role: "Status ok text on ink", fg: AQUA_LIGHT.statusOk, bg: AQUA_LIGHT.ink, min: 4.5 },
  { mode: "light", role: "Strong border (edge) on ink", fg: AQUA_LIGHT.edge, bg: AQUA_LIGHT.ink, min: 3.0 },

  // Dark mode
  { mode: "dark", role: "Body text (paper) on ink", fg: AQUA_DARK.paper, bg: AQUA_DARK.ink, min: 7.0 },
  { mode: "dark", role: "Body text (paper) on ink-raised", fg: AQUA_DARK.paper, bg: AQUA_DARK.inkRaised, min: 7.0 },
  { mode: "dark", role: "Body text (paper) on ink-surface", fg: AQUA_DARK.paper, bg: AQUA_DARK.inkSurface, min: 7.0 },
  { mode: "dark", role: "Muted text (paper-dim) on ink", fg: AQUA_DARK.paperDim, bg: AQUA_DARK.ink, min: 7.0 },
  { mode: "dark", role: "Muted text (paper-dim) on ink-raised", fg: AQUA_DARK.paperDim, bg: AQUA_DARK.inkRaised, min: 7.0 },
  { mode: "dark", role: "Muted text (paper-dim) on ink-surface", fg: AQUA_DARK.paperDim, bg: AQUA_DARK.inkSurface, min: 7.0 },
  { mode: "dark", role: "Accent (signal) text on ink", fg: AQUA_DARK.signal, bg: AQUA_DARK.ink, min: 4.5 },
  { mode: "dark", role: "Accent (signal) text on ink-raised", fg: AQUA_DARK.signal, bg: AQUA_DARK.inkRaised, min: 4.5 },
  { mode: "dark", role: "Accent (signal) text on ink-surface", fg: AQUA_DARK.signal, bg: AQUA_DARK.inkSurface, min: 4.5 },
  { mode: "dark", role: "Text (cocoa) on accent fill (orange)", fg: AQUA_DARK.cocoa, bg: AQUA_DARK.orange, min: 4.5 },
  { mode: "dark", role: "Text (cocoa) on butter pill", fg: AQUA_DARK.cocoa, bg: AQUA_DARK.butter, min: 4.5 },
  { mode: "dark", role: "Text (cocoa) on mint pill", fg: AQUA_DARK.cocoa, bg: AQUA_DARK.mint, min: 4.5 },
  { mode: "dark", role: "Text (cocoa) on sky pill", fg: AQUA_DARK.cocoa, bg: AQUA_DARK.sky, min: 4.5 },
  { mode: "dark", role: "Text (cocoa) on pink pill", fg: AQUA_DARK.cocoa, bg: AQUA_DARK.pink, min: 4.5 },
  { mode: "dark", role: "Text (cocoa) on lilac pill", fg: AQUA_DARK.cocoa, bg: AQUA_DARK.lilac, min: 4.5 },
  { mode: "dark", role: "Status ok text on ink", fg: AQUA_DARK.statusOk, bg: AQUA_DARK.ink, min: 4.5 },
  { mode: "dark", role: "Strong border (edge) on ink", fg: AQUA_DARK.edge, bg: AQUA_DARK.ink, min: 3.0 },
];

// Verify no pure white or pure black
for (const [label, map] of [["light", AQUA_LIGHT], ["dark", AQUA_DARK]]) {
  for (const [key, val] of Object.entries(map)) {
    const upper = val.toUpperCase();
    if (upper === "#FFFFFF" || upper === "#000000") {
      console.error(`Pure black/white forbidden: ${label}.${key} = ${val}`);
      process.exit(1);
    }
  }
}

let failed = 0;
console.log("| Mode | Role | FG | BG | Ratio | Target | Status |");
console.log("| --- | --- | --- | --- | ---: | ---: | --- |");

for (const c of CHECKS) {
  const ratio = contrastRatio(c.fg, c.bg);
  const ok = ratio >= c.min;
  if (!ok) failed++;
  console.log(
    `| ${c.mode} | ${c.role} | \`${c.fg}\` | \`${c.bg}\` | ${ratio.toFixed(2)}:1 | ${c.min.toFixed(1)}:1 | ${ok ? "PASS" : "FAIL"} |`
  );
}

if (failed > 0) {
  console.error(`\n${failed} contrast check(s) failed.`);
  process.exit(1);
}
console.log(`\nAll ${CHECKS.length} Powder aqua contrast pairs PASSED.`);
