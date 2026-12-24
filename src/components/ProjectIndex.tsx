import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  LayoutGrid,
  List,
} from "lucide-react";
import { GithubIcon } from "./icons";
import { projects, type Project } from "../data/projects";
import { useMotionPreference } from "../context/MotionContext";
import { formatDaysAgo, getRepoProof } from "../lib/proof";

function CardBlueprintPreview({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  const media = project.media?.[0];
  if (media) {
    return media.kind === "video" ? (
      <video
        src={media.src}
        autoPlay
        loop
        muted
        playsInline
        className="w-full h-44 object-cover border-b border-line"
      />
    ) : (
      <img
        src={media.src}
        alt={media.alt}
        width={640}
        height={360}
        loading="lazy"
        className="w-full h-44 object-cover border-b border-line"
      />
    );
  }

  const nodes = project.architecture?.nodes ?? [];
  const edges = project.architecture?.edges ?? [];

  return (
    <div className="relative h-44 blueprint-grid border-b border-line p-4 flex flex-col justify-between overflow-hidden">
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-paper-dim z-10">
        <span className="inline-flex items-center gap-2">
          <span className="text-signal font-medium">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span>{project.category}</span>
        </span>
        {project.flagship ? (
          <span className="px-2 py-0.5 rounded-xs border border-signal/40 bg-signal-subtle text-signal">
            Flagship
          </span>
        ) : (
          <span>{project.year}</span>
        )}
      </div>

      {nodes.length > 0 && (
        <svg
          viewBox="0 0 100 54"
          className="w-full h-24 overflow-visible my-auto"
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
                y1={from.y * 0.48 + 3}
                x2={to.x}
                y2={to.y * 0.48 + 3}
                stroke="currentColor"
                className="text-signal/50 group-hover:text-signal transition-colors"
                strokeWidth="0.9"
                strokeDasharray="2.2 1.6"
              />
            );
          })}
          {nodes.map((n, idx) => (
            <g key={n.id}>
              <circle
                cx={n.x}
                cy={n.y * 0.48 + 3}
                r="3"
                className={
                  idx === 1
                    ? "fill-signal stroke-signal"
                    : "fill-ink stroke-paper/80 group-hover:stroke-signal transition-colors"
                }
                strokeWidth="0.85"
              />
              <text
                x={n.x}
                y={n.y * 0.48 + 10.5}
                textAnchor="middle"
                fontSize="3.4"
                fontFamily="IBM Plex Mono, monospace"
                className="fill-paper-dim"
              >
                {n.layer}
              </text>
            </g>
          ))}
        </svg>
      )}

      <div className="flex items-center justify-between font-mono text-[10px] text-paper-dim z-10">
        <span>{project.role}</span>
        <span className="group-hover:text-signal transition-colors">
          Topology preview
        </span>
      </div>
    </div>
  );
}

