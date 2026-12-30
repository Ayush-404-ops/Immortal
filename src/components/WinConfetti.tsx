import { useMotionPreference } from "../context/MotionContext";

const PIECES = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2;
  const dist = 70 + (i % 3) * 34;
  return {
    id: i,
    tx: `${Math.round(Math.cos(angle) * dist)}px`,
    ty: `${Math.round(Math.sin(angle) * dist - 28)}px`,
    rot: `${(i % 2 === 0 ? 1 : -1) * (140 + i * 18)}deg`,
    delay: `${(i % 4) * 35}ms`,
    color:
      i % 3 === 0
        ? "var(--color-orange)"
        : i % 3 === 1
          ? "var(--color-paper)"
          : "var(--color-signal)",
    round: i % 2 === 0,
  };
});

/**
 * Pure CSS GPU-composited confetti burst on tic-tac-toe win.
 * Disabled when reduced motion is active.
 */
export default function WinConfetti({ active }: { active: boolean }) {
  const { reducedMotion } = useMotionPreference();

  if (!active || reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden z-20"
    >
      {PIECES.map((p) => (
        <span
          key={p.id}
          className={`confetti-piece absolute w-2.5 h-2.5 ${p.round ? "rounded-full" : "rounded-[2px]"}`}
          style={
            {
              backgroundColor: p.color,
              "--tx": p.tx,
              "--ty": p.ty,
              "--rot": p.rot,
              animationDelay: p.delay,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
