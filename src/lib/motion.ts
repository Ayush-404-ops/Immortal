import { flushSync } from "react-dom";

export const SECTION_ORDER = [
  "top",
  "work",
  "about",
  "stack",
  "play",
  "notes",
  "contact",
] as const;

export type SectionId = (typeof SECTION_ORDER)[number];

export const SECTION_LABELS: Record<SectionId, string> = {
  top: "Top",
  work: "Selected work",
  about: "How I think",
  stack: "Stack",
  play: "Take a break",
  notes: "Visitor wall",
  contact: "Contact",
};

export const SECTION_HEADING_IDS: Record<SectionId, string | null> = {
  top: null,
  work: "heading-work",
  about: "heading-about",
  stack: "heading-stack",
  play: "heading-play",
  notes: "heading-notes",
  contact: "heading-contact",
};

export interface NavOrigin {
  x: number;
  y: number;
}

export interface GoToSectionOptions {
  /** Viewport coordinates where the portal wipe expands from */
  origin?: NavOrigin;
  /** Skip pushing a new history entry (used by popstate/hashchange) */
  replaceHistory?: boolean;
  /** Optional React state callback committed synchronously inside the View Transition */
  onNavigate?: (id: SectionId) => void;
}

export const ANNOUNCE_EVENT = "immortal-section-announce";
export const ACTIVE_SECTION_EVENT = "immortal-section-active";

let activeTransition: ViewTransition | null = null;
let fallbackRaf = 0;

export function supportsScrollTimeline(): boolean {
  if (typeof CSS === "undefined" || typeof CSS.supports !== "function") return false;
  return CSS.supports("animation-timeline", "scroll()");
}

export function supportsViewTransitions(): boolean {
  return (
    typeof document !== "undefined" &&
    typeof document.startViewTransition === "function"
  );
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") return false;
  const attr = document.documentElement.dataset.motion;
  if (attr === "reduced") return true;
  if (attr === "full") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function getOriginFromElement(el: Element | null | undefined): NavOrigin | undefined {
  if (!el) return undefined;
  const r = el.getBoundingClientRect();
  if (r.width === 0 && r.height === 0) return undefined;
  return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
}

function getCurrentSectionId(): SectionId {
  const scrollMid = window.scrollY + window.innerHeight * 0.35;
  let current: SectionId = "top";
  for (const id of SECTION_ORDER) {
    const el = document.getElementById(id);
    if (!el) continue;
    const top = el.getBoundingClientRect().top + window.scrollY;
    if (top <= scrollMid) current = id;
  }
  return current;
}

function getTargetScrollTop(target: HTMLElement): number {
  if (target.id === "top") return 0;
  const headerOffset = 68;
  const rawTop = target.getBoundingClientRect().top + window.scrollY - headerOffset;
  return Math.max(0, rawTop);
}

function announceAndFocus(id: SectionId) {
  const headingId = SECTION_HEADING_IDS[id];
  const heading = headingId ? document.getElementById(headingId) : document.getElementById(id);
  if (heading) {
    heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: true });
    // Trigger arrival reveal without causing CLS
    heading.dataset.arriving = "true";
    window.setTimeout(() => {
      delete heading.dataset.arriving;
    }, 640);
  }

  const label = SECTION_LABELS[id];
  window.dispatchEvent(
    new CustomEvent<string>(ANNOUNCE_EVENT, { detail: `Navigated to ${label}` })
  );
  window.dispatchEvent(
    new CustomEvent<SectionId>(ACTIVE_SECTION_EVENT, { detail: id })
  );
}

