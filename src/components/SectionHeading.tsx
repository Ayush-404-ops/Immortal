import Reveal from "./Reveal";
import SplitHeading from "./SplitHeading";

export type HeadingVariant =
  | "underline"
  | "editorial"
  | "ruler"
  | "centered"
  | "split"
  | "closing";

interface SectionHeadingProps {
  id: string;
  num: string;
  title: string;
  sub?: string;
  /** CSS color for the number indicator and decorative stroke */
  color?: string;
  /** Visual variant so consecutive sections vary in rhythm */
  variant?: HeadingVariant;
  /** Extra label used by ruler / closing variants */
  meta?: string;
}

/**
 * Varied numbered section heading system.
 * Keeps consistent accessibility (`id`, `aria-label` via `SplitHeading`) while changing
 * alignment, scale, and decorative geometry per section.
 */
export default function SectionHeading({
  id,
  num,
  title,
  sub,
  color = "var(--color-orange)",
  variant = "underline",
  meta,
}: SectionHeadingProps) {
  if (variant === "centered") {
    return (
      <Reveal className="section-head mb-10 sm:mb-12 text-center flex flex-col items-center">
        <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-signal mb-3">
          <span aria-hidden="true">[ {num} ]</span>
          {meta && <span>{meta}</span>}
        </p>
        <SplitHeading id={id} text={title} className="section-title text-paper" />
        {sub && (
          <p className="mt-4 max-w-md text-sm sm:text-base text-paper-dim leading-relaxed">
            {sub}
          </p>
        )}
      </Reveal>
    );
  }

  if (variant === "editorial") {
    return (
      <Reveal className="section-head mb-10 sm:mb-12" from="left">
        <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-paper-dim mb-4">
          <span className="text-signal font-bold">{num}</span>
          <span className="h-px w-10 bg-line-strong" aria-hidden="true" />
          <span>{meta ?? title}</span>
        </div>
        <SplitHeading
          id={id}
          text={title}
          className="section-title text-paper"
        />
        {sub && (
          <p className="mt-4 max-w-xl text-sm sm:text-base text-paper-dim leading-relaxed">
            {sub}
          </p>
        )}
      </Reveal>
    );
  }

  if (variant === "ruler") {
    return (
      <Reveal className="section-head mb-10 sm:mb-12" from="left">
        <div className="flex items-end justify-between gap-4 pb-4 border-b border-line-strong">
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-signal mb-2">
              {num} / {meta ?? "SYSTEMS"}
            </p>
            <SplitHeading id={id} text={title} className="section-title text-paper" />
          </div>
          {/* Architectural ruler tick marks */}
          <div aria-hidden="true" className="hidden sm:flex items-end gap-2 pb-1 shrink-0">
            {[10, 18, 10, 26, 10, 18, 10, 26].map((h, i) => (
              <span
                key={i}
                className="w-px bg-line-strong"
                style={{ height: `${h}px` }}
              />
            ))}
          </div>
        </div>
        {sub && (
          <p className="mt-4 max-w-xl text-sm sm:text-base text-paper-dim leading-relaxed">
            {sub}
          </p>
        )}
      </Reveal>
    );
  }

  if (variant === "split") {
    return (
      <Reveal className="section-head mb-8 sm:mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4" from="left">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-signal mb-2">
            {num} — {meta ?? "BOARD"}
          </p>
          <SplitHeading id={id} text={title} className="section-title text-paper" />
        </div>
        {sub && (
          <p className="max-w-sm text-sm text-paper-dim leading-relaxed md:text-right">
            {sub}
          </p>
        )}
      </Reveal>
    );
  }

  if (variant === "closing") {
    return (
      <Reveal className="section-head mb-6 sm:mb-8" from="left">
        <p className="font-mono text-xs uppercase tracking-[0.24em] text-cocoa/80 font-bold mb-3">
          {num} // {meta ?? "OPEN"}
        </p>
        <SplitHeading
          id={id}
          text={title}
          className="section-title text-cocoa"
        />
      </Reveal>
    );
  }

  // Default "underline" variant (used for Selected Work)
  return (
    <Reveal className="section-head mb-8 sm:mb-12" from="left">
      <div className="flex items-center gap-4">
        <span
          aria-hidden="true"
          className="section-badge shrink-0"
          style={{ ["--c" as string]: color } as React.CSSProperties}
        >
          {num}
        </span>
        <div className="min-w-0">
          <SplitHeading id={id} text={title} className="section-title text-paper" />
          <svg
            aria-hidden="true"
            viewBox="0 0 220 14"
            className="mt-2 h-3 w-40 sm:w-56 overflow-visible"
            fill="none"
          >
            <path
              className="draw"
              d="M3 8 C 24 -2, 40 16, 62 7 S 100 -1, 122 8 S 160 16, 182 6 S 208 4, 217 8"
              stroke={color}
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
      {sub && (
        <p className="mt-4 max-w-xl text-sm sm:text-base text-paper-dim leading-relaxed">
          {sub}
        </p>
      )}
    </Reveal>
  );
}
