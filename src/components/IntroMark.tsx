import { useEffect, useState } from "react";
import { useMotionPreference } from "../context/MotionContext";

const SESSION_KEY = "immortal-intro-seen";

/**
 * Short (< 1.1s) branded stroke-drawn "AP" intro mark.
 * - Never renders in SSR/prerendered HTML so crawlers and LCP stay unblocked.
 * - Plays once per browser session.
 * - Fully skipped when reduced motion is enabled (OS setting or manual toggle).
 */
export default function IntroMark() {
  const { reducedMotion } = useMotionPreference();
  const [phase, setPhase] = useState<"idle" | "drawing" | "exit" | "done">("idle");

  useEffect(() => {
    if (reducedMotion) return;

    let seen = false;
    try {
      seen = window.sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      seen = true;
    }

    if (seen) return;

    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // ignore storage errors
    }

    const startTimer = window.setTimeout(() => setPhase("drawing"), 0);
    const exitTimer = window.setTimeout(() => setPhase("exit"), 620);
    const doneTimer = window.setTimeout(() => setPhase("done"), 1080);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [reducedMotion]);

  if (phase === "idle" || phase === "done" || reducedMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="intro-mark fixed inset-0 z-[100] grid place-items-center bg-ink pointer-events-none"
      data-phase={phase}
    >
      <svg
        viewBox="0 0 180 100"
        className="w-36 sm:w-44 h-auto"
        fill="none"
      >
        {/* Stroke-drawn "A" */}
        <path
          className="intro-mark__path"
          d="M22 86 L54 14 L86 86 M34 62 H74"
          stroke="var(--color-orange)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Stroke-drawn "P" */}
        <path
          className="intro-mark__path intro-mark__path--delay"
          d="M108 86 V14 H136 C158 14, 158 50, 136 50 H108"
          stroke="var(--color-paper)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
