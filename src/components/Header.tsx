import { type RefObject } from "react";
import { Link, useLocation } from "react-router-dom";
import { Command, Sparkles, Pause } from "lucide-react";
import { useMotionPreference } from "../context/MotionContext";
import { siteConfig } from "../data/site";

interface HeaderProps {
  onOpenPalette: () => void;
  paletteTriggerRef: RefObject<HTMLButtonElement | null>;
}

const navItems = [
  { to: "/", label: "Work", match: (p: string) => p === "/" || p.startsWith("/work/") },
  { to: "/notes", label: "Notes", match: (p: string) => p.startsWith("/notes") },
  { to: "/info", label: "Info", match: (p: string) => p === "/info" },
  { to: "/resume", label: "Résumé", match: (p: string) => p === "/resume" },
];

export default function Header({ onOpenPalette, paletteTriggerRef }: HeaderProps) {
  const { pathname } = useLocation();
  const { reducedMotion, toggleMotion } = useMotionPreference();

  return (
    <header className="fixed top-0 left-0 right-0 z-40 border-b border-line bg-ink/85 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-5 sm:px-10 h-16 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="flex items-center gap-2.5 font-display text-sm font-semibold text-paper tracking-tight hover:text-signal transition-colors"
        >
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-xs bg-signal inline-block shrink-0"
          />
          <span>{siteConfig.name}</span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-4 sm:gap-6">
          {navItems.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={`text-xs font-mono uppercase tracking-wider transition-colors relative py-1 ${
                  active
                    ? "text-paper"
                    : "text-paper-dim hover:text-paper"
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-0.5 h-px bg-signal"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            ref={paletteTriggerRef}
            type="button"
            onClick={onOpenPalette}
            aria-label="Open command palette (Ctrl+K or Cmd+K)"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm border border-line bg-ink-raised hover:border-line-strong text-paper-dim hover:text-paper font-mono text-[11px] transition-colors cursor-pointer"
          >
            <Command size={12} aria-hidden="true" />
            <span className="hidden sm:inline">Jump</span>
            <kbd className="text-[10px] text-signal ml-0.5">K</kbd>
          </button>

          <button
            type="button"
            onClick={toggleMotion}
            aria-pressed={!reducedMotion}
            aria-label={reducedMotion ? "Turn motion effects on" : "Turn motion effects off"}
            title={reducedMotion ? "Motion is off" : "Motion is on"}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm border border-line bg-ink-raised hover:border-line-strong text-paper-dim hover:text-paper font-mono text-[11px] transition-colors cursor-pointer"
          >
            {reducedMotion ? (
              <Pause size={12} aria-hidden="true" className="text-paper-dim" />
            ) : (
              <Sparkles size={12} aria-hidden="true" className="text-signal" />
            )}
            <span className="hidden md:inline">
              {reducedMotion ? "Motion off" : "Motion on"}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