export default function ProjectIndex() {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const { reducedMotion } = useMotionPreference();

  return (
    <div>
      {/* View Switcher */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <p className="font-mono text-xs text-paper-dim">
          Each card links to its interactive architecture dossier and verified source.
        </p>
        <div
          role="group"
          aria-label="Project layout view"
          className="inline-flex items-center border border-line rounded-sm bg-ink-raised p-0.5 shrink-0"
        >
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            aria-pressed={viewMode === "grid"}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xs font-mono text-[11px] transition-colors cursor-pointer ${
              viewMode === "grid"
                ? "bg-signal text-ink font-medium"
                : "text-paper-dim hover:text-paper"
            }`}
          >
            <LayoutGrid size={12} aria-hidden="true" />
            <span>Cards</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            aria-pressed={viewMode === "list"}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xs font-mono text-[11px] transition-colors cursor-pointer ${
              viewMode === "list"
                ? "bg-signal text-ink font-medium"
                : "text-paper-dim hover:text-paper"
            }`}
          >
            <List size={12} aria-hidden="true" />
            <span>Index</span>
          </button>
        </div>
      </div>

      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.map((p, i) => {
            const proof = getRepoProof(p.repoSlug);
            return (
              <article
                key={p.slug}
                className="group flex flex-col border border-line rounded-sm bg-ink-raised/85 hover:border-signal/60 transition-all hover:-translate-y-0.5 overflow-hidden"
              >
                <Link
                  to={`/work/${p.slug}`}
                  viewTransition={!reducedMotion}
                  aria-label={`Inspect ${p.name} visual schematic and case study`}
                  className="block focus:outline-none"
                >
                  <CardBlueprintPreview project={p} index={i} />
                </Link>

                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5">
                  <div>
                    <div className="flex items-baseline justify-between gap-3">
                      <Link
                        to={`/work/${p.slug}`}
                        viewTransition={!reducedMotion}
                        className="font-display text-xl sm:text-2xl font-medium tracking-tight text-paper group-hover:text-signal transition-colors"
                        style={
                          reducedMotion
                            ? undefined
                            : { viewTransitionName: `project-title-${p.slug}` }
                        }
                      >
                        {p.name}
                      </Link>
                      <span className="font-mono text-xs text-paper-dim shrink-0">
                        {p.year}
                      </span>
                    </div>

                    <p className="text-sm text-paper mt-2.5 leading-relaxed">
                      {p.outcome}
                    </p>

                    {p.problem && (
                      <p className="text-xs text-paper-dim mt-2 leading-relaxed line-clamp-2">
                        <span className="font-mono uppercase tracking-wider text-[10px] text-signal mr-1.5">
                          Problem:
                        </span>
                        {p.problem}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {p.stack.map((tech) => (
                        <span
                          key={tech}
                          className="font-mono text-[11px] text-paper-dim px-2 py-0.5 rounded-xs border border-line bg-ink/70"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-line flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <Link
                        to={`/work/${p.slug}`}
                        viewTransition={!reducedMotion}
                        className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-signal hover:underline"
                      >
                        <span>Case Study</span>
                        <ArrowRight size={13} aria-hidden="true" />
                      </Link>

                      {p.links?.live && (
                        <a
                          href={p.links.live}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-xs text-paper hover:text-signal transition-colors"
                        >
                          <span>Live Demo</span>
                          <ArrowUpRight size={12} aria-hidden="true" />
                        </a>
                      )}

                      {p.links?.repo && (
                        <a
                          href={p.links.repo}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 font-mono text-xs text-paper-dim hover:text-paper transition-colors"
                        >
                          <GithubIcon size={12} />
                          <span>Repo</span>
                          <ArrowUpRight size={11} aria-hidden="true" />
                        </a>
                      )}
                    </div>

                    {proof && (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-paper-dim">
                        <CheckCircle2
                          size={12}
                          className="text-status-ok"
                          aria-hidden="true"
                        />
                        <span>{formatDaysAgo(proof.pushedAt)}</span>
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="border-t border-line">
          {projects.map((p, i) => {
            const proof = getRepoProof(p.repoSlug);
            return (
              <article
                key={p.slug}
                className="group border-b border-line py-6 sm:py-7 hover:bg-ink-raised/50 transition-colors px-2 -mx-2 rounded-xs"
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
                        className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-paper group-hover:text-signal transition-colors"
                        style={
                          reducedMotion
                            ? undefined
                            : { viewTransitionName: `project-title-${p.slug}` }
                        }
                      >
                        {p.name}
                      </Link>
                      <span className="font-mono text-xs text-paper-dim">
                        {p.year}
                      </span>
                    </div>

                    <p className="text-sm text-paper-dim mt-2 max-w-2xl leading-relaxed">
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
                      <div className="ml-auto flex items-center gap-4">
                        {proof && (
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-paper-dim">
                            <CheckCircle2
                              size={12}
                              className="text-status-ok"
                              aria-hidden="true"
                            />
                            {formatDaysAgo(proof.pushedAt)}
                          </span>
                        )}
                        {p.links?.live && (
                          <a
                            href={p.links.live}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-xs text-signal hover:underline"
                          >
                            Live <ArrowUpRight size={12} aria-hidden="true" />
                          </a>
                        )}
                        {p.links?.repo && (
                          <a
                            href={p.links.repo}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-xs text-paper hover:text-signal transition-colors"
                          >
                            Repo <ArrowUpRight size={12} aria-hidden="true" />
                          </a>
                        )}
                        <Link
                          to={`/work/${p.slug}`}
                          viewTransition={!reducedMotion}
                          className="inline-flex items-center gap-1 font-mono text-xs text-signal"
                        >
                          Dossier <ArrowRight size={12} aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
