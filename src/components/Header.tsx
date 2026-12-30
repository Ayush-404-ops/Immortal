import { useCallback, useEffect, useRef, useState } from "react";
import { Command as CommandIcon, Menu, Moon, Pause, Sparkles, Sun, X } from "lucide-react";
import { useMotionPreference } from "../context/MotionContext";
import { useTheme } from "../context/ThemeContext";
import { siteConfig } from "../data/site";
import {
  ACTIVE_SECTION_EVENT,
  getOriginFromElement,
  goToSection,
} from "../lib/motion";
import CommandPalette from "./CommandPalette";
import PalettePicker from "./PalettePicker";

const SECTION_LINKS = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "stack", label: "Stack" },
  { id: "play", label: "Play" },
  { id: "notes", label: "Notes" },
  { id: "contact", label: "Contact" },
] as const;

export default function Header() {
  const {
    reducedMotion,
    showOsHint,
    toggleMotion,
    enableMotionOverride,
    dismissOsHint,
  } = useMotionPreference();
  const { theme, toggleTheme } = useTheme();
  const [activeId, setActiveId] = useState<string>("work");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const paletteBtnRef = useRef<HTMLButtonElement>(null);
  const mobileBtnRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const lockSpyUntilRef = useRef<number>(0);

  const restorePaletteFocus = useCallback(() => {
    paletteBtnRef.current?.focus();
  }, []);

  // Sync active nav pill with explicit goToSection jumps (prevents lazy-load scroll-spy flicker)
  useEffect(() => {
    function onActiveSection(e: Event) {
      const next = (e as CustomEvent<string>).detail;
      if (next) {
        lockSpyUntilRef.current = Date.now() + 900;
        setActiveId(next === "top" ? "work" : next);
      }
    }
    window.addEventListener(ACTIVE_SECTION_EVENT, onActiveSection);
    return () => window.removeEventListener(ACTIVE_SECTION_EVENT, onActiveSection);
  }, []);

  // Sliding springy indicator measurement (CSS variables only — no React re-render loops)
  useEffect(() => {
    const nav = navRef.current;
    const indicator = indicatorRef.current;
    const activeLink = linkRefs.current[activeId];
    if (!nav || !indicator || !activeLink) return;

    function position() {
      if (!nav || !indicator || !activeLink) return;
      const navRect = nav.getBoundingClientRect();
      const linkRect = activeLink.getBoundingClientRect();
      if (navRect.width === 0 || linkRect.width === 0) return;
      indicator.style.setProperty("--pill-x", `${(linkRect.left - navRect.left).toFixed(1)}px`);
      indicator.style.setProperty("--pill-w", `${linkRect.width.toFixed(1)}px`);
    }

    position();
    window.addEventListener("resize", position);
    return () => window.removeEventListener("resize", position);
  }, [activeId]);

  // Scroll-spy
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const observedIds = ["top", ...SECTION_LINKS.map((s) => s.id)];
    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < lockSpyUntilRef.current) return;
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

  // Scroll progress rail (writes a CSS variable, no React re-renders)
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    let raf = 0;
    function update() {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar?.style.setProperty("--progress", p.toFixed(4));
    }
    function onScroll() {
      if (!raf) raf = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Ctrl/Cmd+K opens the palette
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const iconBtn =
    "items-center gap-1.5 px-2.5 py-1.5 rounded-full border-2 border-edge bg-ink-raised text-paper font-mono text-[11px] font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:bg-signal-subtle active:translate-y-0.5";

  return (
    <header className="fixed top-0 left-0 right-0 z-40 border-b-2 border-edge bg-ink/90 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setMobileOpen(false);
            goToSection("top", { origin: getOriginFromElement(e.currentTarget) });
          }}
          className="group flex items-center gap-2.5 font-display text-base font-extrabold text-paper tracking-tight shrink-0"
        >
          <span
            aria-hidden="true"
            className="grid h-8 w-8 place-items-center rounded-lg border-2 border-edge bg-orange text-cocoa text-sm transition-transform duration-300 group-hover:rotate-[14deg] group-hover:scale-110"
            style={{ boxShadow: "2px 2px 0 var(--color-edge)" }}
          >
            A
          </span>
          <span>{siteConfig.name}</span>
        </a>

        {/* Desktop anchor navigation with sliding springy active pill */}
        <nav
          ref={navRef}
          aria-label="Primary"
          className="relative hidden md:flex items-center gap-1"
        >
          <span ref={indicatorRef} aria-hidden="true" className="nav-indicator" />
          {SECTION_LINKS.map((item) => {
            const active = activeId === item.id;
            return (
              <a
                key={item.id}
                ref={(el) => {
                  linkRefs.current[item.id] = el;
                }}
                href={`#${item.id}`}
                aria-current={active ? "location" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  lockSpyUntilRef.current = Date.now() + 900;
                  goToSection(item.id, {
                    origin: getOriginFromElement(e.currentTarget),
                    onNavigate: (nextId) =>
                      setActiveId(nextId === "top" ? "work" : nextId),
                  });
                }}
                className={`relative z-10 rounded-full px-3 py-1 text-xs font-mono font-semibold uppercase tracking-wider transition-colors ${
                  active
                    ? "text-cocoa"
                    : "text-paper-dim hover:text-paper"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            ref={paletteBtnRef}
            type="button"
            onClick={() => setPaletteOpen(true)}
            aria-label="Open quick jump menu (Ctrl or Command K)"
            aria-haspopup="dialog"
            className={`hidden sm:inline-flex ${iconBtn}`}
          >
            <CommandIcon size={12} aria-hidden="true" />
            <span>K</span>
          </button>

          <div className="hidden sm:block">
            <PalettePicker buttonClassName={`inline-flex ${iconBtn}`} />
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-pressed={theme === "light"}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className={`hidden sm:inline-flex ${iconBtn}`}
          >
            {theme === "dark" ? (
              <Moon size={12} aria-hidden="true" />
            ) : (
              <Sun size={12} aria-hidden="true" />
            )}
            <span className="sr-only">{theme === "dark" ? "Dark" : "Light"}</span>
          </button>

          <button
            type="button"
            onClick={toggleMotion}
            aria-pressed={!reducedMotion}
            aria-label={reducedMotion ? "Turn motion on" : "Turn motion off"}
            className={`hidden sm:inline-flex ${iconBtn}`}
          >
            {reducedMotion ? (
              <Pause size={12} aria-hidden="true" />
            ) : (
              <Sparkles size={12} aria-hidden="true" className="text-signal" />
            )}
            <span>{reducedMotion ? "Motion off" : "Motion on"}</span>
          </button>

          <button
            ref={mobileBtnRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className={`inline-flex md:hidden !px-2 !py-2 ${iconBtn}`}
          >
            {mobileOpen ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Scroll progress */}
      <div className="progress-rail" aria-hidden="true">
        <div ref={barRef} className="progress-bar" />
      </div>

      {/* First-visit hint when OS forces reduced motion */}
      {showOsHint && (
        <div
          role="status"
          className="border-t border-line bg-ink-raised px-4 sm:px-8 py-2 text-xs font-mono flex flex-wrap items-center justify-center gap-3 text-paper-dim"
        >
          <span>Your system asks for reduced motion.</span>
          <button
            type="button"
            onClick={enableMotionOverride}
            className="text-signal font-bold underline underline-offset-4 hover:text-paper cursor-pointer"
          >
            Turn on effects?
          </button>
          <button
            type="button"
            onClick={dismissOsHint}
            aria-label="Dismiss reduced motion hint"
            className="text-paper-dim hover:text-paper cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav"
          className="md:hidden border-t-2 border-edge bg-ink px-4 py-4 animate-rise"
        >
          <nav aria-label="Mobile primary" className="grid grid-cols-2 gap-2">
            {SECTION_LINKS.map((item) => {
              const active = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    const origin = getOriginFromElement(mobileBtnRef.current);
                    setMobileOpen(false);
                    lockSpyUntilRef.current = Date.now() + 900;
                    window.setTimeout(() => {
                      goToSection(item.id, {
                        origin,
                        onNavigate: (nextId) =>
                          setActiveId(nextId === "top" ? "work" : nextId),
                      });
                    }, 120);
                  }}
                  aria-current={active ? "location" : undefined}
                  className={`px-3 py-2.5 rounded-xl border-2 font-mono text-xs font-semibold uppercase tracking-wider transition-colors ${
                    active
                      ? "border-edge bg-orange text-cocoa"
                      : "border-line-strong text-paper hover:bg-ink-raised"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 mt-3 pt-3 border-t-2 border-dashed border-line-strong">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setPaletteOpen(true);
              }}
              className={`inline-flex flex-1 justify-center ${iconBtn}`}
            >
              <CommandIcon size={13} aria-hidden="true" />
              <span>Jump</span>
            </button>
            <PalettePicker align="left" buttonClassName={`inline-flex flex-1 justify-center ${iconBtn}`} />
            <button type="button" onClick={toggleTheme} className={`inline-flex flex-1 justify-center ${iconBtn}`}>
              {theme === "dark" ? <Moon size={13} aria-hidden="true" /> : <Sun size={13} aria-hidden="true" />}
              <span>{theme === "dark" ? "Dark" : "Light"}</span>
            </button>
            <button
              type="button"
              onClick={toggleMotion}
              aria-pressed={!reducedMotion}
              className={`inline-flex flex-1 justify-center ${iconBtn}`}
            >
              {reducedMotion ? <Pause size={13} aria-hidden="true" /> : <Sparkles size={13} aria-hidden="true" className="text-signal" />}
              <span>{reducedMotion ? "Motion off" : "Motion on"}</span>
            </button>
          </div>
        </div>
      )}

      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        onRestoreFocus={restorePaletteFocus}
      />
    </header>
  );
}
