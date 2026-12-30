import { useEffect, useRef, useState } from "react";
import { useMotionPreference } from "../context/MotionContext";

interface ScrubbedQuoteProps {
  text: string;
  className?: string;
}

/**
 * Pull-quote whose words illuminate from dim to full opacity as the section scrolls.
 * - Real text is kept in `aria-label` for screen readers; split spans are `aria-hidden`.
 * - Falls back to full `opacity: 1` in SSR, no-JS, and reduced motion.
 */
export default function ScrubbedQuote({ text, className = "" }: ScrubbedQuoteProps) {
  const { reducedMotion } = useMotionPreference();
  const ref = useRef<HTMLQuoteElement>(null);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion) {
      setProgress(1);
      return;
    }

    let raf = 0;

    function update() {
      raf = 0;
      if (!el || document.hidden) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when quote enters bottom 85%, 1 when its center reaches top 40%
      const start = vh * 0.88;
      const end = vh * 0.32;
      const raw = (start - rect.top) / (start - end);
      setProgress(Math.min(1, Math.max(0.12, raw)));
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
  }, [reducedMotion]);

  const words = text.split(" ");

  return (
    <blockquote ref={ref} aria-label={text} className={className}>
      {words.map((word, idx) => {
        const threshold = (idx + 1) / words.length;
        const lit = reducedMotion || progress >= threshold * 0.92;
        return (
          <span
            key={`${word}-${idx}`}
            aria-hidden="true"
            className="inline-block transition-opacity duration-200"
            style={{ opacity: lit ? 1 : 0.34 }}
          >
            {word}
            {idx < words.length - 1 ? "\u00A0" : ""}
          </span>
        );
      })}
    </blockquote>
  );
}
