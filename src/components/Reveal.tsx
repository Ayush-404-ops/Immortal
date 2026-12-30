import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { prefersReducedMotion } from "../lib/motion";

type RevealTag = "div" | "section" | "article" | "li" | "header";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Stagger delay in ms */
  delay?: number;
  from?: "up" | "left" | "right";
  /** Starting tilt in degrees for the "up" entrance */
  rotate?: number;
  as?: RevealTag;
  id?: string;
  style?: CSSProperties;
}

/**
 * Scroll-triggered entrance.
 * Content renders visible (SSR, no JS, reduced motion). On the client, only elements that start
 * below the fold are armed (`data-reveal="hidden"`) and then released when they scroll into view.
 * The attribute is set on the DOM directly so React never re-renders or mismatches on hydration.
 */
export default function Reveal({
  children,
  className = "",
  delay = 0,
  from = "up",
  rotate = -1,
  as = "div",
  id,
  style: extraStyle,
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (prefersReducedMotion()) return;

    const rect = el.getBoundingClientRect();
    const startsInView = rect.top < window.innerHeight * 0.92;
    const targeted = id && window.location.hash === `#${id}`;
    if (startsInView || targeted) return;

    let doneTimer = 0;
    el.dataset.reveal = "hidden";
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.dataset.reveal = "shown";
          observer.disconnect();
          // Hand transitions back to the element's own hover styles once the entrance is over.
          doneTimer = window.setTimeout(() => {
            el.dataset.reveal = "done";
          }, delay + 800);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      window.clearTimeout(doneTimer);
      if (el.dataset.reveal === "hidden") el.dataset.reveal = "done";
    };
  }, [id, delay]);

  const style = {
    ...extraStyle,
    "--d": `${delay}ms`,
    "--rot": `${rotate}deg`,
  } as CSSProperties;

  const Tag = as as "div";

  return (
    <Tag
      ref={ref as React.RefObject<HTMLDivElement>}
      id={id}
      style={style}
      data-from={from}
      className={`reveal ${className}`}
    >
      {children}
    </Tag>
  );
}
