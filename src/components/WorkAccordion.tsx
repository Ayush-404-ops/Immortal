import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { GithubIcon } from "./icons";
import { projects } from "../data/projects";

function getInitialOpenSlug(): string | null {
  if (typeof window === "undefined") return null;
  const hash = window.location.hash;
  if (hash.startsWith("#work-")) {
    const slug = hash.slice("#work-".length);
    if (projects.some((p) => p.slug === slug)) {
      return slug;
    }
  }
  return null;
}

export default function WorkAccordion() {
  const [openSlug, setOpenSlug] = useState<string | null>(getInitialOpenSlug);

  useEffect(() => {
    function syncFromHash() {
      const hash = window.location.hash;
      if (hash.startsWith("#work-")) {
        const slug = hash.slice("#work-".length);
        if (projects.some((p) => p.slug === slug)) {
          setOpenSlug(slug);
          requestAnimationFrame(() => {
            document.getElementById(`work-${slug}`)?.scrollIntoView({
              behavior: "auto",
              block: "start",
            });
          });
        }
      }
    }

    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  function toggleRow(slug: string) {
    setOpenSlug((prev) => {
      const next = prev === slug ? null : slug;
      if (next) {
        window.history.replaceState(null, "", `#work-${next}`);
      } else if (window.location.hash.startsWith("#work-")) {
        window.history.replaceState(null, "", "#work");
      }
      return next;
    });
  }

  return (
    <div className="border-t border-line">
      {projects.map((project, idx) => {
        const isOpen = openSlug === project.slug;
        const panelId = `work-panel-${project.slug}`;
        const triggerId = `work-trigger-${project.slug}`;
        const keyDecision = project.decisions?.[0];
        const firstResult = project.results?.[0];

        return (
          <article
            key={project.slug}
            id={`work-${project.slug}`}
            className="scroll-section border-b border-line transition-colors"
          >
            <h3>
              <button
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleRow(project.slug)}
                className="w-full py-6 sm:py-7 text-left group cursor-pointer flex items-start justify-between gap-4 hover:bg-ink-raised/50 px-2 -mx-2 rounded-xs transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-mono text-xs text-signal tabular-nums shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="font-display text-xl sm:text-2xl font-medium tracking-tight text-paper group-hover:text-signal transition-colors">
                      {project.name}
                    </span>
                    <span className="font-mono text-[11px] text-paper-dim">
                      {project.role} · {project.year}
                    </span>
                  </div>

                  <p className="text-sm sm:text-base text-paper-dim mt-2 max-w-2xl leading-relaxed">
                    {project.outcome}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono text-[11px] text-paper-dim px-2 py-0.5 rounded-xs border border-line bg-ink-raised"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <ChevronDown
                  size={18}
                  aria-hidden="true"
                  className={`shrink-0 mt-1.5 text-paper-dim group-hover:text-signal transition-transform duration-200 ${
                    isOpen ? "rotate-180 text-signal" : ""
                  }`}
                />
              </button>
            </h3>

            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              className="disclosure-panel"
              data-open={isOpen}
            >
              <div>
                <div className="pb-7 pt-2 pl-0 sm:pl-8 grid gap-5 text-sm leading-relaxed">
                  {project.problem && (
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-signal mb-1">
                        Problem
                      </p>
                      <p className="text-paper-dim max-w-2xl">
                        {project.problem}
                      </p>
                    </div>
                  )}

                  {keyDecision && (
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-signal mb-1">
                        Key decision
                      </p>
                      <p className="text-paper font-medium">
                        {keyDecision.choice}{" "}
                        <span className="text-paper-dim font-normal">
                          (over {keyDecision.over})
                        </span>
                      </p>
                      <p className="text-paper-dim mt-1 max-w-2xl">
                        {keyDecision.because}
                      </p>
                    </div>
                  )}

                  {firstResult ? (
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-signal mb-1">
                        Result
                      </p>
                      <p className="text-paper">
                        <span className="font-display font-medium text-signal">
                          {firstResult.value}
                        </span>{" "}
                        — {firstResult.label} ({firstResult.how})
                      </p>
                    </div>
                  ) : (
                    project.incident && (
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-wider text-signal mb-1">
                          Result &amp; fix
                        </p>
                        <p className="text-paper-dim max-w-2xl">
                          {project.incident.fix}
                        </p>
                      </div>
                    )
                  )}

                  {(project.links?.live || project.links?.repo) && (
                    <div className="flex flex-wrap items-center gap-4 pt-1">
                      {project.links.live && (
                        <a
                          href={project.links.live}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 font-mono text-xs text-signal hover:underline"
                        >
                          <span>Live site</span>
                          <ArrowUpRight size={13} aria-hidden="true" />
                        </a>
                      )}
                      {project.links.repo && (
                        <a
                          href={project.links.repo}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 font-mono text-xs text-paper hover:text-signal transition-colors"
                        >
                          <GithubIcon size={13} />
                          <span>Repository</span>
                          <ArrowUpRight size={12} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
