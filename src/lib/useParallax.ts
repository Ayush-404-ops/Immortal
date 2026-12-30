import { useEffect, type RefObject } from "react";
import { useMotionPreference } from "../context/MotionContext";

/**
 * Lightweight GPU-composited scroll parallax hook.
 * Pauses when element is off-screen or tab is hidden, and fully disables when motion is reduced.
 */
export function useParallax(
  ref: RefObject<HTMLElement | null>,
  speed = 0.08,
  maxOffset = 28
) {
  const { reducedMotion } = useMotionPreference();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (reducedMotion) {
      el.style.transform = "";
      return;
    }

    let inView = true;
    let raf = 0;

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              inView = entries.some((e) => e.isIntersecting);
            },
            { rootMargin: "120px 0px" }
          )
        : null;

    io?.observe(el);

    function update() {
      raf = 0;
      if (!el || !inView || document.hidden) return;
      const rect = el.getBoundingClientRect();
      const viewportCenter = window.innerHeight * 0.5;
      const elCenter = rect.top + rect.height * 0.5;
      const raw = (viewportCenter - elCenter) * speed;
      const clamped = Math.max(-maxOffset, Math.min(maxOffset, raw));
      el.style.transform = `translate3d(0, ${clamped.toFixed(1)}px, 0)`;
    }

    function schedule() {
      if (!raf) raf = window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    document.addEventListener("visibilitychange", schedule);

    return () => {
      io?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("visibilitychange", schedule);
      if (raf) window.cancelAnimationFrame(raf);
      el.style.transform = "";
    };
  }, [ref, speed, maxOffset, reducedMotion]);
}
