import { useEffect, useMemo, useState } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  AlertTriangle,
  CheckCircle2,
  Play,
} from "lucide-react";
import { GithubIcon } from "../components/icons";
import ArchitectureDiagram from "../components/ArchitectureDiagram";
import { projects } from "../data/projects";
import { formatDaysAgo, getRepoProof } from "../lib/proof";
import { useMotionPreference } from "../context/MotionContext";

export default function ProjectDetail() {
  const { slug } = useParams();
  const { reducedMotion } = useMotionPreference();
  const index = projects.findIndex((p) => p.slug === slug);

  const project = index === -1 ? projects[0] : projects[index];
  const next = projects[(index + 1) % projects.length];
  const proof = getRepoProof(project.repoSlug);

  const outlineItems = useMemo(() => {
    const items: { id: string; label: string }[] = [
      { id: "outcome", label: "01 Outcome" },
    ];
    if (proof || project.links?.repo || project.links?.live || project.links?.demoVideo) {
      items.push({ id: "proof", label: "02 Proof & Links" });
    }
    if (project.problem || (project.constraints && project.constraints.length > 0)) {
      items.push({ id: "problem", label: "03 Problem" });
    }
    if (project.architecture) {
      items.push({ id: "architecture", label: "04 Architecture" });
    }
    if (project.decisions && project.decisions.length > 0) {
      items.push({ id: "decisions", label: "05 Decisions" });
    }
    if (project.incident) {
      items.push({ id: "incident", label: "06 What Broke" });
    }
    if (project.results && project.results.length > 0) {
      items.push({ id: "results", label: "07 Results" });
    }
    if (project.nextTime && project.nextTime.length > 0) {
      items.push({ id: "next-time", label: "08 Next Time" });
    }
    return items;
  }, [project, proof]);

  const [activeState, setActiveState] = useState<{ slug: string; id: string }>({
    slug: project.slug,
    id: "outcome",
  });
  const activeSection =
    activeState.slug === project.slug ? activeState.id : "outcome";

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveState({ slug: project.slug, id: entry.target.id });
          }
        }
      },
      { rootMargin: "-20% 0px -65% 0px" }
    );

    for (const item of outlineItems) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [outlineItems, project.slug]);

  if (index === -1) return <Navigate to="/" replace />;

  return (
    <div className="px-5 sm:px-10 pt-28 sm:pt-36 pb-20 max-w-5xl mx-auto">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-paper-dim hover:text-signal transition-colors mb-8"
      >
        <ArrowLeft size={13} aria-hidden="true" />
        <span>All systems</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-[190px_1fr] gap-8 lg:gap-12 items-start">
        {/* Mobile Section Jump Strip */}
        <nav
          aria-label="Jump to dossier section"
          className="lg:hidden flex items-center gap-2 overflow-x-auto pb-2 border-b border-line"
        >
          {outlineItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`shrink-0 px-2.5 py-1 rounded-xs font-mono text-[11px] border transition-colors ${
                  active
                    ? "border-signal text-signal bg-signal-subtle"
                    : "border-line text-paper-dim hover:text-paper"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Sticky Outline Rail (Desktop) */}
        <aside
          aria-label="Case study sections"
          className="hidden lg:block sticky top-24 border-l border-line pl-4"
        >
          <p className="font-mono text-[10px] uppercase tracking-wider text-paper-dim mb-3">
            Dossier Index
          </p>
          <ul className="flex flex-col gap-2">
            {outlineItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={`block font-mono text-xs transition-colors ${
                      active
                        ? "text-signal font-medium"
                        : "text-paper-dim hover:text-paper"
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Main Dossier Column */}
        <article className="min-w-0 max-w-3xl">
          {/* 1. Outcome & Header */}
          <section id="outcome" className="scroll-mt-24">
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-signal uppercase tracking-wider mb-4">
              <span>
                {String(index + 1).padStart(2, "0")} /{" "}
                {String(projects.length).padStart(2, "0")}
              </span>
              <span className="text-paper-dim">·</span>
              <span className="text-paper-dim">{project.category}</span>
              {project.flagship && (
                <>
                  <span className="text-paper-dim">·</span>
                  <span className="px-2 py-0.5 border border-signal/40 bg-signal-subtle rounded-xs text-[10px]">
                    Flagship
                  </span>
                </>
              )}
            </div>

            <h1
              className="font-display text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight text-paper leading-[1.06]"
              style={
                reducedMotion
                  ? undefined
                  : { viewTransitionName: `project-title-${project.slug}` }
              }
            >
              {project.name}
            </h1>

            <p className="text-lg sm:text-xl text-paper-dim mt-5 leading-relaxed">
              {project.outcome}
            </p>

            <div className="flex flex-wrap items-center gap-x-8 gap-y-2 mt-8 pt-6 border-t border-line font-mono text-xs text-paper-dim">
              <span>Year — {project.year}</span>
              <span>Role — {project.role}</span>
            </div>

            <div className="flex flex-wrap gap-2 mt-5">
              {project.stack.map((s) => (
                <span
                  key={s}
                  className="font-mono text-[11px] text-paper-dim px-2.5 py-1 rounded-xs border border-line bg-ink-raised"
                >
                  {s}
                </span>
              ))}
            </div>
          </section>

          {/* 2. Proof Strip & Links (rendered only when proof or links exist) */}
          {(proof || project.links?.repo || project.links?.live || project.links?.demoVideo) && (
            <section
              id="proof"
              className="mt-10 scroll-mt-24 border border-line rounded-sm bg-ink-raised p-4 sm:p-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs">
                  {proof ? (
                    <>
                      <span className="inline-flex items-center gap-1.5 text-paper">
                        <CheckCircle2
                          size={13}
                          className="text-status-ok"
                          aria-hidden="true"
                        />
                        Last commit {formatDaysAgo(proof.pushedAt)} (
                        {proof.pushedAt.slice(0, 10)})
                      </span>
                      {proof.ciConclusion && (
                        <span className="text-paper-dim">
                          · CI{" "}
                          <span
                            className={
                              proof.ciConclusion === "success"
                                ? "text-status-ok"
                                : "text-signal"
                            }
                          >
                            {proof.ciConclusion === "success"
                              ? "passing"
                              : proof.ciConclusion}
                          </span>
                        </span>
                      )}
                      {proof.languages.length > 0 && (
                        <span className="text-paper-dim">
                          · {proof.languages.slice(0, 3).join(", ")}
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="text-paper-dim">
                      Verified source link
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  {project.links?.live && (
                    <a
                      href={project.links.live}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-signal text-ink font-mono text-xs font-medium hover:opacity-90 transition-opacity"
                    >
                      <span>Live URL</span>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  )}
                  {project.links?.repo && (
                    <a
                      href={project.links.repo}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-line-strong text-paper hover:border-signal hover:text-signal font-mono text-xs transition-colors"
                    >
                      <GithubIcon size={13} />
                      <span>Repository</span>
                      <ArrowUpRight size={12} aria-hidden="true" />
                    </a>
                  )}
                  {project.links?.demoVideo && (
                    <a
                      href={project.links.demoVideo}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-line text-paper-dim hover:text-paper font-mono text-xs transition-colors"
                    >
                      <Play size={12} aria-hidden="true" />
                      <span>Demo</span>
                    </a>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* 3. Problem & Constraints */}
          {(project.problem || (project.constraints && project.constraints.length > 0)) && (
            <section id="problem" className="mt-14 scroll-mt-24">
              <h2 className="font-mono text-xs text-signal uppercase tracking-wider mb-4">
                Problem &amp; Constraints
              </h2>
              {project.problem && (
                <p className="text-paper leading-relaxed text-base">
                  {project.problem}
                </p>
              )}
              {project.constraints && project.constraints.length > 0 && (
                <ul className="mt-5 grid gap-2.5">
                  {project.constraints.map((constraint, i) => (
                    <li
                      key={constraint}
                      className="flex items-start gap-3 border border-line rounded-sm px-4 py-3 bg-ink-raised/40 text-sm text-paper-dim"
                    >
                      <span className="font-mono text-[11px] text-signal shrink-0 mt-0.5">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="leading-relaxed">{constraint}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {/* 4. Interactive Architecture Diagram */}
          {project.architecture && (
            <section id="architecture" className="mt-14 scroll-mt-24">
              <h2 className="font-mono text-xs text-signal uppercase tracking-wider mb-4">
                Architecture
              </h2>
              <ArchitectureDiagram
                nodes={project.architecture.nodes}
                edges={project.architecture.edges}
                projectName={project.name}
              />
            </section>
          )}

          {/* 5. Engineering Decisions */}
          {project.decisions && project.decisions.length > 0 && (
            <section id="decisions" className="mt-14 scroll-mt-24">
              <h2 className="font-mono text-xs text-signal uppercase tracking-wider mb-4">
                Key Decisions
              </h2>
              <div className="grid gap-4">
                {project.decisions.map((d) => (
                  <div
                    key={d.choice}
                    className="border border-line rounded-sm p-5 bg-ink-raised/40"
                  >
                    <div className="flex flex-wrap items-baseline gap-2 mb-2">
                      <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-xs bg-signal-subtle border border-signal/40 text-signal">
                        Choice
                      </span>
                      <h3 className="font-display text-lg font-medium text-paper">
                        {d.choice}
                      </h3>
                    </div>
                    <p className="font-mono text-xs text-paper-dim mb-2">
                      Over: {d.over}
                    </p>
                    <p className="text-sm text-paper-dim leading-relaxed">
                      <strong className="text-paper font-medium">Because:</strong>{" "}
                      {d.because}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 6. Incident / What Broke & How It Was Fixed */}
          {project.incident && (
            <section id="incident" className="mt-14 scroll-mt-24">
              <h2 className="font-mono text-xs text-signal uppercase tracking-wider mb-4">
                What Broke &amp; How It Was Fixed
              </h2>
              <div className="border border-line border-l-2 border-l-signal rounded-sm p-5 sm:p-6 bg-ink-raised">
                <div className="flex items-center gap-2 font-mono text-xs text-signal uppercase tracking-wider mb-4">
                  <AlertTriangle size={14} aria-hidden="true" />
                  <span>Incident Postmortem</span>
                </div>
                <dl className="grid gap-4 text-sm">
                  <div>
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-paper-dim mb-1">
                      What broke
                    </dt>
                    <dd className="text-paper leading-relaxed">
                      {project.incident.whatBroke}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-paper-dim mb-1">
                      How it was found
                    </dt>
                    <dd className="text-paper-dim leading-relaxed">
                      {project.incident.howFound}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-paper-dim mb-1">
                      The fix
                    </dt>
                    <dd className="text-paper leading-relaxed">
                      {project.incident.fix}
                    </dd>
                  </div>
                </dl>
              </div>
            </section>
          )}

          {/* 7. Measured Results (only rendered when verified measurements exist) */}
          {project.results && project.results.length > 0 && (
            <section id="results" className="mt-14 scroll-mt-24">
              <h2 className="font-mono text-xs text-signal uppercase tracking-wider mb-4">
                Measured Results
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {project.results.map((r) => (
                  <div
                    key={r.label}
                    className="border border-line rounded-sm p-5 bg-ink-raised"
                  >
                    <p className="font-display text-3xl font-medium text-signal">
                      {r.value}
                    </p>
                    <p className="font-mono text-xs uppercase tracking-wider text-paper mt-1.5">
                      {r.label}
                    </p>
                    <p className="text-xs text-paper-dim mt-2 leading-relaxed">
                      How measured: {r.how}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Legacy narrative context */}
          {project.description && project.description.length > 0 && (
            <section className="mt-14 pt-10 border-t border-line">
              <h2 className="font-mono text-xs text-paper-dim uppercase tracking-wider mb-4">
                System Context
              </h2>
              <div className="flex flex-col gap-5 text-paper-dim leading-relaxed text-sm sm:text-base">
                {project.description.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </section>
          )}

          {/* 8. Next Time */}
          {project.nextTime && project.nextTime.length > 0 && (
            <section id="next-time" className="mt-14 scroll-mt-24">
              <h2 className="font-mono text-xs text-signal uppercase tracking-wider mb-4">
                What I Would Change
              </h2>
              <ul className="flex flex-col gap-2.5">
                {project.nextTime.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm sm:text-base text-paper-dim leading-relaxed"
                  >
                    <span className="text-signal font-mono mt-1" aria-hidden="true">
                      →
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* 9. Next Project */}
          <Link
            to={`/work/${next.slug}`}
            viewTransition={!reducedMotion}
            className="group flex items-center justify-between mt-20 pt-8 border-t border-line"
          >
            <div>
              <p className="font-mono text-[10px] text-paper-dim uppercase tracking-wider mb-1">
                Next system dossier
              </p>
              <p className="font-display text-2xl sm:text-3xl text-paper group-hover:text-signal transition-colors">
                {next.name}
              </p>
            </div>
            <ArrowRight
              size={20}
              aria-hidden="true"
              className="text-paper-dim group-hover:text-signal group-hover:translate-x-1 transition-all"
            />
          </Link>
        </article>
      </div>
    </div>
  );
}
