import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { notes } from "../data/notes";
import { useMotionPreference } from "../context/MotionContext";

export default function Notes() {
  const { reducedMotion } = useMotionPreference();

  return (
    <div className="px-5 sm:px-10 pt-28 sm:pt-40 pb-20 max-w-3xl mx-auto">
      <p className="font-mono text-xs text-signal uppercase tracking-wider mb-4">
        Technical Notes
      </p>
      <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-paper leading-[1.1]">
        Notes on real architecture and debugging decisions.
      </h1>
      <p className="text-paper-dim text-base mt-4 max-w-xl leading-relaxed">
        Short write-ups documenting why storage boundaries were drawn a certain way
        and how silent bugs were caught and resolved.
      </p>

      <div className="mt-12 border-t border-line">
        {notes.map((note, idx) => (
          <Link
            key={note.slug}
            to={`/notes/${note.slug}`}
            viewTransition={!reducedMotion}
            className="group block py-8 border-b border-line hover:bg-ink-raised/40 transition-colors"
          >
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-paper-dim mb-2.5">
              <span className="text-signal">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <span>{note.relatedProjectName}</span>
              <span>·</span>
              <span>{note.publishedAt}</span>
              <span>·</span>
              <span>{note.readingTime}</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-medium text-paper group-hover:text-signal transition-colors">
              {note.title}
            </h2>
            <p className="text-sm sm:text-base text-paper-dim mt-2.5 leading-relaxed">
              {note.summary}
            </p>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-paper-dim group-hover:text-signal mt-4 transition-colors">
              Read note <ArrowRight size={12} aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
