interface RotatingWordProps {
  words: readonly [string, string, string, string];
}

/** CSS-only rotating word (4 words + clone of the first). Static first word when motion is off. */
export default function RotatingWord({ words }: RotatingWordProps) {
  return (
    <>
      <span className="sr-only">{words.join(", ")}</span>
      <span aria-hidden="true" className="rotor">
        <span className="rotor__list">
          {[...words, words[0]].map((w, i) => (
            <span key={`${w}-${i}`}>{w}</span>
          ))}
        </span>
      </span>
    </>
  );
}
