import { useEffect, useState, type CSSProperties } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { GithubIcon } from "./icons";
import { projects } from "../data/projects";
import Reveal from "./Reveal";

const ACCENTS = [
  "var(--color-orange)",
  "var(--color-butter)",
  "var(--color-mint)",
  "var(--color-sky)",
  "var(--color-pink)",
] as const;

function Label({ children, accent }: { children: React.ReactNode; accent: string }) {
  return (
    <p
      className="nb-pill mb-2"
      style={{ ["--pill-bg" as string]: accent } as CSSProperties}
    >
      {children}
    </p>
  );
}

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
    <div className="flex flex-col gap-7">
      {projects.map((project, idx) => {
        const isOpen = openSlug === project.slug;
        const panelId = `work-panel-${project.slug}`;
        const triggerId = `work-trigger-${project.slug}`;
        const keyDecision = project.decisions?.[0];
        const firstResult = project.results?.[0];
        const accent = ACCENTS[idx % ACCENTS.length];

        return (
          <Reveal
            key={project.slug}
            as="article"
            id={`work-${project.slug}`}
            delay={idx * 60}
            rotate={idx % 2 === 0 ? -1.5 : 1.5}
            className="scroll-section nb-card nb-card--lift overflow-hidden"
            style={{ ["--accent" as string]: accent } as CSSProperties}
          >
            <h3>
              <button
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleRow(project.slug)}
                className="w-full p-5 sm:p-7 text-left group cursor-pointer flex items-start justify-between gap-4"
              >
                <span
                  aria-hidden="true"
                  className="section-badge shrink-0 group-hover:rotate-12"
                  style={{ ["--c" as string]: accent } as CSSProperties}
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>

                <span className="min-w-0 flex-1 block">
                  <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-paper">
                      {project.name}
                    </span>
                    <span className="font-mono text-[11px] text-paper-dim">
                      {project.role} · {project.year}
                    </span>
                  </span>

                  <span className="block text-sm sm:text-base text-paper-dim mt-2 max-w-2xl leading-relaxed">
                    {project.outcome}
                  </span>

                  <span className="flex flex-wrap gap-2 mt-4">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono text-[11px] text-paper px-2.5 py-1 rounded-lg border-2 border-edge bg-ink transition-transform group-hover:-translate-y-0.5"
                      >
                        {tech}
                      </span>
                    ))}
                  </span>
                </span>

                <span
                  aria-hidden="true"
                  className="shrink-0 grid h-10 w-10 place-items-center rounded-full border-2 border-edge text-cocoa transition-transform duration-300"
                  style={{
                    background: accent,
                    transform: isOpen ? "rotate(180deg)" : "none",
                    transitionTimingFunction: "cubic-bezier(0.34, 1.56, 0.64, 1)",
                  }}
                >
                  <ChevronDown size={18} />
                </span>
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
                <div className="border-t-2 border-dashed border-line-strong mx-5 sm:mx-7 pb-7 pt-6 grid gap-6 text-sm leading-relaxed">
                  {project.problem && (
                    <div>
                      <Label accent={accent}>Problem</Label>
                      <p className="text-paper-dim max-w-2xl">{project.problem}</p>
                    </div>
                  )}

                  {keyDecision && (
                    <div>
                      <Label accent={accent}>Key decision</Label>
                      <p className="text-paper font-semibold">
                        {keyDecision.choice}{" "}
                        <span className="text-paper-dim font-normal">
                          (over {keyDecision.over})
                        </span>
                      </p>
                      <p className="text-paper-dim mt-1 max-w-2xl">{keyDecision.because}</p>
                    </div>
                  )}

                  {firstResult ? (
                    <div>
                      <Label accent={accent}>Result</Label>
                      <p className="text-paper">
                        <span className="font-display font-bold text-signal">
                          {firstResult.value}
                        </span>{" "}
                        — {firstResult.label} ({firstResult.how})
                      </p>
                    </div>
                  ) : (
                    project.incident && (
                      <div>
                        <Label accent={accent}>Result &amp; fix</Label>
                        <p className="text-paper-dim max-w-2xl">{project.incident.fix}</p>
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
                          className="nb-btn"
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
                          className="nb-btn nb-btn--ghost"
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
          </Reveal>
        );
      })}
    </div>
  );
}
