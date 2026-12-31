import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Layers,
  Terminal,
  X,
} from "lucide-react";
import ArchitectureDiagram from "./ArchitectureDiagram";
import { GithubIcon } from "./icons";
import { projects, type Project } from "../data/projects";
import { useMotionPreference } from "../context/MotionContext";
import { runViewTransition } from "../lib/viewTransition";

const ACCENTS = [
  "var(--color-orange)",
  "var(--color-butter)",
  "var(--color-mint)",
  "var(--color-sky)",
  "var(--color-pink)",
] as const;

function ProjectLinks({ project }: { project: Project }) {
  if (!project.links?.repo && !project.links?.live) return null;
  return (
    <div className="flex flex-wrap gap-2.5">
      {project.links.live && (
        <a
          href={project.links.live}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border-2 border-edge bg-signal px-3.5 py-1.5 font-mono text-xs font-bold text-cocoa transition-transform hover:-translate-y-0.5"
        >
          Live Demo <ArrowUpRight size={13} aria-hidden="true" />
        </a>
      )}
      {project.links.repo && (
        <a
          href={project.links.repo}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border-2 border-edge bg-ink px-3.5 py-1.5 font-mono text-xs font-semibold text-paper transition-transform hover:-translate-y-0.5 hover:bg-ink-surface"
        >
          <GithubIcon size={13} aria-hidden="true" /> Source Code
        </a>
      )}
    </div>
  );
}

/* ============================================================================
 * OPTION 1: Interactive Case Study Tabs + Live Architecture Blueprint
 * ========================================================================== */
