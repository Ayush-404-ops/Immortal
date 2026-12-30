import { useEffect, useRef } from "react";
import { useMotionPreference } from "../context/MotionContext";
import { subscribeCursor } from "../lib/cursorBus";

/**
 * Decorative pointer-reactive geometric composition for the right side of the hero.
 * - Pure SVG + GPU transforms only (zero layout thrash, zero extra dependencies).
 * - Hidden from assistive tech (`aria-hidden="true"`).
 * - Static architectural fallback when motion is reduced or on touch devices.
 */
export default function HeroComposition() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const outerRingRef = useRef<SVGGElement>(null);
  const innerCoreRef = useRef<SVGGElement>(null);
  const { reducedMotion } = useMotionPreference();

  useEffect(() => {
    const wrap = wrapRef.current;
    const outer = outerRingRef.current;
    const inner = innerCoreRef.current;
    if (!wrap || !outer || !inner) return;

    if (reducedMotion) {
      outer.style.transform = "";
      inner.style.transform = "";
      return;
    }

    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!canHover) return;

    return subscribeCursor((cx, cy) => {
      if (document.hidden) return;
      const rect = wrap.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;

      const nx = Math.max(-1, Math.min(1, (cx - (rect.left + rect.width * 0.5)) / 360));
      const ny = Math.max(-1, Math.min(1, (cy - (rect.top + rect.height * 0.5)) / 360));

      outer.style.transform = `translate3d(${(nx * -10).toFixed(1)}px, ${(ny * -10).toFixed(1)}px, 0) rotate(${(nx * 14).toFixed(1)}deg)`;
      inner.style.transform = `translate3d(${(nx * 14).toFixed(1)}px, ${(ny * 14).toFixed(1)}px, 0) rotate(${(ny * -18).toFixed(1)}deg)`;
    });
  }, [reducedMotion]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="relative hidden lg:flex flex-col items-center justify-center select-none pointer-events-none"
    >
      <svg
        viewBox="0 0 280 280"
        className="w-64 xl:w-72 h-auto overflow-visible"
        fill="none"
      >
        {/* Outer static blueprint frame */}
        <circle
          cx="140"
          cy="140"
          r="128"
          stroke="var(--color-line-strong)"
          strokeWidth="1"
          strokeDasharray="3 6"
        />
        <line x1="0" y1="140" x2="280" y2="140" stroke="var(--color-line)" strokeWidth="1" />
        <line x1="140" y1="0" x2="140" y2="280" stroke="var(--color-line)" strokeWidth="1" />

        {/* Outer reactive orbital ring */}
        <g
          ref={outerRingRef}
          style={{ transformOrigin: "140px 140px", transition: "transform 240ms var(--ease-out-expo)" }}
        >
          <circle
            cx="140"
            cy="140"
            r="96"
            stroke="var(--color-orange)"
            strokeWidth="1.5"
            strokeDasharray="110 38"
          />
          <circle cx="140" cy="44" r="5" fill="var(--color-orange)" />
          <circle cx="236" cy="140" r="3.5" fill="var(--color-paper)" />
          <circle cx="44" cy="140" r="3.5" stroke="var(--color-paper-dim)" strokeWidth="1.5" fill="var(--color-ink)" />
        </g>

        {/* Inner reactive geometric core */}
        <g
          ref={innerCoreRef}
          style={{ transformOrigin: "140px 140px", transition: "transform 180ms var(--ease-out-expo)" }}
        >
          <rect
            x="96"
            y="96"
            width="88"
            height="88"
            rx="8"
            stroke="var(--color-paper)"
            strokeWidth="1.5"
            transform="rotate(45 140 140)"
            fill="var(--color-ink-raised)"
          />
          <rect
            x="114"
            y="114"
            width="52"
            height="52"
            rx="4"
            fill="var(--color-orange)"
            fillOpacity="0.16"
            stroke="var(--color-orange)"
            strokeWidth="1.5"
          />
          <text
            x="140"
            y="147"
            textAnchor="middle"
            fill="var(--color-paper)"
            fontFamily="var(--font-mono)"
            fontSize="20"
            fontWeight="700"
            letterSpacing="2"
          >
            AP
          </text>
        </g>

        {/* Corner tick markers */}
        <path d="M18 32 V18 H32" stroke="var(--color-line-strong)" strokeWidth="1.5" />
        <path d="M262 32 V18 H248" stroke="var(--color-line-strong)" strokeWidth="1.5" />
        <path d="M18 248 V262 H32" stroke="var(--color-line-strong)" strokeWidth="1.5" />
        <path d="M262 248 V262 H248" stroke="var(--color-line-strong)" strokeWidth="1.5" />
      </svg>

      {/* Compact monospaced coordinate label */}
      <div className="mt-4 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-paper-dim">
        <span className="h-1.5 w-1.5 rounded-full bg-orange" />
        <span>23.0°N · 72.6°E</span>
        <span className="text-line-strong">/</span>
        <span className="text-signal">SYS_2027</span>
      </div>
    </div>
  );
}