function smoothFallbackScroll(targetY: number, onDone: () => void) {
  if (fallbackRaf) cancelAnimationFrame(fallbackRaf);
  const startY = window.scrollY;
  const delta = targetY - startY;
  const duration = Math.min(600, Math.max(260, Math.abs(delta) * 0.32));
  const startTime = performance.now();

  const overlay = document.documentElement;
  overlay.dataset.vt = "fallback";

  function easeOutExpo(t: number): number {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  function step(now: number) {
    const t = Math.min(1, (now - startTime) / duration);
    window.scrollTo({ top: startY + delta * easeOutExpo(t), behavior: "instant" });
    if (t < 1) {
      fallbackRaf = requestAnimationFrame(step);
    } else {
      fallbackRaf = 0;
      delete overlay.dataset.vt;
      onDone();
    }
  }

  fallbackRaf = requestAnimationFrame(step);
}

/**
 * Unified section navigation used by Header, Mobile Drawer, Hero buttons,
 * Footer "Back to top", and Command Palette.
 */
export function goToSection(id: string, options: GoToSectionOptions = {}) {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  const cleanId = id.replace(/^#/, "");
  const isWorkDeepLink = cleanId.startsWith("work-");
  const sectionId: SectionId = isWorkDeepLink
    ? "work"
    : (SECTION_ORDER as readonly string[]).includes(cleanId)
      ? (cleanId as SectionId)
      : "top";

  const targetEl = document.getElementById(sectionId);
  if (!targetEl) {
    window.location.hash = `#${cleanId}`;
    return;
  }

  const fromId = getCurrentSectionId();
  const fromIdx = SECTION_ORDER.indexOf(fromId);
  const toIdx = SECTION_ORDER.indexOf(sectionId);
  const distance = Math.abs(fromIdx - toIdx);
  const reduced = prefersReducedMotion();

  // Cancel any in-flight transition cleanly
  if (activeTransition) {
    try {
      activeTransition.skipTransition();
    } catch {
      // ignore skipped errors
    }
    activeTransition = null;
  }
  if (fallbackRaf) {
    cancelAnimationFrame(fallbackRaf);
    fallbackRaf = 0;
  }

  // Update URL hash deliberately
  const nextHash = `#${cleanId}`;
  if (window.location.hash !== nextHash) {
    if (options.replaceHistory) {
      window.history.replaceState(null, "", nextHash);
    } else {
      window.history.pushState(null, "", nextHash);
    }
  }

  const performJump = () => {
    const top = getTargetScrollTop(targetEl);
    window.scrollTo({ top, behavior: "instant" });
    if (options.onNavigate) {
      flushSync(() => options.onNavigate?.(sectionId));
    }
    if (isWorkDeepLink) {
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    }
  };

  // Reduced motion: instant jump + short subtle fade + focus + polite announce
  if (reduced) {
    performJump();
    document.documentElement.dataset.vt = "reduced";
    window.setTimeout(() => {
      delete document.documentElement.dataset.vt;
    }, 180);
    announceAndFocus(sectionId);
    return;
  }

  // Fallback when View Transitions API is unavailable
  if (!supportsViewTransitions()) {
    smoothFallbackScroll(getTargetScrollTop(targetEl), () => {
      if (options.onNavigate) options.onNavigate(sectionId);
      if (isWorkDeepLink) window.dispatchEvent(new HashChangeEvent("hashchange"));
      announceAndFocus(sectionId);
    });
    return;
  }

  // Configure circular clip-path wipe (far jumps) or vertical slide-fade (adjacent)
  const root = document.documentElement;
  const originX = options.origin?.x ?? window.innerWidth * 0.5;
  const originY = options.origin?.y ?? 32;
  const maxRadius = Math.hypot(
    Math.max(originX, window.innerWidth - originX),
    Math.max(originY, window.innerHeight - originY)
  );

  root.style.setProperty("--vt-x", `${Math.round(originX)}px`);
  root.style.setProperty("--vt-y", `${Math.round(originY)}px`);
  root.style.setProperty("--vt-r", `${Math.ceil(maxRadius)}px`);
  root.style.setProperty("--vt-dir", toIdx >= fromIdx ? "1" : "-1");
  root.dataset.vt = distance >= 2 ? "portal" : "slide";

  try {
    const transition = document.startViewTransition(() => {
      performJump();
    });
    activeTransition = transition;
    transition.ready?.catch(() => {});
    transition.finished
      ?.catch(() => {})
      .finally(() => {
        if (activeTransition === transition) activeTransition = null;
        delete root.dataset.vt;
        // Safari stale clip-path GPU layer mitigation: brief buffer + reflow
        requestAnimationFrame(() => {
          void root.offsetHeight;
          announceAndFocus(sectionId);
        });
      });
  } catch {
    delete root.dataset.vt;
    performJump();
    announceAndFocus(sectionId);
  }
}
