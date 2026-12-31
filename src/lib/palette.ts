import { useSyncExternalStore } from "react";

export type PaletteId = "ember" | "aqua" | "obsidian" | "emerald" | "cocoa" | "midnight" | "forest" | "mono" | "berry";

export interface PaletteOption {
  id: PaletteId;
  name: string;
  /** Preview swatches: background first, then accents */
  swatches: readonly [string, string, string, string];
}

export const PALETTES: readonly PaletteOption[] = [
  { id: "ember", name: "Ember", swatches: ["#14100d", "#ff5400", "#f8eee8", "#c9b9ae"] },
  { id: "aqua", name: "Powder aqua", swatches: ["#eaf5f6", "#f4fafb", "#0b6579", "#5cc8dc"] },
  { id: "obsidian", name: "Obsidian cyan", swatches: ["#090c12", "#38bdf8", "#f8fafc", "#7dd3fc"] },
  { id: "emerald", name: "Obsidian emerald", swatches: ["#090c12", "#10b981", "#f8fafc", "#6ee7b7"] },
  { id: "cocoa", name: "Cocoa", swatches: ["#2a1e15", "#ff7a29", "#ffd86b", "#7fd6b0"] },
  { id: "midnight", name: "Midnight", swatches: ["#12142b", "#7c8cff", "#ffe66d", "#5eead4"] },
  { id: "forest", name: "Forest", swatches: ["#0f2a22", "#4ade80", "#fde047", "#fb923c"] },
  { id: "mono", name: "Mono lime", swatches: ["#0b0b0b", "#c6ff3d", "#f5f5f5", "#ff7a7a"] },
  { id: "berry", name: "Berry", swatches: ["#2b1030", "#ff6b9a", "#ffd166", "#06d6a0"] },
];

export const DEFAULT_PALETTE: PaletteId = "ember";
export const PALETTE_KEY = "immortal-palette";
const PALETTE_EVENT = "immortal-palette-change";

function isPaletteId(v: unknown): v is PaletteId {
  return PALETTES.some((p) => p.id === v);
}

export function getPalette(): PaletteId {
  try {
    const saved = window.localStorage.getItem(PALETTE_KEY);
    if (isPaletteId(saved)) return saved;
  } catch {
    // storage unavailable
  }
  return DEFAULT_PALETTE;
}

export function applyPalette(id: PaletteId) {
  document.documentElement.dataset.palette = id;
}

export function setPalette(id: PaletteId) {
  try {
    window.localStorage.setItem(PALETTE_KEY, id);
  } catch {
    // ignore storage failures
  }
  applyPalette(id);
  window.dispatchEvent(new Event(PALETTE_EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(PALETTE_EVENT, cb);
  return () => window.removeEventListener(PALETTE_EVENT, cb);
}

export function usePalette(): PaletteId {
  return useSyncExternalStore(subscribe, getPalette, () => DEFAULT_PALETTE);
}

/** Read an "r, g, b" triplet CSS variable (set per palette) */
export function readRgbVar(name: string, fallback: string): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
