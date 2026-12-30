import { flushSync } from "react-dom";

/**
 * Runs a state update inside the View Transitions API when available and motion is allowed.
 * Falls back synchronously to a plain update so browsers without support (and reduced motion)
 * still switch views instantly or with simple CSS fallback animations.
 */
export function runViewTransition(update: () => void, reducedMotion: boolean) {
  if (typeof document === "undefined" || reducedMotion) {
    update();
    return;
  }

  if (typeof document.startViewTransition !== "function") {
    update();
    return;
  }

  try {
    const transition = docStartViewTransition(() => {
      flushSync(update);
    });
    transition?.ready?.catch(() => {});
    transition?.finished?.catch(() => {});
  } catch {
    update();
  }
}

function docStartViewTransition(cb: () => void) {
  return document.startViewTransition(cb);
}
