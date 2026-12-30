interface MarqueeProps {
  items: readonly string[];
  bg?: string;
  rotate?: number;
  reverse?: boolean;
}

const GLYPHS = ["✦", "●", "▲", "■"] as const;

/** Decorative scrolling ticker. Hidden from assistive tech; pauses on hover. */
export default function Marquee({
  items,
  bg = "var(--color-orange)",
  rotate = -1.2,
  reverse = false,
}: MarqueeProps) {
  const group = (suffix: string) => (
    <div className="marquee__group" key={suffix}>
      {items.map((item, i) => (
        <span key={`${suffix}-${item}`} className="flex items-center gap-7">
          <span>{item}</span>
          <span aria-hidden="true" className="text-base">
            {GLYPHS[i % GLYPHS.length]}
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      aria-hidden="true"
      className={`marquee ${reverse ? "marquee--rev" : ""}`}
      style={{ ["--m-bg" as string]: bg, ["--m-rot" as string]: `${rotate}deg` }}
    >
      <div className="marquee__track">
        {group("a")}
        {group("b")}
      </div>
    </div>
  );
}
