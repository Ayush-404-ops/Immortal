import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight } from "lucide-react";
import CursorRevealHeading from "../components/CursorRevealHeading";
import Stats from "../components/Stats";
import TechMarquee from "../components/TechMarquee";
import ProjectIndex from "../components/ProjectIndex";
import { siteConfig } from "../data/site";
import { notes } from "../data/notes";
import { useMotionPreference } from "../context/MotionContext";

export default function Home() {
  const { reducedMotion } = useMotionPreference();

  return (
    <div>
      {/* Hero — immediate LCP, never held at opacity 0 */}
      <section className="px-5 sm:px-10 pt-28 sm:pt-40 pb-14 max-w-5xl mx-auto">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-paper-dim mb-5">
          <span
            aria-hidden="true"
            className="w-1.5 h-1.5 rounded-full bg-signal inline-block"
          />
          <span>{siteConfig.availability}</span>
        </div>

        <CursorRevealHeading />

        <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight text-paper-dim leading-[1.18] max-w-2xl mt-6">
          {siteConfig.thesis}
        </h1>

        <p className="font-mono text-xs sm:text-sm text-paper-dim mt-6 max-w-xl">
          {siteConfig.education}
        </p>

        <div className="flex flex-wrap items-center gap-3 mt-8">
          <a
            href="#work"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-signal text-ink font-mono text-xs font-medium uppercase tracking-wider hover:opacity-90 transition-opacity"
          >
            <span>Inspect flagship work</span>
            <ArrowDown size={13} aria-hidden="true" />
          </a>
          <Link
            to="/notes"
            viewTransition={!reducedMotion}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-sm border border-line-strong text-paper hover:border-signal hover:text-signal font-mono text-xs uppercase tracking-wider transition-colors"
          >
            <span>Technical notes</span>
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
          <Link
            to="/resume"
            viewTransition={!reducedMotion}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-sm border border-line text-paper-dim hover:text-paper hover:border-line-strong font-mono text-xs uppercase tracking-wider transition-colors"
          >
            <span>Résumé</span>
          </Link>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-5 sm:px-10">
        <Stats />
      </div>

      <TechMarquee />

      {/* Selected Work Index */}
      <section
        id="work"
        aria-labelledby="selected-work-heading"
        className="px-5 sm:px-10 py-16 sm:py-20 max-w-5xl mx-auto scroll-mt-20"
      >
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <h2
            id="selected-work-heading"
            className="font-mono text-xs text-signal uppercase tracking-wider"
          >
            Selected work
          </h2>
          <span className="font-mono text-[11px] text-paper-dim hidden sm:inline">
            Click any dossier for architecture &amp; decisions
          </span>
        </div>

        <ProjectIndex />
      </section>

      {/* Technical Notes Preview */}
      <section
        aria-labelledby="notes-preview-heading"
        className="px-5 sm:px-10 pb-12 max-w-5xl mx-auto border-t border-line pt-14"
      >
        <div className="flex items-baseline justify-between gap-4 mb-6">
          <h2
            id="notes-preview-heading"
            className="font-mono text-xs text-signal uppercase tracking-wider"
          >
            Engineering notes
          </h2>
          <Link
            to="/notes"
            className="font-mono text-xs text-paper-dim hover:text-signal transition-colors inline-flex items-center gap-1"
          >
            <span>All notes</span>
            <ArrowRight size={12} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          {notes.map((note) => (
            <Link
              key={note.slug}
              to={`/notes/${note.slug}`}
              viewTransition={!reducedMotion}
              className="group border border-line rounded-sm p-5 bg-ink-raised/50 hover:border-signal/60 transition-colors flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-paper-dim mb-2.5">
                  <span className="text-signal">{note.relatedProjectName}</span>
                  <span>{note.readingTime}</span>
                </div>
                <h3 className="font-display text-lg font-medium text-paper group-hover:text-signal transition-colors leading-snug">
                  {note.title}
                </h3>
                <p className="text-sm text-paper-dim mt-2 leading-relaxed">
                  {note.summary}
                </p>
              </div>
              <span className="font-mono text-xs text-paper-dim group-hover:text-signal inline-flex items-center gap-1.5 transition-colors">
                Read note <ArrowRight size={12} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