export function WorkCaseStudyTabs() {
  const [activeIdx, setActiveIdx] = useState(0);
  const project = projects[activeIdx] ?? projects[0];
  const accent = ACCENTS[activeIdx % ACCENTS.length];
  const keyDecision = project.decisions?.[0];

  return (
    <div className="space-y-5">
      {/* Selector Rail */}
      <div
        role="tablist"
        aria-label="Select project case study"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3"
      >
        {projects.map((p, idx) => {
          const isActive = idx === activeIdx;
          const tabAccent = ACCENTS[idx % ACCENTS.length];
          return (
            <button
              key={p.slug}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveIdx(idx)}
              className={`rounded-xl border-2 border-edge p-3.5 text-left transition-all duration-150 cursor-pointer flex items-center gap-3 ${
                isActive
                  ? "bg-ink-surface -translate-y-0.5 shadow-[4px_4px_0_var(--tab-accent)]"
                  : "bg-ink-raised hover:bg-ink-surface/80"
              }`}
              style={{ ["--tab-accent" as string]: tabAccent } as CSSProperties}
            >
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-edge font-mono text-xs font-bold text-cocoa"
                style={{ backgroundColor: tabAccent }}
              >
                {String(idx + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0">
                <span className="block font-display text-sm font-bold text-paper truncate">
                  {p.name}
                </span>
                <span className="block font-mono text-[10px] text-paper-dim truncate">
                  {p.category}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Focused Split Showcase */}
      <div
        className="nb-card p-5 sm:p-7 space-y-6"
        style={{ ["--accent" as string]: accent } as CSSProperties}
      >
        <div className="grid grid-cols-1 md:grid-cols-[1.15fr_1fr] gap-6 items-start">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span
                className="nb-pill"
                style={{ ["--pill-bg" as string]: accent } as CSSProperties}
              >
                {project.category}
              </span>
              <span className="text-paper-dim">
                {project.role} · {project.year}
              </span>
            </div>

            <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-paper">
              {project.name}
            </h3>

            <p className="text-sm sm:text-base text-paper leading-relaxed">
              {project.outcome}
            </p>

            <div className="flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-edge bg-ink px-2.5 py-1 font-mono text-[11px] text-paper"
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="pt-1">
              <ProjectLinks project={project} />
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {project.problem && (
              <div className="rounded-xl border border-line bg-ink p-3.5 text-xs text-paper-dim leading-relaxed">
                <span className="font-mono uppercase tracking-wider text-[10px] text-signal block mb-1">
                  Problem
                </span>
                {project.problem}
              </div>
            )}

            {keyDecision && (
              <div className="rounded-xl border border-line bg-ink p-3.5 text-xs leading-relaxed">
                <span className="font-mono uppercase tracking-wider text-[10px] text-paper-dim block mb-1">
                  Key Decision
                </span>
                <p className="font-semibold text-paper">{keyDecision.choice}</p>
                <p className="text-paper-dim mt-1">{keyDecision.because}</p>
              </div>
            )}
          </div>
        </div>

        {/* Full-width Live Architecture Diagram */}
        {project.architecture && (
          <div className="pt-2 border-t border-line">
            <ArchitectureDiagram
              key={project.slug}
              nodes={project.architecture.nodes}
              edges={project.architecture.edges}
              projectName={project.name}
            />
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * OPTION 2: 2x2 Blueprint Bento Grid + Expandable Inspector Drawer
 * ========================================================================== */
export function WorkBlueprintGrid() {
  const [selectedSlug, setSelectedSlug] = useState<string>(projects[0]?.slug ?? "");
  const selectedIdx = Math.max(
    0,
    projects.findIndex((p) => p.slug === selectedSlug)
  );
  const selected = projects[selectedIdx] ?? projects[0];
  const selectedAccent = ACCENTS[selectedIdx % ACCENTS.length];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {projects.map((p, idx) => {
          const isSelected = p.slug === selected.slug;
          const accent = ACCENTS[idx % ACCENTS.length];
          return (
            <button
              key={p.slug}
              type="button"
              onClick={() => setSelectedSlug(p.slug)}
              className={`nb-card p-5 sm:p-6 text-left flex flex-col justify-between gap-4 transition-all duration-150 cursor-pointer ${
                isSelected
                  ? "-translate-y-1 bg-ink-surface"
                  : "hover:-translate-y-0.5 hover:bg-ink-surface/70"
              }`}
              style={{ ["--accent" as string]: accent } as CSSProperties}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-edge font-mono text-xs font-bold text-cocoa"
                      style={{ backgroundColor: accent }}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-paper-dim">
                      {p.category}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-paper-dim">
                    {p.year}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-paper">
                    {p.name}
                  </h3>
                  <p className="text-sm text-paper-dim mt-1.5 leading-relaxed">
                    {p.outcome}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line">
                <div className="flex flex-wrap gap-1.5">
                  {p.stack.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-line bg-ink px-2 py-0.5 font-mono text-[10px] text-paper"
                    >
                      {tech}
                    </span>
                  ))}
                  {p.stack.length > 4 && (
                    <span className="font-mono text-[10px] text-paper-dim self-center">
                      +{p.stack.length - 4}
                    </span>
                  )}
                </div>
                <span className="font-mono text-[11px] text-signal font-semibold">
                  {isSelected ? "Inspecting ●" : "Inspect →"}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Inline Detail Drawer */}
      <div
        className="nb-card p-5 sm:p-6 font-mono text-xs space-y-4"
        style={{ ["--accent" as string]: selectedAccent } as CSSProperties}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
          <div className="flex items-center gap-2 text-paper">
            <Terminal size={14} className="text-signal" aria-hidden="true" />
            <span className="font-bold">project.inspect(&quot;{selected.slug}&quot;)</span>
          </div>
          <ProjectLinks project={selected} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-body text-xs sm:text-sm leading-relaxed">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-signal mb-1">
              Problem
            </p>
            <p className="text-paper-dim">
              {selected.problem ?? selected.outcome}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-signal mb-1">
              Key Decision
            </p>
            <p className="text-paper font-semibold">
              {selected.decisions?.[0]?.choice ?? "End-to-end verified build"}
            </p>
            <p className="text-paper-dim mt-1">
              {selected.decisions?.[0]?.because ?? ""}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-signal mb-1">
              Constraints
            </p>
            <ul className="space-y-1 text-paper-dim list-disc pl-4">
              {(selected.constraints ?? []).slice(0, 3).map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * OPTION 3 (Upgraded Phase 4): Detached Editorial Index Rows + View Transitions
 * ========================================================================== */
function getSlugFromHash(): string | null {
  if (typeof window === "undefined") return null;
  const hash = window.location.hash;
  if (hash.startsWith("#work-")) {
    const slug = hash.slice("#work-".length);
    if (projects.some((p) => p.slug === slug)) return slug;
  }
  return null;
}

function ProjectCover({
  project,
  index,
  compact = false,
}: {
  project: Project;
  index: number;
  compact?: boolean;
}) {
  if (project.coverImage) {
    return (
      <img
        src={project.coverImage}
        alt={compact ? "" : project.coverAlt ?? `${project.name} screenshot`}
        className={`w-full object-cover rounded-lg border border-line ${
          compact ? "h-28" : "h-44 sm:h-52"
        }`}
        loading="lazy"
      />
    );
  }

  const num = String(index + 1).padStart(2, "0");
  const nodeCount = project.architecture?.nodes.length ?? 0;

  return (
    <div
      aria-hidden="true"
      className={`relative w-full overflow-hidden rounded-lg border border-line bg-ink flex items-end justify-between p-4 ${
        compact ? "h-28" : "h-36 sm:h-44"
      }`}
    >
      {/* Blueprint dot texture */}
      <div
        className="absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            "radial-gradient(var(--color-line-strong) 1px, transparent 1px)",
          backgroundSize: "14px 14px",
        }}
      />
      {/* Abstract architectural node lines & circular nodes */}
      {project.architecture && (
        <>
          <svg
            viewBox="0 0 100 60"
            className="absolute inset-0 w-full h-full opacity-55"
            preserveAspectRatio="none"
            fill="none"
          >
            {project.architecture.edges.map((edge, i) => {
              const from = project.architecture?.nodes.find((n) => n.id === edge.from);
              const to = project.architecture?.nodes.find((n) => n.id === edge.to);
              if (!from || !to) return null;
              return (
                <line
                  key={`${edge.from}-${edge.to}-${i}`}
                  x1={from.x}
                  y1={from.y * 0.6}
                  x2={to.x}
                  y2={to.y * 0.6}
                  stroke="var(--color-orange)"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}
          </svg>
          {project.architecture.nodes.map((node) => (
            <span
              key={node.id}
              className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange"
              style={{
                left: `${node.x}%`,
                top: `${node.y}%`,
              }}
            />
          ))}
        </>
      )}
      <span className="relative z-10 font-mono text-[10px] uppercase tracking-[0.2em] text-paper-dim">
        {project.category}
        {nodeCount > 0 ? ` · ${nodeCount} nodes` : ""}
      </span>
      <span className="relative z-10 font-display text-4xl sm:text-5xl font-black leading-none text-orange/35">
        {num}
      </span>
    </div>
  );
}

export function WorkEditorialIndex() {
  const { reducedMotion } = useMotionPreference();
  const [selectedSlug, setSelectedSlug] = useState<string | null>(getSlugFromHash);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const lastTriggerSlugRef = useRef<string | null>(null);
  const detailHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const rowButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  function movePreview(clientX: number, clientY: number) {
    const el = previewRef.current;
    if (!el) return;
    const offsetX = 24;
    const maxX = window.innerWidth - 312;
    const x = Math.min(maxX, Math.max(16, clientX + offsetX));
    const y = Math.min(window.innerHeight - 240, Math.max(88, clientY - 70));
    el.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
  }

  function showPreviewAtElement(idx: number, el: HTMLElement) {
    setHoveredIdx(idx);
    const rect = el.getBoundingClientRect();
    const x = Math.min(window.innerWidth - 312, rect.right - 320);
    const y = Math.min(window.innerHeight - 240, Math.max(88, rect.top - 18));
    requestAnimationFrame(() => {
      if (previewRef.current) {
        previewRef.current.style.transform = `translate3d(${Math.round(Math.max(16, x))}px, ${Math.round(y)}px, 0)`;
      }
    });
  }

  // Sync deep links & browser back/forward button
  useEffect(() => {
    function handleHashOrPop() {
      const nextSlug = getSlugFromHash();
      runViewTransition(() => {
        setSelectedSlug(nextSlug);
      }, reducedMotion);
    }

    window.addEventListener("hashchange", handleHashOrPop);
    window.addEventListener("popstate", handleHashOrPop);
    return () => {
      window.removeEventListener("hashchange", handleHashOrPop);
      window.removeEventListener("popstate", handleHashOrPop);
    };
  }, [reducedMotion]);

  // Move focus to detail heading on open
  useEffect(() => {
    if (selectedSlug) {
      detailHeadingRef.current?.focus({ preventScroll: true });
    }
  }, [selectedSlug]);

  // Escape key closes expanded project view
  useEffect(() => {
    if (!selectedSlug) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        closeProject();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function openProject(slug: string, updateHistory = true) {
    lastTriggerSlugRef.current = slug;
    runViewTransition(() => {
      setSelectedSlug(slug);
    }, reducedMotion);
    if (updateHistory) {
      window.history.pushState(null, "", `#work-${slug}`);
    }
    requestAnimationFrame(() => {
      document.getElementById("work")?.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
    });
  }

  function closeProject() {
    const returnSlug = lastTriggerSlugRef.current ?? selectedSlug;
    runViewTransition(() => {
      setSelectedSlug(null);
    }, reducedMotion);
    if (window.location.hash.startsWith("#work-")) {
      window.history.pushState(null, "", "#work");
    }
    if (returnSlug) {
      requestAnimationFrame(() => {
        rowButtonRefs.current[returnSlug]?.focus({ preventScroll: true });
      });
    }
  }

  const activeIdx = selectedSlug
    ? projects.findIndex((p) => p.slug === selectedSlug)
    : -1;
  const activeProject = activeIdx >= 0 ? projects[activeIdx] : null;

  if (activeProject) {
    const prevProject = projects[(activeIdx - 1 + projects.length) % projects.length];
    const nextProject = projects[(activeIdx + 1) % projects.length];

    return (
      <article
        key={activeProject.slug}
        aria-label={`${activeProject.name} case study`}
        className="nb-card project-view-enter p-6 sm:p-9 space-y-7"
        style={{ ["--accent" as string]: "var(--color-orange)" } as CSSProperties}
      >
        {/* Top controls bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <button
            type="button"
            onClick={closeProject}
            className="inline-flex items-center gap-2 rounded-full border border-edge bg-ink px-4 py-1.5 font-mono text-xs font-semibold text-paper hover:bg-ink-surface transition-colors cursor-pointer"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>All projects</span>
          </button>

          <div className="flex items-center gap-2 font-mono text-xs text-paper-dim">
            <span className="text-signal font-bold">
              {String(activeIdx + 1).padStart(2, "0")}
            </span>
            <span>/</span>
            <span>{String(projects.length).padStart(2, "0")}</span>
            <button
              type="button"
              onClick={closeProject}
              aria-label="Close project case study"
              className="ml-2 grid h-8 w-8 place-items-center rounded-full border border-line text-paper-dim hover:text-paper hover:border-edge transition-colors cursor-pointer"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Project header with view-transition-name */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <span
              className="nb-pill"
              style={{ ["--pill-bg" as string]: "var(--color-orange)" } as CSSProperties}
            >
              {activeProject.category}
            </span>
            <span className="text-paper-dim">
              {activeProject.role} · {activeProject.year}
            </span>
          </div>

          <h3
            ref={detailHeadingRef}
            tabIndex={-1}
            className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-paper leading-[0.98] outline-none"
          >
            {activeProject.name}
          </h3>

          <p className="text-base sm:text-lg text-paper-dim leading-relaxed max-w-2xl">
            {activeProject.outcome}
          </p>
        </div>

        {/* Cover visual (real screenshot if provided, else abstract architectural cover) */}
        <ProjectCover project={activeProject} index={activeIdx} />

        {/* Case study grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm leading-relaxed">
          {activeProject.problem && (
            <div className="rounded-xl border border-line bg-ink p-5 space-y-2">
              <p className="font-mono text-[10px] uppercase tracking-widest text-signal font-bold">
                Problem
              </p>
              <p className="text-paper-dim">{activeProject.problem}</p>
            </div>
          )}

          {activeProject.decisions?.[0] && (
            <div className="rounded-xl border border-line bg-ink p-5 space-y-2">
              <p className="font-mono text-[10px] uppercase tracking-widest text-signal font-bold">
                Key Decision
              </p>
              <p className="font-semibold text-paper">
                {activeProject.decisions[0].choice}
              </p>
              <p className="text-paper-dim">{activeProject.decisions[0].because}</p>
            </div>
          )}
        </div>

        {/* Interactive architecture schematic when available */}
        {activeProject.architecture && (
          <ArchitectureDiagram
            nodes={activeProject.architecture.nodes}
            edges={activeProject.architecture.edges}
            projectName={activeProject.name}
          />
        )}

        {/* Stack & links */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-line">
          <div className="flex flex-wrap gap-1.5">
            {activeProject.stack.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-line bg-ink px-2.5 py-1 font-mono text-[11px] text-paper"
              >
                {tech}
              </span>
            ))}
          </div>
          <ProjectLinks project={activeProject} />
        </div>

        {/* Previous / Next project navigation */}
        <nav
          aria-label="Project navigation"
          className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-line"
        >
          <button
            type="button"
            onClick={() => openProject(prevProject.slug)}
            className="flex items-center gap-3 rounded-xl border border-line bg-ink px-4 py-3 text-left hover:border-signal transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} className="text-signal shrink-0" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-paper-dim">
                Previous
              </span>
              <span className="block font-display font-bold text-paper truncate">
                {prevProject.name}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => openProject(nextProject.slug)}
            className="flex items-center justify-end gap-3 rounded-xl border border-line bg-ink px-4 py-3 text-right hover:border-signal transition-colors cursor-pointer"
          >
            <span className="min-w-0">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-paper-dim">
                Next
              </span>
              <span className="block font-display font-bold text-paper truncate">
                {nextProject.name}
              </span>
            </span>
            <ArrowRight size={16} className="text-signal shrink-0" aria-hidden="true" />
          </button>
        </nav>
      </article>
    );
  }

  const hoveredProject = hoveredIdx !== null ? projects[hoveredIdx] : null;

  return (
    <div
      className="space-y-4 relative"
      onMouseLeave={() => setHoveredIdx(null)}
    >
      {/* Floating hover/focus preview card (desktop fine-pointer only, decorative) */}
      {hoveredProject && hoveredIdx !== null && (
        <div
          ref={previewRef}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-30 hidden lg:block w-72 rounded-xl border border-edge bg-ink-raised p-3 shadow-2xl transition-opacity duration-150"
        >
          <ProjectCover project={hoveredProject} index={hoveredIdx} compact />
          <div className="mt-2.5 space-y-1.5">
            <p className="font-display text-sm font-bold text-paper leading-tight">
              {hoveredProject.name}
            </p>
            <p className="text-[11px] text-paper-dim leading-snug line-clamp-2">
              {hoveredProject.outcome}
            </p>
            <div className="flex flex-wrap gap-1 pt-0.5">
              {hoveredProject.stack.slice(0, 3).map((tech) => (
                <span
                  key={tech}
                  className="rounded border border-line bg-ink px-1.5 py-0.5 font-mono text-[9px] text-paper"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Column Header */}
      <div className="hidden md:grid grid-cols-[64px_1.65fr_0.95fr_72px_48px] gap-4 px-6 py-2 font-mono text-[10px] uppercase tracking-widest text-paper-dim">
        <span>No.</span>
        <span>Project</span>
        <span>Category</span>
        <span>Year</span>
        <span className="text-right">Open</span>
      </div>

      {projects.map((p, idx) => {
        const accent = ACCENTS[idx % ACCENTS.length];
        return (
          <article
            key={p.slug}
            id={`work-${p.slug}`}
            className={`scroll-section nb-card nb-card--lift overflow-hidden ${
              idx % 2 === 0 ? "work-row-left" : "work-row-right"
            }`}
            style={{ ["--accent" as string]: accent } as CSSProperties}
          >
            <button
              ref={(el) => {
                rowButtonRefs.current[p.slug] = el;
              }}
              type="button"
              onClick={() => openProject(p.slug)}
              onMouseEnter={(e) => {
                if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
                  setHoveredIdx(idx);
                  movePreview(e.clientX, e.clientY);
                }
              }}
              onMouseMove={(e) => {
                if (hoveredIdx === idx) movePreview(e.clientX, e.clientY);
              }}
              onFocus={(e) => {
                if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
                  showPreviewAtElement(idx, e.currentTarget);
                }
              }}
              onBlur={() => setHoveredIdx(null)}
              className="w-full px-5 sm:px-6 py-5 sm:py-6 text-left grid grid-cols-[36px_1fr_36px] md:grid-cols-[64px_1.65fr_0.95fr_72px_48px] gap-3 md:gap-4 items-center transition-colors hover:bg-ink-surface cursor-pointer group"
            >
              <span className="font-mono text-xs font-bold text-signal">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <span className="block font-display text-lg sm:text-xl lg:text-2xl font-bold leading-snug text-paper break-words group-hover:text-signal transition-colors">
                  {p.name}
                </span>
                <span className="block md:hidden font-mono text-[11px] text-paper-dim mt-1">
                  {p.category} · {p.year}
                </span>
              </div>
              <span className="hidden md:block font-mono text-xs text-paper-dim">
                {p.category}
              </span>
              <span className="hidden md:block font-mono text-xs text-paper-dim">
                {p.year}
              </span>
              <span className="flex justify-end">
                <span className="grid h-9 w-9 place-items-center rounded-full border border-edge text-paper transition-all duration-200 group-hover:bg-orange group-hover:text-cocoa group-hover:border-orange">
                  <ArrowRight size={15} aria-hidden="true" />
                </span>
              </span>
            </button>
          </article>
        );
      })}
    </div>
  );
}

/* ============================================================================
 * OPTION 4: Blueprint Card Deck Carousel (Step-through Spec Cards)
 * ========================================================================== */
export function WorkBlueprintDeck() {
  const [index, setIndex] = useState(0);
  const project = projects[index] ?? projects[0];
  const nextProject = projects[(index + 1) % projects.length];
  const accent = ACCENTS[index % ACCENTS.length];
  const nextAccent = ACCENTS[(index + 1) % ACCENTS.length];

  function go(delta: number) {
    setIndex((prev) => (prev + delta + projects.length) % projects.length);
  }

  return (
    <div className="space-y-5">
      {/* Deck Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 font-mono text-xs text-paper-dim">
          <Layers size={14} className="text-signal" aria-hidden="true" />
          <span>
            CARD <span className="text-paper font-bold">{String(index + 1).padStart(2, "0")}</span> /{" "}
            {String(projects.length).padStart(2, "0")}
          </span>
          <div className="flex gap-1.5 ml-3">
            {projects.map((p, i) => (
              <button
                key={p.slug}
                type="button"
                aria-label={`View ${p.name}`}
                onClick={() => setIndex(i)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  i === index ? "w-6 bg-signal" : "w-2 bg-line-strong hover:bg-paper-dim"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous project"
            className="grid h-9 w-9 place-items-center rounded-full border-2 border-edge bg-ink-raised text-paper hover:bg-ink-surface cursor-pointer"
          >
            <ArrowLeft size={16} />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next project"
            className="grid h-9 w-9 place-items-center rounded-full border-2 border-edge bg-signal text-cocoa hover:-translate-y-0.5 transition-transform cursor-pointer"
          >
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* Main Card + Next Card Peek */}
      <div className="grid grid-cols-1 md:grid-cols-[1.75fr_0.95fr] gap-5 items-stretch">
        <article
          className="nb-card p-6 sm:p-8 flex flex-col justify-between gap-6"
          style={{ ["--accent" as string]: accent } as CSSProperties}
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="nb-pill"
                style={{ ["--pill-bg" as string]: accent } as CSSProperties}
              >
                {project.category}
              </span>
              <span className="font-mono text-xs text-paper-dim">
                {project.role} · {project.year}
              </span>
            </div>

            <h3 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-paper">
              {project.name}
            </h3>

            <p className="text-base text-paper-dim leading-relaxed max-w-xl">
              {project.outcome}
            </p>

            {project.decisions?.[0] && (
              <div className="rounded-xl border border-line bg-ink p-4 text-xs sm:text-sm leading-relaxed">
                <span className="font-mono text-[10px] uppercase tracking-wider text-signal block mb-1">
                  The decision that mattered
                </span>
                <p className="font-semibold text-paper">
                  {project.decisions[0].choice}
                </p>
                <p className="text-paper-dim mt-1">
                  {project.decisions[0].because}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-line">
            <div className="flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-edge bg-ink px-2.5 py-1 font-mono text-[11px] text-paper"
                >
                  {tech}
                </span>
              ))}
            </div>
            <ProjectLinks project={project} />
          </div>
        </article>

        {/* Next Card Peek */}
        <button
          type="button"
          onClick={() => go(1)}
          className="hidden md:flex flex-col justify-between rounded-2xl border-2 border-dashed border-line-strong bg-ink-raised/45 p-6 text-left hover:border-signal hover:bg-ink-surface/50 transition-all cursor-pointer"
        >
          <div className="space-y-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-paper-dim">
              Up Next →
            </span>
            <p className="font-display text-2xl font-bold text-paper">
              {nextProject.name}
            </p>
            <p className="font-mono text-xs text-paper-dim">
              {nextProject.category} · {nextProject.year}
            </p>
          </div>
          <div className="flex items-center justify-between pt-4 border-t border-line">
            <span className="text-xs text-paper-dim line-clamp-2 pr-3">
              {nextProject.outcome}
            </span>
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-edge font-mono text-xs font-bold text-cocoa"
              style={{ backgroundColor: nextAccent }}
            >
              {String(((index + 1) % projects.length) + 1).padStart(2, "0")}
            </span>
          </div>
        </button>
      </div>
    </div>
  );
}
