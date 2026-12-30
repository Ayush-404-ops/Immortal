import { useState, type CSSProperties } from "react";
import { ArrowUpRight, GitBranch, ShieldCheck, Activity, Calendar } from "lucide-react";
import { GithubIcon } from "./icons";
import { projects, type Project } from "../data/projects";

const ACCENTS = [
  "var(--color-orange)",
  "var(--color-butter)",
  "var(--color-mint)",
  "var(--color-sky)",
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

/**
 * Bespoke geometric domain artwork for each project (pure SVG + CSS, zero external assets).
 */
function ProjectArt({ slug, accent, index }: { slug: string; accent: string; index: number }) {
  const num = String(index + 1).padStart(2, "0");

  return (
    <div className="relative h-full min-h-[220px] rounded-xl border-2 border-edge bg-ink overflow-hidden flex items-center justify-center p-6">
      {/* Subtle blueprint dot matrix inside poster */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(var(--color-line-strong) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      />

      {/* Giant background index */}
      <span
        aria-hidden="true"
        className="absolute -bottom-6 -right-3 font-display text-[120px] font-black leading-none select-none opacity-10"
        style={{ color: accent }}
      >
        {num}
      </span>

      {/* Domain-specific geometric visual */}
      <div className="relative z-10 w-full flex flex-col items-center justify-center gap-4">
        {slug.includes("indievault") && (
          <div className="flex flex-col items-center gap-3 w-full max-w-[260px]">
            <div className="flex items-center justify-between w-full font-mono text-[10px] text-paper-dim">
              <span>RBAC // GATEWAY</span>
              <span style={{ color: accent }}>● ENFORCED</span>
            </div>
            <div className="w-full rounded-lg border-2 border-edge bg-ink-raised p-3 space-y-2">
              {["Player", "Developer", "Admin"].map((role, i) => (
                <div key={role} className="flex items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-paper flex items-center gap-1.5">
                    <ShieldCheck size={13} style={{ color: accent }} aria-hidden="true" />
                    {role}
                  </span>
                  <span
                    className="h-2 rounded-full"
                    style={{
                      width: `${40 + i * 24}%`,
                      backgroundColor: accent,
                      opacity: 0.35 + i * 0.3,
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 w-full font-mono text-[10px]">
              <div className="rounded border border-line bg-ink-raised px-2 py-1.5 text-center text-paper">
                MySQL · 7+ tables
              </div>
              <div className="rounded border border-line bg-ink-raised px-2 py-1.5 text-center text-paper">
                MongoDB · Logs
              </div>
            </div>
          </div>
        )}

        {slug.includes("smartcontainer") && (
          <div className="flex flex-col items-center gap-3 w-full max-w-[260px]">
            <div className="flex items-center justify-between w-full font-mono text-[10px] text-paper-dim">
              <span>INFERENCE // LIVE</span>
              <span style={{ color: accent }}>XGBoost</span>
            </div>
            <svg viewBox="0 0 220 84" className="w-full h-20" fill="none" aria-hidden="true">
              <path
                d="M0 68 L28 60 L54 64 L82 40 L108 46 L136 20 L164 34 L190 12 L220 22"
                stroke={accent}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M0 68 L28 60 L54 64 L82 40 L108 46 L136 20 L164 34 L190 12 L220 22 L220 84 L0 84 Z"
                fill={accent}
                fillOpacity="0.14"
              />
              <circle cx="136" cy="20" r="4" fill="var(--color-ink)" stroke={accent} strokeWidth="2" />
              <circle cx="190" cy="12" r="4" fill={accent} />
            </svg>
            <div className="w-full flex items-center justify-between rounded-lg border border-line bg-ink-raised px-3 py-1.5 font-mono text-[11px]">
              <span className="text-paper-dim flex items-center gap-1.5">
                <Activity size={13} style={{ color: accent }} aria-hidden="true" />
                Risk Score
              </span>
              <span className="font-bold" style={{ color: accent }}>
                0.84 · HIGH
              </span>
            </div>
          </div>
        )}

        {(slug.includes("pr-review") || slug.includes("github")) && (
          <div className="flex flex-col gap-2 w-full max-w-[260px] font-mono text-[10px]">
            <div className="flex items-center justify-between text-paper-dim">
              <span className="flex items-center gap-1.5">
                <GitBranch size={13} style={{ color: accent }} aria-hidden="true" />
                PR #42 · review-bot
              </span>
              <span style={{ color: accent }}>✓ PASSED</span>
            </div>
            <div className="rounded-lg border-2 border-edge bg-ink-raised p-3 space-y-1.5">
              <p className="text-status-ok">+ validateRole(req.user, &quot;admin&quot;)</p>
              <p className="text-pink">- skipAuthCheck()</p>
              <div className="pt-1.5 mt-1.5 border-t border-line text-paper-dim">
                <span style={{ color: accent }}>bot:</span> Enforced server-side guard before mutation.
              </div>
            </div>
          </div>
        )}

        {slug.includes("doctor") && (
          <div className="flex flex-col gap-2.5 w-full max-w-[260px] font-mono text-[10px]">
            <div className="flex items-center justify-between text-paper-dim">
              <span className="flex items-center gap-1.5">
                <Calendar size={13} style={{ color: accent }} aria-hidden="true" />
                SLOT // MATRIX
              </span>
              <span style={{ color: accent }}>● BOOKED</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 w-full">
              {["09:00", "09:30", "10:00", "10:30", "11:00", "11:30"].map((slot, i) => (
                <div
                  key={slot}
                  className="rounded border px-2 py-2 text-center font-bold"
                  style={
                    i === 2 || i === 4
                      ? {
                          borderColor: accent,
                          backgroundColor: `color-mix(in srgb, ${accent} 18%, transparent)`,
                          color: accent,
                        }
                      : {
                          borderColor: "var(--color-line)",
                          backgroundColor: "var(--color-ink-raised)",
                          color: "var(--color-paper-dim)",
                        }
                  }
                >
                  {slot}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * OPTION 5: Horizontal Expanding Stripes (Flex Accordion Panels)
 * ========================================================================== */
export function WorkExpandingStripes() {
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <div className="flex flex-col lg:flex-row gap-3 lg:h-[430px]">
      {projects.map((p, idx) => {
        const isActive = idx === activeIdx;
        const accent = ACCENTS[idx % ACCENTS.length];
        const num = String(idx + 1).padStart(2, "0");

        return (
          <div
            key={p.slug}
            onClick={() => setActiveIdx(idx)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setActiveIdx(idx);
              }
            }}
            role="button"
            tabIndex={0}
            aria-expanded={isActive}
            className={`relative rounded-2xl border-2 border-edge overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer flex ${
              isActive
                ? "lg:flex-[5.2] bg-ink-raised shadow-[6px_6px_0_var(--stripe-accent)]"
                : "lg:flex-[0.72] bg-ink hover:bg-ink-surface/70"
            }`}
            style={{ ["--stripe-accent" as string]: accent } as CSSProperties}
          >
            {/* Collapsed vertical spine */}
            {!isActive && (
              <div className="w-full h-full flex lg:flex-col items-center justify-between p-4 lg:py-6 lg:px-2 gap-3">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-edge font-mono text-xs font-bold text-cocoa"
                  style={{ backgroundColor: accent }}
                >
                  {num}
                </span>
                <span className="font-display font-bold text-sm text-paper truncate lg:[writing-mode:vertical-rl] lg:rotate-180 lg:max-h-[260px]">
                  {p.name}
                </span>
                <span className="font-mono text-[10px] text-paper-dim lg:[writing-mode:vertical-rl] lg:rotate-180">
                  {p.year}
                </span>
              </div>
            )}

            {/* Expanded full panel */}
            {isActive && (
              <div className="w-full h-full p-5 sm:p-7 grid grid-cols-1 md:grid-cols-[1.15fr_0.95fr] gap-6 items-center">
                <div className="flex flex-col justify-between h-full gap-4 min-w-0">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-edge font-mono text-xs font-bold text-cocoa"
                        style={{ backgroundColor: accent }}
                      >
                        {num}
                      </span>
                      <span className="font-mono text-[11px] uppercase tracking-wider text-paper-dim">
                        {p.category} · {p.year}
                      </span>
                    </div>

                    <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-paper">
                      {p.name}
                    </h3>

                    <p className="text-sm text-paper-dim leading-relaxed">
                      {p.outcome}
                    </p>

                    {p.decisions?.[0] && (
                      <div className="rounded-xl border border-line bg-ink p-3 text-xs leading-relaxed">
                        <span className="font-mono text-[10px] uppercase tracking-wider block mb-0.5" style={{ color: accent }}>
                          Key Decision
                        </span>
                        <span className="font-semibold text-paper">{p.decisions[0].choice}</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 pt-2">
                    <div className="flex flex-wrap gap-1.5">
                      {p.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-line bg-ink px-2 py-0.5 font-mono text-[10px] text-paper"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                    <ProjectLinks project={p} />
                  </div>
                </div>

                <div className="hidden md:block h-full max-h-[340px]">
                  <ProjectArt slug={p.slug} accent={accent} index={idx} />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================================
 * OPTION 6: Alternating Zig-Zag Poster Showcase (Custom Geometric Art)
 * ========================================================================== */
export function WorkZigZagPosters() {
  return (
    <div className="space-y-12 sm:space-y-16">
      {projects.map((p, idx) => {
        const isEven = idx % 2 === 1;
        const accent = ACCENTS[idx % ACCENTS.length];
        const num = String(idx + 1).padStart(2, "0");

        return (
          <article
            key={p.slug}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-10 items-center"
          >
            {/* Visual Poster Side */}
            <div className={isEven ? "md:order-2" : "md:order-1"}>
              <div
                className="transition-transform duration-300 hover:-translate-y-1"
                style={{ boxShadow: `8px 8px 0 ${accent}`, borderRadius: "0.75rem" }}
              >
                <ProjectArt slug={p.slug} accent={accent} index={idx} />
              </div>
            </div>

            {/* Editorial Copy Side */}
            <div className={`space-y-4 ${isEven ? "md:order-1" : "md:order-2"}`}>
              <div className="flex items-center gap-3 font-mono text-xs">
                <span
                  className="font-bold px-2 py-0.5 rounded border border-edge text-cocoa"
                  style={{ backgroundColor: accent }}
                >
                  {num}
                </span>
                <span className="uppercase tracking-wider text-paper-dim">
                  {p.category} · {p.year}
                </span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-paper">
                {p.name}
              </h3>

              <p className="text-sm sm:text-base text-paper-dim leading-relaxed">
                {p.outcome}
              </p>

              {p.decisions?.[0] && (
                <div className="border-l-2 pl-3.5 text-xs sm:text-sm leading-relaxed" style={{ borderColor: accent }}>
                  <p className="font-semibold text-paper">{p.decisions[0].choice}</p>
                  <p className="text-paper-dim mt-0.5">{p.decisions[0].because}</p>
                </div>
              )}

              <div className="flex flex-wrap gap-1.5">
                {p.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-edge bg-ink px-2.5 py-1 font-mono text-[11px] text-paper"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="pt-1">
                <ProjectLinks project={p} />
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

/* ============================================================================
 * OPTION 7: Stacked Sticky Folder Deck (Pins on Scroll)
 * ========================================================================== */
export function WorkStickyStack() {
  return (
    <div className="relative space-y-6 pb-8">
      {projects.map((p, idx) => {
        const accent = ACCENTS[idx % ACCENTS.length];
        const num = String(idx + 1).padStart(2, "0");

        return (
          <article
            key={p.slug}
            className="sticky rounded-2xl border-2 border-edge bg-ink-raised overflow-hidden"
            style={{
              top: `${88 + idx * 24}px`,
              boxShadow: `6px 6px 0 ${accent}`,
              zIndex: idx + 1,
            }}
          >
            {/* Colored folder tab bar */}
            <div
              className="flex items-center justify-between px-5 py-2.5 border-b-2 border-edge font-mono text-xs font-bold text-cocoa"
              style={{ backgroundColor: accent }}
            >
              <span>
                {num} // {p.name.toUpperCase()}
              </span>
              <span>
                {p.category} · {p.year}
              </span>
            </div>

            <div className="p-5 sm:p-7 grid grid-cols-1 md:grid-cols-[1.2fr_0.9fr] gap-6 items-center">
              <div className="space-y-4">
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-paper">
                  {p.name}
                </h3>
                <p className="text-sm sm:text-base text-paper-dim leading-relaxed">
                  {p.outcome}
                </p>

                {p.decisions?.[0] && (
                  <p className="text-xs sm:text-sm text-paper-dim leading-relaxed">
                    <span className="font-mono font-bold text-paper">Decision: </span>
                    {p.decisions[0].choice} — {p.decisions[0].because}
                  </p>
                )}

                <div className="flex flex-wrap gap-1.5">
                  {p.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-line bg-ink px-2.5 py-1 font-mono text-[11px] text-paper"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <ProjectLinks project={p} />
              </div>

              <div className="hidden md:block">
                <ProjectArt slug={p.slug} accent={accent} index={idx} />
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

/* ============================================================================
 * OPTION 8: Vertical Blueprint Timeline Rail
 * ========================================================================== */
export function WorkTimelineRail() {
  return (
    <div className="relative pl-8 sm:pl-12 space-y-10">
      {/* Continuous vertical blueprint rail */}
      <div
        aria-hidden="true"
        className="absolute left-3 sm:left-4 top-2 bottom-2 w-0.5 bg-line-strong"
      />

      {projects.map((p, idx) => {
        const accent = ACCENTS[idx % ACCENTS.length];
        const num = String(idx + 1).padStart(2, "0");

        return (
          <article key={p.slug} className="relative">
            {/* Timeline node marker */}
            <span
              aria-hidden="true"
              className="absolute -left-8 sm:-left-12 top-1.5 flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center rounded-full border-2 border-edge font-mono text-[10px] sm:text-xs font-bold text-cocoa"
              style={{ backgroundColor: accent }}
            >
              {num}
            </span>

            <div className="rounded-2xl border-2 border-line bg-ink-raised/85 p-5 sm:p-6 hover:border-edge transition-colors space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-2xl font-extrabold tracking-tight text-paper">
                  {p.name}
                </h3>
                <span className="font-mono text-xs" style={{ color: accent }}>
                  {p.category} · {p.year}
                </span>
              </div>

              <p className="text-sm sm:text-base text-paper-dim leading-relaxed max-w-2xl">
                {p.outcome}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-relaxed">
                {p.problem && (
                  <div className="rounded-lg border border-line bg-ink p-3">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-paper-dim block mb-1">
                      Challenge
                    </span>
                    <p className="text-paper-dim">{p.problem}</p>
                  </div>
                )}
                {p.decisions?.[0] && (
                  <div className="rounded-lg border border-line bg-ink p-3">
                    <span className="font-mono text-[10px] uppercase tracking-wider block mb-1" style={{ color: accent }}>
                      Approach
                    </span>
                    <p className="text-paper font-semibold">{p.decisions[0].choice}</p>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {p.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-line bg-ink px-2 py-0.5 font-mono text-[11px] text-paper"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <ProjectLinks project={p} />
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
