import { useEffect, useRef, useState } from "react";
import { Palette } from "lucide-react";
import { PALETTES, setPalette, usePalette } from "../lib/palette";

interface PalettePickerProps {
  buttonClassName: string;
  /** Opens upward/leftward when placed in the mobile drawer */
  align?: "right" | "left";
}

export default function PalettePicker({ buttonClassName, align = "right" }: PalettePickerProps) {
  const current = usePalette();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label="Choose color palette"
        className={buttonClassName}
      >
        <Palette size={13} aria-hidden="true" />
        <span>Colors</span>
      </button>

      {open && (
        <div
          role="group"
          aria-label="Color palettes"
          className={`animate-pop nb-card absolute top-full mt-3 z-50 w-56 p-2 ${
            align === "right" ? "right-0" : "left-0"
          }`}
          style={{ ["--accent" as string]: "var(--color-signal)" }}
        >
          {PALETTES.map((p) => {
            const active = p.id === current;
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setPalette(p.id);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left font-mono text-xs font-semibold cursor-pointer transition-colors ${
                  active ? "bg-signal text-cocoa" : "text-paper hover:bg-signal-subtle"
                }`}
              >
                <span>{p.name}</span>
                <span className="flex" aria-hidden="true">
                  {p.swatches.map((c, i) => (
                    <span
                      key={c}
                      className="h-4 w-4 rounded-full border-2 border-[#808080]"
                      style={{ background: c, marginLeft: i ? -4 : 0 }}
                    />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
