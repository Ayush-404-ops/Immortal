import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { projects, type Project } from "../data/projects";
import { useMotionPreference } from "../context/MotionContext";
import { formatDaysAgo, getRepoProof } from "../lib/proof";

function MiniTopologyPreview({ project }: { project: Project }) {
  const nodes = project.architecture?.nodes ?? [];
  const edges = project.architecture?.edges ?? [];

  return (
    <div className="relative w-full h-full blueprint-grid border border-line-strong rounded-sm p-3 flex flex-col justify-between">
      <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-wider text-paper-dim">
        <span className="text-signal">{project.category}</span>
        <span>{project.year}</span>
      </div>

      {nodes.length > 0 ? (
        <svg
          viewBox="0 0 100 60"
          className="w-full h-20 overflow-visible"
          aria-hidden="true"
        >
          {edges.map((edge) => {
            const from = nodes.find((n) => n.id === edge.from);
            const to = nodes.find((n) => n.id === edge.to);
            if (!from || !to) return null;
            return (
              <line
                key={`${edge.from}-${edge.to}`}
                x1={from.x}
                y1={from.y * 0.56 + 2}
                x2={to.x}
                y2={to.y * 0.56 + 2}
                stroke="rgba(255, 122, 41, 0.55)"
                strokeWidth="0.9"
                strokeDasharray="2 1.5"
              />
            );
          })}
          {nodes.map((n, idx) => (
            <g key={n.id}>
              <circle
                cx={n.x}
                cy={n.y * 0.56 + 2}
                r="3.2"
                fill={idx === 1 ? "#ff7a29" : "#0d0d0d"}
                stroke={idx === 1 ? "#ff7a29" : "#ededed"}
                strokeWidth="0.9"
              />
            </g>
          ))}
        </svg>
      ) : null}

      <div className="flex items-center justify-between font-mono text-[10px] text-paper">
        <span className="truncate">{project.role}</span>
        <span className="text-signal shrink-0">Dossier →</span>
      </div>
    </div>
  );
}

export default function ProjectIndex() {
  const [hovered, setHovered] = useState<number | null>(null);
  const [pos, setPos] = useState({ left: 0, top: 0 });
  const { reducedMotion } = useMotionPreference();

  function handleMouseMove(e: React.MouseEvent) {
    if (reducedMotion) return;
    setPos({
      left: Math.min(e.clientX + 28, window.innerWidth - 280),
      top: Math.max(e.clientY - 96, 80),
    });
  }

  const activeProject = hovered !== null ? projects[hovered] : null;
  const activeMedia = activeProject?.media?.[0];

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHovered(null)}
      className="relative"
    >
      {projects.map((p, i) => {
        const proof = getRepoProof(p.repoSlug);
        return (
          <article
            key={p.slug}
            onMouseEnter={() => setHovered(i)}
            className="group relative border-b border-line first:border-t py-6 sm:py-8 transition-colors hover:bg-ink-raised/40"
          >
            <div className="flex flex-col md:flex-row md:items-baseline gap-4 md:gap-8">
              <div className="flex items-center gap-3 shrink-0 md:w-36">
                <span className="font-mono text-xs text-paper-dim tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {p.flagship ? (
                  <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-xs border border-signal/40 bg-signal-subtle text-signal">
                    Flagship
                  </span>
                ) : (
                  <span className="font-mono text-[10px] uppercase tracking-wider text-paper-dim">
                    {p.category}
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <Link
                    to={`/work/${p.slug}`}
                    viewTransition={!reducedMotion}
                    className="font-display text-2xl sm:text-4xl md:text-5xl font-medium tracking-tight text-paper group-hover:text-signal transition-colors duration-200 inline-flex items-baseline gap-3"
                    style={
                      reducedMotion
                        ? undefined
                        : { viewTransitionName: `project-title-${p.slug}` }
                    }
                  >
                    <span>{p.name}</span>
                    <ArrowRight
                      size={20}
                      aria-hidden="true"
                      className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-signal hidden sm:inline"
                    />
                  </Link>

                  <span className="font-mono text-xs text-paper-dim shrink-0">
                    {p.year}
                  </span>
                </div>

                <p className="text-sm sm:text-base text-paper-dim mt-2.5 max-w-2xl leading-relaxed">
                  {p.outcome}
                </p>

                <div className="flex flex-wrap items-center gap-2 mt-4">
                  {p.stack.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="font-mono text-[11px] text-paper-dim px-2 py-0.5 rounded-xs border border-line bg-ink-raised"
                    >
                      {tech}
                    </span>
                  ))}

                  <div className="ml-auto flex flex-wrap items-center gap-4 pt-1 sm:pt-0">
                    {proof && (
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-paper-dim">
                        <CheckCircle2
                          size={12}
                          className="text-status-ok"
                          aria-hidden="true"
                        />
                        Last push {formatDaysAgo(proof.pushedAt)}
                      </span>
                    )}

                    {p.links?.live && (
                      <a
                        href={p.links.live}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-xs text-signal hover:underline"
                      >
                        Live
                        <ArrowUpRight size={12} aria-hidden="true" />
                      </a>
                    )}

                    {p.links?.repo && (
                      <a
                        href={p.links.repo}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-xs text-paper hover:text-signal transition-colors"
                      >
                        Repo
                        <ArrowUpRight size={12} aria-hidden="true" />
                      </a>
                    )}

                    <Link
                      to={`/work/${p.slug}`}
                      viewTransition={!reducedMotion}
                      className="inline-flex items-center gap-1 font-mono text-xs text-paper-dim group-hover:text-signal transition-colors"
                    >
                      Dossier
                      <ArrowRight size={12} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </article>
        );
      })}

      {/* Floating blueprint / media preview tile — fine pointer desktop only */}
      {!reducedMotion && activeProject && (
        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none fixed w-64 h-40 z-30 shadow-2xl transition-opacity duration-150"
          style={{
            left: pos.left,
            top: pos.top,
          }}
        >
          {activeMedia ? (
            activeMedia.kind === "video" ? (
              <video
                src={activeMedia.src}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover rounded-sm border border-line-strong"
              />
            ) : (
              <img
                src={activeMedia.src}
                alt={activeMedia.alt}
                width={256}
                height={160}
                loading="lazy"
                className="w-full h-full object-cover rounded-sm border border-line-strong"
              />
            )
          ) : (
            <MiniTopologyPreview project={activeProject} />
          )}
        </div>
      )}
    </div>
  );
}
