import { useMotionPreference } from "../context/MotionContext";

const METRICS = [
  { label: "SYSTEMS", value: "04 Shipped" },
  { label: "FOCUS", value: "Auth · ML · Automation" },
  { label: "STATUS", value: "Open for 2027" },
] as const;

/**
 * Architectural signal-bus divider between the hero and selected work.
 * Replaces the overlapping ticker ribbons with a clean animated circuit trace.
 */
export default function SystemPulseDivider() {
  const { reducedMotion } = useMotionPreference();

  return (
    <div
      aria-hidden="true"
      className="relative border-y border-line bg-ink-raised/55 backdrop-blur-[2px] overflow-hidden"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
        {/* Left: Animated SVG signal trace */}
        <div className="flex items-center gap-3 min-w-[200px] flex-1">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-signal shrink-0 shadow-[0_0_8px_var(--color-signal)]" />
          <svg
            viewBox="0 0 280 20"
            className="w-full max-w-[280px] h-5 text-line-strong"
            fill="none"
          >
            <path
              d="M0 10 H62 L74 3 H128 L140 17 H202 L214 10 H280"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Geometric node markers */}
            <circle cx="62" cy="10" r="2.5" fill="var(--color-ink)" stroke="var(--color-signal)" strokeWidth="1.5" />
            <circle cx="140" cy="17" r="2.5" fill="var(--color-ink)" stroke="var(--color-signal)" strokeWidth="1.5" />
            <circle cx="214" cy="10" r="2.5" fill="var(--color-ink)" stroke="var(--color-signal)" strokeWidth="1.5" />

            {/* Traveling signal packet */}
            {!reducedMotion && (
              <path
                d="M0 10 H62 L74 3 H128 L140 17 H202 L214 10 H280"
                stroke="var(--color-signal)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="28 292"
              >
                <animate
                  attributeName="stroke-dashoffset"
                  from="320"
                  to="0"
                  dur="2.8s"
                  repeatCount="indefinite"
                />
              </path>
            )}
          </svg>
        </div>

        {/* Right: Clean telemetry readouts */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px]">
          {METRICS.map((m) => (
            <div key={m.label} className="flex items-center gap-2">
              <span className="text-paper-dim tracking-wider">{m.label}</span>
              <span className="rounded-md border border-line bg-ink px-2 py-0.5 text-paper font-semibold">
                {m.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
