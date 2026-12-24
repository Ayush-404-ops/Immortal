import { Link } from "react-router-dom";
import { ArrowUpRight, Download, Printer } from "lucide-react";
import { projects } from "../data/projects";
import { siteConfig } from "../data/site";

export default function Resume() {
  return (
    <div className="px-5 sm:px-10 pt-28 sm:pt-36 pb-20 max-w-3xl mx-auto print-reset">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-line">
        <div>
          <p className="font-mono text-xs text-signal uppercase tracking-wider mb-2 no-print">
            Résumé
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-paper">
            {siteConfig.name}
          </h1>
          <p className="font-mono text-xs sm:text-sm text-paper-dim mt-2">
            {siteConfig.jobTitle} · {siteConfig.alumniOf}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-line-strong text-paper hover:border-signal hover:text-signal font-mono text-xs transition-colors cursor-pointer"
          >
            <Printer size={13} aria-hidden="true" />
            <span>Print / Save PDF</span>
          </button>

          {siteConfig.hasResumePdf && (
            <a
              href="/resume.pdf"
              download
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-signal text-ink font-mono text-xs font-medium hover:opacity-90 transition-opacity"
            >
              <Download size={13} aria-hidden="true" />
              <span>Download PDF</span>
            </a>
          )}
        </div>
      </div>

      {/* Contact & Education */}
      <section className="py-8 border-b border-line grid sm:grid-cols-2 gap-6">
        <div>
          <h2 className="font-mono text-[11px] uppercase tracking-wider text-signal mb-2">
            Education
          </h2>
          <p className="font-display text-base font-medium text-paper">
            B.Tech in Computer Science
          </p>
          <p className="text-sm text-paper-dim mt-1">{siteConfig.alumniOf}</p>
        </div>

        <div>
          <h2 className="font-mono text-[11px] uppercase tracking-wider text-signal mb-2">
            Links
          </h2>
          <ul className="flex flex-col gap-1.5 font-mono text-xs">
            <li>
              <a
                href={siteConfig.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="text-paper hover:text-signal inline-flex items-center gap-1"
              >
                github.com/{siteConfig.githubHandle}
                <ArrowUpRight size={12} aria-hidden="true" />
              </a>
            </li>
            {siteConfig.email && (
              <li className="text-paper-dim">{siteConfig.email}</li>
            )}
            {siteConfig.linkedinUrl && (
              <li>
                <a
                  href={siteConfig.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-paper hover:text-signal inline-flex items-center gap-1"
                >
                  LinkedIn <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </li>
            )}
          </ul>
        </div>
      </section>

      {/* Technical Stack */}
      <section className="py-8 border-b border-line">
        <h2 className="font-mono text-[11px] uppercase tracking-wider text-signal mb-3">
          Core Technologies
        </h2>
        <p className="text-sm text-paper leading-relaxed">
          {siteConfig.knowsAbout.join(" · ")}
        </p>
      </section>

      {/* Selected Systems */}
      <section className="py-8">
        <h2 className="font-mono text-[11px] uppercase tracking-wider text-signal mb-6">
          Selected Systems
        </h2>
        <div className="flex flex-col gap-8">
          {projects.map((p) => (
            <div key={p.slug}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <Link
                  to={`/work/${p.slug}`}
                  className="font-display text-lg font-medium text-paper hover:text-signal transition-colors"
                >
                  {p.name}
                </Link>
                <span className="font-mono text-xs text-paper-dim">
                  {p.role} · {p.year}
                </span>
              </div>
              <p className="text-sm text-paper-dim mt-1.5 leading-relaxed">
                {p.outcome}
              </p>
              <p className="font-mono text-[11px] text-paper-dim mt-2">
                Stack: {p.stack.join(", ")}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
