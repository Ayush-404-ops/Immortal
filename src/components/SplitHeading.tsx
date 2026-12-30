interface SplitHeadingProps {
  id?: string;
  text: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
}

/**
 * Accessible masked word-reveal heading.
 * Screen readers read the clean `aria-label` string once; visual split spans are aria-hidden.
 * Words start visible (SSR / no-JS / reduced motion) and slide up inside masks when revealed.
 */
export default function SplitHeading({
  id,
  text,
  as = "h2",
  className = "",
}: SplitHeadingProps) {
  const words = text.split(" ");
  const Tag = as;

  return (
    <Tag id={id} aria-label={text} className={`split-heading ${className}`}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} aria-hidden="true" className="split-word-mask">
          <span
            className="split-word"
            style={{ transitionDelay: `${idx * 55}ms` }}
          >
            {word}
            {idx < words.length - 1 ? "\u00A0" : ""}
          </span>
        </span>
      ))}
    </Tag>
  );
}
