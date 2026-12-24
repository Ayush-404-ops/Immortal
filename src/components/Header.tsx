import { useEffect, useState } from "react";
import { Menu, Moon, Pause, Sparkles, Sun, X } from "lucide-react";
import { useMotionPreference } from "../context/MotionContext";
import { useTheme } from "../context/ThemeContext";
import { siteConfig } from "../data/site";

const SECTION_LINKS = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "stack", label: "Stack" },
  { id: "play", label: "Play" },
  { id: "notes", label: "Notes" },
  { id: "contact", label: "Contact" },
] as const;

export default function Header() {
  const { reducedMotion, toggleMotion } = useMotionPreference();
  const { theme, toggleTheme } = useTheme();
  const [activeId, setActiveId] = useState<string>("work");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const observedIds = ["top", ...SECTION_LINKS.map((s) => s.id)];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id === "top" ? "work" : entry.target.id);
          }
        }
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0.05 }
    );

    for (const id of observedIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-40 border-b border-line bg-ink/85 backdrop-blur-md">
      <div className="max-w-4xl mx-auto px-4 sm:px-8 h-14 flex items-center justify-between gap-3">
        <a
          href="#top"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2 font-display text-sm font-semibold text-paper tracking-tight hover:text-signal transition-colors shrink-0"
        >
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-xs bg-signal inline-block shrink-0"
          />
          <span>{siteConfig.name}</span>
        </a>

        {/* Desktop anchor navigation */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-5">
          {SECTION_LINKS.map((item) => {
            const active = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={active ? "location" : undefined}
                className={`text-xs font-mono uppercase tracking-wider transition-colors relative py-1 ${
                  active ? "text-paper" : "text-paper-dim hover:text-paper"
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-0.5 h-px bg-signal"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-pressed={theme === "light"}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-sm border border-line bg-ink-raised hover:border-line-strong text-paper-dim hover:text-paper font-mono text-[11px] transition-colors cursor-pointer"
          >
            {theme === "dark" ? (
              <Moon size={12} aria-hidden="true" />
            ) : (
              <Sun size={12} aria-hidden="true" className="text-signal" />
            )}
            <span className="sr-only">
              {theme === "dark" ? "Dark" : "Light"}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleMotion}
            aria-pressed={!reducedMotion}
            aria-label={
              reducedMotion ? "Turn motion on" : "Turn motion off"
            }
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border border-line bg-ink-raised hover:border-line-strong text-paper-dim hover:text-paper font-mono text-[11px] transition-colors cursor-pointer"
          >
            {reducedMotion ? (
              <Pause size={12} aria-hidden="true" className="text-paper-dim" />
            ) : (
              <Sparkles size={12} aria-hidden="true" className="text-signal" />
            )}
            <span>{reducedMotion ? "Motion off" : "Motion on"}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="md:hidden inline-flex items-center justify-center p-1.5 rounded-sm border border-line bg-ink-raised text-paper hover:border-signal transition-colors cursor-pointer"
          >
            {mobileOpen ? (
              <X size={16} aria-hidden="true" />
            ) : (
              <Menu size={16} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav"
          className="md:hidden border-t border-line bg-ink/95 backdrop-blur-md px-4 py-4"
        >
          <nav aria-label="Mobile primary" className="grid grid-cols-2 gap-1.5">
            {SECTION_LINKS.map((item) => {
              const active = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "location" : undefined}
                  className={`px-3 py-2 rounded-sm font-mono text-xs uppercase tracking-wider transition-colors ${
                    active
                      ? "bg-signal-subtle text-signal border border-signal/30"
                      : "text-paper-dim hover:text-paper hover:bg-ink-raised"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-line">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-sm border border-line bg-ink-raised font-mono text-xs text-paper cursor-pointer"
            >
              {theme === "dark" ? (
                <Moon size={13} aria-hidden="true" />
              ) : (
                <Sun size={13} aria-hidden="true" className="text-signal" />
              )}
              <span>{theme === "dark" ? "Dark" : "Light"}</span>
            </button>

            <button
              type="button"
              onClick={toggleMotion}
              aria-pressed={!reducedMotion}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-sm border border-line bg-ink-raised font-mono text-xs text-paper cursor-pointer"
            >
              {reducedMotion ? (
                <Pause size={13} aria-hidden="true" />
              ) : (
                <Sparkles size={13} aria-hidden="true" className="text-signal" />
              )}
              <span>{reducedMotion ? "Motion off" : "Motion on"}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
