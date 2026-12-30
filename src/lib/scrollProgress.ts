import { SECTION_ORDER, prefersReducedMotion, supportsScrollTimeline } from "./motion";

/**
 * Shared fallback scroll-progress driver.
 * Writes `--scroll-p` (0..1) onto each section when CSS `animation-timeline: view()`
 * is unavailable. Pauses when tab is hidden.
 */
export function startSectionScrollProgress(): () => void {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return () => {};
  }
  if (supportsScrollTimeline() || prefersReducedMotion()) {
    return () => {};
  }

  let raf = 0;

  function update() {
    raf = 0;
    if (document.hidden) return;
    const vh = window.innerHeight;
    for (const id of SECTION_ORDER) {
      const el = document.getElementById(id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      const total = rect.height + vh;
      const raw = total > 0 ? (vh - rect.top) / total : 0;
      const p = Math.min(1, Math.max(0, raw));
      el.style.setProperty("--scroll-p", p.toFixed(3));
    }
  }

  function schedule() {
    if (!raf) raf = requestAnimationFrame(update);
  }

  update();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  document.addEventListener("visibilitychange", schedule);

  return () => {
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    document.removeEventListener("visibilitychange", schedule);
    if (raf) cancelAnimationFrame(raf);
  };
}
