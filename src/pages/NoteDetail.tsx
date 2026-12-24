import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { notes } from "../data/notes";

export default function NoteDetail() {
  const { slug } = useParams();
  const note = notes.find((n) => n.slug === slug);

  if (!note) return <Navigate to="/notes" replace />;

  return (
    <article className="px-5 sm:px-10 pt-28 sm:pt-40 pb-20 max-w-2xl mx-auto">
      <Link
        to="/notes"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-paper-dim hover:text-signal transition-colors mb-8"
      >
        <ArrowLeft size={13} aria-hidden="true" />
        <span>All notes</span>
      </Link>

      <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-paper-dim mb-4">
        <span className="text-signal">{note.relatedProjectName}</span>
        <span>·</span>
        <time dateTime={note.publishedAt}>{note.publishedAt}</time>
        <span>·</span>
        <span>{note.readingTime}</span>
      </div>

      <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-paper leading-[1.14]">
        {note.title}
      </h1>

      <p className="text-base sm:text-lg text-paper-dim mt-5 leading-relaxed pb-8 border-b border-line">
        {note.summary}
      </p>

      <div className="mt-10 flex flex-col gap-10">
        {note.sections.map((sec) => (
          <section key={sec.heading}>
            <h2 className="font-display text-xl font-medium text-paper mb-3">
              {sec.heading}
            </h2>
            <div className="flex flex-col gap-4 text-paper-dim leading-relaxed text-base">
              {sec.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-16 pt-8 border-t border-line flex flex-wrap items-center justify-between gap-4">
        <Link
          to={`/work/${note.relatedProjectSlug}`}
          className="inline-flex items-center gap-2 font-mono text-xs text-signal hover:underline"
        >
          <span>Inspect {note.relatedProjectName} dossier</span>
          <ArrowRight size={13} aria-hidden="true" />
        </Link>
        <Link
          to="/notes"
          className="font-mono text-xs text-paper-dim hover:text-paper transition-colors"
        >
          Back to notes
        </Link>
      </div>
    </article>
  );
}
