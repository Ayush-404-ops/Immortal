import { useEffect, useRef } from "react";
import { useMotionPreference } from "../context/MotionContext";
import { subscribeCursor } from "../lib/cursorBus";

const HERO_NAME = "Ayush Patel";
const HERO_WORDS = HERO_NAME.split(" ");

/**
 * Razor-sharp pointer-reactive oversized hero name.
 * - Fixed subpixel halo bug: the orange reveal layer is masked strictly INSIDE the
 *   cursor circle (hidden everywhere else), so when the cursor is away or motion is off
 *   only the crisp foreground text is visible with zero ghost edge.
 * - Accessible: real text in `.sr-only`, decorative letter spans are `aria-hidden`.
 */
export default function CursorRevealHeading() {
  const containerRef = useRef<HTMLDivElement>(null);
  const revealLayerRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const { reducedMotion } = useMotionPreference();

  useEffect(() => {
    const revealLayer = revealLayerRef.current;
    if (!revealLayer) return;

    if (reducedMotion) {
      revealLayer.style.setProperty("--local-x", "-9999px");
      revealLayer.style.setProperty("--local-y", "-9999px");
      letterRefs.current.forEach((span) => {
        if (span) span.style.transform = "";
      });
      return;
    }

    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!canHover) return;

    return subscribeCursor((cx, cy) => {
      const target = revealLayerRef.current;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const inside =
        cx >= rect.left - 80 &&
        cx <= rect.right + 80 &&
        cy >= rect.top - 80 &&
        cy <= rect.bottom + 80;

      if (!inside) {
        target.style.setProperty("--local-x", "-9999px");
        target.style.setProperty("--local-y", "-9999px");
      } else {
        target.style.setProperty("--local-x", `${cx - rect.left}px`);
        target.style.setProperty("--local-y", `${cy - rect.top}px`);
      }

      // Subtle per-letter magnetic push/tilt
      letterRefs.current.forEach((span) => {
        if (!span) return;
        if (!inside) {
          span.style.transform = "translate3d(0,0,0) rotate(0deg)";
          return;
        }
        const r = span.getBoundingClientRect();
        const dx = r.left + r.width * 0.5 - cx;
        const dy = r.top + r.height * 0.5 - cy;
        const dist = Math.hypot(dx, dy);
        const radius = 145;

        if (dist < radius && dist > 1) {
          const force = 1 - dist / radius;
          const pushX = (dx / dist) * force * 5;
          const pushY = (dy / dist) * force * 6;
          const tilt = (dx / radius) * force * 5;
          span.style.transform = `translate3d(${pushX.toFixed(1)}px, ${pushY.toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg)`;
        } else {
          span.style.transform = "translate3d(0,0,0) rotate(0deg)";
        }
      });
    });
  }, [reducedMotion]);

  const sharedStyle = {
    fontSize: "clamp(3.2rem, 10.5vw, 7.6rem)",
  };

  let runningIndex = 0;

  return (
    <div ref={containerRef} className="relative select-none">
      {/* Crisp primary text layer with interactive letter push */}
      <div
        aria-hidden="true"
        className="font-display font-extrabold tracking-[-0.045em] leading-[0.88] text-paper"
        style={sharedStyle}
      >
        {HERO_WORDS.map((word, wIdx) => (
          <span key={word} className="inline-block whitespace-nowrap">
            {Array.from(word).map((ch) => {
              const idx = runningIndex++;
              return (
                <span
                  key={idx}
                  ref={(el) => {
                    letterRefs.current[idx] = el;
                  }}
                  className="inline-block will-change-transform transition-transform duration-150 ease-out"
                >
                  {ch}
                </span>
              );
            })}
            {wIdx < HERO_WORDS.length - 1 ? "\u00A0" : ""}
          </span>
        ))}
      </div>

      {/* Orange accent spotlight layer — visible strictly inside the cursor circle */}
      <div
        ref={revealLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 font-display font-extrabold tracking-[-0.045em] leading-[0.88]"
        style={{
          ...sharedStyle,
          color: "var(--color-orange)",
          ["--local-x" as string]: "-9999px",
          ["--local-y" as string]: "-9999px",
          WebkitMaskImage:
            "radial-gradient(circle 120px at var(--local-x) var(--local-y), black 0%, black 55%, transparent 100%)",
          maskImage:
            "radial-gradient(circle 120px at var(--local-x) var(--local-y), black 0%, black 55%, transparent 100%)",
        }}
      >
        {HERO_WORDS.map((word, wIdx) => (
          <span key={word} className="inline-block whitespace-nowrap">
            {word}
            {wIdx < HERO_WORDS.length - 1 ? "\u00A0" : ""}
          </span>
        ))}
      </div>

      <span className="sr-only">{HERO_NAME}</span>
    </div>
  );
}
