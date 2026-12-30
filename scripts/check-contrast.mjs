/**
 * WCAG 2.1 contrast checker for the default "Ember" palette (dark & light).
 * Run with: node scripts/check-contrast.mjs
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

const CHECKS = [
  // Ember Dark
  { mode: "dark", role: "Primary text on ink", fg: "#F8EEE8", bg: "#14100D", min: 4.5 },
  { mode: "dark", role: "Primary text on raised", fg: "#F8EEE8", bg: "#1D1713", min: 4.5 },
  { mode: "dark", role: "Primary text on surface", fg: "#F8EEE8", bg: "#271F1A", min: 4.5 },
  { mode: "dark", role: "Dim text on ink", fg: "#C9B9AE", bg: "#14100D", min: 4.5 },
  { mode: "dark", role: "Dim text on raised", fg: "#C9B9AE", bg: "#1D1713", min: 4.5 },
  { mode: "dark", role: "Dim text on surface", fg: "#C9B9AE", bg: "#271F1A", min: 4.5 },
  { mode: "dark", role: "Signal orange text on ink", fg: "#FF7029", bg: "#14100D", min: 4.5 },
  { mode: "dark", role: "Signal orange text on raised", fg: "#FF7029", bg: "#1D1713", min: 4.5 },
  { mode: "dark", role: "Orange fill (#FF5400) with dark ink text", fg: "#14100D", bg: "#FF5400", min: 4.5 },
  { mode: "dark", role: "Large display orange (#FF5400) on ink", fg: "#FF5400", bg: "#14100D", min: 3.0 },
  { mode: "dark", role: "Strong border/edge on ink", fg: "#F8EEE8", bg: "#14100D", min: 3.0 },
  { mode: "dark", role: "Subtle UI border on ink", fg: "#75655C", bg: "#14100D", min: 3.0 },

  // Ember Light
  { mode: "light", role: "Primary text on ink", fg: "#1A1410", bg: "#F8EEE8", min: 4.5 },
  { mode: "light", role: "Primary text on raised", fg: "#1A1410", bg: "#FFF8F4", min: 4.5 },
  { mode: "light", role: "Primary text on surface", fg: "#1A1410", bg: "#EFE1D8", min: 4.5 },
  { mode: "light", role: "Dim text on ink", fg: "#5C4B41", bg: "#F8EEE8", min: 4.5 },
  { mode: "light", role: "Dim text on raised", fg: "#5C4B41", bg: "#FFF8F4", min: 4.5 },
  { mode: "light", role: "Dim text on surface", fg: "#5C4B41", bg: "#EFE1D8", min: 4.5 },
  { mode: "light", role: "Signal orange text on ink", fg: "#B83800", bg: "#F8EEE8", min: 4.5 },
  { mode: "light", role: "Signal orange text on raised", fg: "#B83800", bg: "#FFF8F4", min: 4.5 },
  { mode: "light", role: "Signal orange text on surface", fg: "#B83800", bg: "#EFE1D8", min: 4.5 },
  { mode: "light", role: "Orange fill (#FF5400) with dark ink text", fg: "#1A1410", bg: "#FF5400", min: 4.5 },
  { mode: "light", role: "Large display orange text on ink", fg: "#D94600", bg: "#F8EEE8", min: 3.0 },
  { mode: "light", role: "Strong border/edge on ink", fg: "#1A1410", bg: "#F8EEE8", min: 3.0 },
  { mode: "light", role: "Subtle UI border on ink", fg: "#8C786C", bg: "#F8EEE8", min: 3.0 },
];

let failed = 0;

console.log("| Mode | Role | FG | BG | Ratio | Min | Status |");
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
console.log(`\nAll ${CHECKS.length} Ember contrast pairs PASSED.`);
