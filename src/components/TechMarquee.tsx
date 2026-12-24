const stack = [
  "TypeScript",
  "Python",
  "React",
  "Node.js",
  "Express",
  "FastAPI",
  "MySQL",
  "MongoDB",
  "XGBoost",
  "JWT / RBAC",
  "GitHub Actions",
];

export default function TechMarquee() {
  const items = [...stack, ...stack];

  return (
    <div
      aria-label="Core technologies"
      className="relative py-8 border-b border-line overflow-hidden"
    >
      <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-ink to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-ink to-transparent z-10 pointer-events-none" />
      <div className="flex w-max marquee-track">
        {items.map((tech, i) => (
          <span
            key={`${tech}-${i}`}
            className="font-display text-xl sm:text-2xl text-paper-dim px-5 sm:px-7 whitespace-nowrap"
          >
            {tech}
            <span className="text-signal ml-5 sm:ml-7" aria-hidden="true">
              /
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
