import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";

interface LazySectionProps {
  id: string;
  children: ReactNode;
  fallback: ReactNode;
  rootMargin?: string;
}

export default function LazySection({
  id,
  children,
  fallback,
  rootMargin = "240px",
}: LazySectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<boolean>(false);

  useEffect(() => {
    if (visible) return;
    const node = containerRef.current;

    if (
      window.location.hash === `#${id}` ||
      !node ||
      typeof IntersectionObserver === "undefined"
    ) {
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [id, rootMargin, visible]);

  return (
    <div ref={containerRef}>
      {visible ? <Suspense fallback={fallback}>{children}</Suspense> : fallback}
    </div>
  );
}
