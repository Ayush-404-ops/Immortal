/**
 * Lightweight hand-drawn SVG wave seam between sections.
 * Draws itself as it crosses the viewport when `animation-timeline: view()` is supported;
 * renders cleanly static otherwise and when motion is reduced.
 */
export default function SectionSeam() {
  return (
    <div
      aria-hidden="true"
      className="w-full overflow-hidden py-1 pointer-events-none select-none"
    >
      <svg
        viewBox="0 0 1200 18"
        preserveAspectRatio="none"
        className="w-full h-3.5 text-line-strong"
        fill="none"
      >
        <path
          className="seam-draw"
          d="M0 9 Q 75 2, 150 9 T 300 9 T 450 9 T 600 9 T 750 9 T 900 9 T 1050 9 T 1200 9"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
