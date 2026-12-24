import { useEffect, useRef } from "react";
import { useMotionPreference } from "../context/MotionContext";
import { subscribeCursor } from "../lib/cursorBus";

/**
 * Two-layer heading reveal without per-frame getComputedStyle layout thrash.
 * Subscribes directly to cursor coordinates published by LiquidCursor.
 */
export default function CursorRevealHeading() {
  const maskRef = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useMotionPreference();

  useEffect(() => {
    const el = maskRef.current;
    if (!el) return;

    if (reducedMotion) {
      el.style.setProperty("--local-x", "-9999px");
      el.style.setProperty("--local-y", "-9999px");
      return;
    }

    return subscribeCursor((cx, cy) => {
      const target = maskRef.current;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty("--local-x", `${cx - rect.left}px`);
      target.style.setProperty("--local-y", `${cy - rect.top}px`);
    });
  }, [reducedMotion]);

  return (
    <div className="relative select-none">
      {/* Back layer — warm signal spectrum */}
      <div
        aria-hidden="true"
        className="font-display font-semibold tracking-tight text-5xl sm:text-7xl md:text-8xl leading-[0.95]"
        style={{
          backgroundImage:
            "linear-gradient(100deg, #ff7a29, #ffd23f, #4ea8ff, #ff4ecb)",
          backgroundClip: "text",
          WebkitBackgroundClip: "text",
          color: "transparent",
        }}
      >
        Ayush Patel
      </div>

      {/* Front layer — solid off-white with moving radial reveal */}
      <div
        ref={maskRef}
        aria-hidden="true"
        className="absolute inset-0 font-display font-semibold tracking-tight text-5xl sm:text-7xl md:text-8xl leading-[0.95] text-paper"
        style={{
          ["--local-x" as string]: "-9999px",
          ["--local-y" as string]: "-9999px",
          WebkitMaskImage:
            "radial-gradient(circle 135px at var(--local-x) var(--local-y), transparent 0%, transparent 35%, black 100%)",
          maskImage:
            "radial-gradient(circle 135px at var(--local-x) var(--local-y), transparent 0%, transparent 35%, black 100%)",
        }}
      >
        Ayush Patel
      </div>

      <span className="sr-only">Ayush Patel</span>
    </div>
  );
}
