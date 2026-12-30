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
let activeOverlayEl: HTMLElement | null = null;
let activeOverlayTimer = 0;

function clearTransitionOverlay() {
  if (activeOverlayTimer) {
    window.clearTimeout(activeOverlayTimer);
    activeOverlayTimer = 0;
  }
  if (activeOverlayEl) {
    activeOverlayEl.remove();
    activeOverlayEl = null;
  }
}

function spawnPortalRing(originX: number, originY: number, maxRadius: number) {
  clearTransitionOverlay();
  const ring = document.createElement("div");
  ring.setAttribute("aria-hidden", "true");
  ring.className = "vt-portal-ring";
  ring.style.setProperty("--vt-x", `${Math.round(originX)}px`);
  ring.style.setProperty("--vt-y", `${Math.round(originY)}px`);
  ring.style.setProperty("--vt-r", `${Math.ceil(maxRadius)}px`);
  document.body.appendChild(ring);
  activeOverlayEl = ring;
  activeOverlayTimer = window.setTimeout(() => {
    clearTransitionOverlay();
  }, 620);
}

function runCurtainFallback(onCoveredJump: () => void, onDone: () => void) {
  clearTransitionOverlay();
  const curtain = document.createElement("div");
  curtain.setAttribute("aria-hidden", "true");
  curtain.className = "vt-curtain";
  curtain.innerHTML =
    '<div class="vt-curtain__panel vt-curtain__panel--top"></div>' +
    '<div class="vt-curtain__panel vt-curtain__panel--bottom"></div>';
  document.body.appendChild(curtain);
  activeOverlayEl = curtain;

  // Slide in (260ms) -> instant jump while covered -> slide out (320ms) = 580ms total
  requestAnimationFrame(() => {
    curtain.dataset.phase = "in";
  });

  activeOverlayTimer = window.setTimeout(() => {
    onCoveredJump();
    curtain.dataset.phase = "out";
    activeOverlayTimer = window.setTimeout(() => {
      clearTransitionOverlay();
      onDone();
    }, 320);
  }, 260);
}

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
  clearTransitionOverlay();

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

  // Reduced motion: instant jump + short 150ms fade + focus + polite announce
  if (reduced) {
    performJump();
    document.documentElement.dataset.vt = "reduced";
    window.setTimeout(() => {
      delete document.documentElement.dataset.vt;
    }, 150);
    announceAndFocus(sectionId);
    return;
  }

  // Fallback without View Transitions API: two-panel curtain around an instant jump (580ms)
  if (!supportsViewTransitions()) {
    runCurtainFallback(performJump, () => {
      announceAndFocus(sectionId);
    });
    return;
  }

  // View Transitions API: circular clip-path wipe + visible orange leading-edge ring (580ms)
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
    if (distance >= 2) {
      spawnPortalRing(originX, originY, maxRadius);
    }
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
        clearTransitionOverlay();
        // Safari stale clip-path GPU layer mitigation: brief buffer + reflow
        requestAnimationFrame(() => {
          void root.offsetHeight;
          announceAndFocus(sectionId);
        });
      });
  } catch {
    delete root.dataset.vt;
    clearTransitionOverlay();
    performJump();
    announceAndFocus(sectionId);
  }
}
