import { useEffect, useState } from "react";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { siteConfig } from "../data/site";
import { getOriginFromElement, goToSection } from "../lib/motion";
import Reveal from "./Reveal";

const CURRENT_YEAR = new Date().getFullYear();

function formatLocalTime(): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    return "";
  }
}

export default function Footer() {
  const [localTime, setLocalTime] = useState<string>("");

  useEffect(() => {
    const tick = () => setLocalTime(formatLocalTime());
    const initTimer = window.setTimeout(tick, 0);
    const interval = window.setInterval(tick, 30_000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
    };
  }, []);

  return (
    <footer className="border-t border-line bg-ink py-16 sm:py-24 overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 space-y-12">
        <Reveal className="footer-cta flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-signal mb-3">
              2027 internships &amp; systems work
            </p>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                goToSection("contact", { origin: getOriginFromElement(e.currentTarget) });
              }}
              className="footer-letstalk group inline-flex items-baseline gap-3 font-display font-extrabold tracking-[-0.04em] leading-[0.9] text-paper hover:text-signal transition-colors"
              style={{ fontSize: "clamp(3rem, 9vw, 6.25rem)" }}
            >
              <span>Let&apos;s talk</span>
              <ArrowUpRight
                aria-hidden="true"
                className="shrink-0 transition-transform duration-300 group-hover:translate-x-1.5 group-hover:-translate-y-1.5"
                size={44}
              />
            </a>
          </div>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              goToSection("top", { origin: getOriginFromElement(e.currentTarget) });
            }}
            className="nb-btn nb-btn--ghost w-fit shrink-0"
          >
            <span className="relative grid h-5 w-5 place-items-center" aria-hidden="true">
              <svg viewBox="0 0 36 36" className="absolute inset-0 w-full h-full -rotate-90">
                <circle
                  cx="18"
                  cy="18"
                  r="15.5"
                  fill="none"
                  stroke="var(--color-line-strong)"
                  strokeWidth="2"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="15.5"
                  fill="none"
                  stroke="var(--color-orange)"
                  strokeWidth="2.5"
                  pathLength={100}
                  className="back-to-top-ring"
                />
              </svg>
              <ArrowUp size={11} />
            </span>
            <span>Back to top</span>
          </a>
        </Reveal>

        <div className="pt-8 border-t border-line flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 font-mono text-xs text-paper-dim">
          <p>
            © {CURRENT_YEAR} {siteConfig.name} · built with React, TypeScript &amp; Tailwind
          </p>
          <p className="flex items-center gap-3">
            <span>{siteConfig.alumniOf}</span>
            {localTime && (
              <>
                <span className="text-line-strong" aria-hidden="true">·</span>
                <span className="tabular-nums">IST {localTime}</span>
              </>
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
