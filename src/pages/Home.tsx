import { lazy, useState } from "react";
import { ArrowDown, ArrowUpRight, Check, Copy, FileText, MessageSquare } from "lucide-react";
import CursorRevealHeading from "../components/CursorRevealHeading";
import WorkAccordion from "../components/WorkAccordion";
import LazySection from "../components/LazySection";
import { GithubIcon, LinkedinIcon } from "../components/icons";
import { siteConfig } from "../data/site";

const TicTacToe = lazy(() => import("../components/TicTacToe"));
const NotesWall = lazy(() => import("../components/NotesWall"));

const STACK_GROUPS = [
  { label: "Languages", items: ["TypeScript", "JavaScript", "Python"] },
  { label: "Backend", items: ["Node.js", "Express", "FastAPI", "JWT / RBAC"] },
  { label: "Frontend", items: ["React (Vite)", "Vue", "Tailwind CSS"] },
  { label: "Data", items: ["MySQL", "MongoDB", "XGBoost"] },
  { label: "Tools", items: ["Git", "GitHub Actions", "Octokit", "Anthropic SDK"] },
];

function SectionFallback({ label }: { label: string }) {
  return (
    <div className="border border-line rounded-sm p-6 bg-ink-raised/50 font-mono text-xs text-paper-dim">
      Loading {label}...
    </div>
  );
}

export default function Home() {
  const [copied, setCopied] = useState(false);

  async function handleCopyEmail() {
    if (!siteConfig.email) return;
    try {
      await navigator.clipboard.writeText(siteConfig.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard unavailable
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8">
      {/* 1. Hero (#top) */}
      <section
        id="top"
        className="scroll-section pt-28 sm:pt-36 pb-16 sm:pb-20"
      >
        <CursorRevealHeading />

        <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight text-paper leading-[1.2] max-w-2xl mt-6">
          {siteConfig.thesis}
        </h1>

        <p className="font-mono text-xs sm:text-sm text-paper-dim mt-5 max-w-xl leading-relaxed">
          {siteConfig.availability} · {siteConfig.alumniOf}
        </p>

        <div className="flex flex-wrap items-center gap-3 mt-8">
          <a
            href="#work"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-signal text-ink font-mono text-xs font-medium uppercase tracking-wider hover:opacity-90 transition-opacity"
          >
            <span>See work</span>
            <ArrowDown size={14} aria-hidden="true" />
          </a>

          <a
            href="#notes"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm border border-line-strong bg-ink-raised/85 text-paper hover:border-signal hover:text-signal font-mono text-xs uppercase tracking-wider transition-colors"
          >
            <MessageSquare size={13} aria-hidden="true" />
            <span>Leave a note</span>
          </a>
        </div>
      </section>

      {/* 2. Selected work (#work) */}
      <section
        id="work"
        aria-labelledby="heading-work"
        className="scroll-section py-14 sm:py-16 border-t border-line"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
          <h2
            id="heading-work"
            className="font-mono text-xs text-signal uppercase tracking-wider"
          >
            Selected work
          </h2>
          <span className="font-mono text-[11px] text-paper-dim">
            Select a row to expand details
          </span>
        </div>

        <WorkAccordion />
      </section>

      {/* 3. How I think (#about) */}
      <section
        id="about"
        aria-labelledby="heading-about"
        className="scroll-section py-14 sm:py-16 border-t border-line"
      >
        <h2
          id="heading-about"
          className="font-mono text-xs text-signal uppercase tracking-wider mb-6"
        >
          How I think
        </h2>

        <div className="flex flex-col gap-4 text-base text-paper leading-relaxed max-w-2xl">
          <p>
            I&apos;m a B.Tech Computer Science student at Nirma University who
            gravitates toward the parts of a system nobody notices until they
            break — a permission layer that denies the wrong request, an
            inference pipeline that scores data in real time, a bot that reviews
            a pull request before a human gets to it.
          </p>
          <p className="text-paper-dim">
            Most of what I build starts as a way to prove I understand a system
            well enough to get the fundamentals right: schema design, access
            control, real-time inference, and the glue code connecting each
            layer end to end.
          </p>
          <p className="text-paper-dim">
            I&apos;d rather focus on a few projects I can explain in real depth
            than a long list of half-finished ones.
          </p>
        </div>
      </section>

      {/* 4. Stack (#stack) */}
      <section
        id="stack"
        aria-labelledby="heading-stack"
        className="scroll-section py-14 sm:py-16 border-t border-line"
      >
        <h2
          id="heading-stack"
          className="font-mono text-xs text-signal uppercase tracking-wider mb-6"
        >
          Stack
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6">
          {STACK_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="font-mono text-[10px] uppercase tracking-wider text-signal mb-2">
                {group.label}
              </p>
              <ul className="flex flex-col gap-1 text-sm text-paper">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Take a break (#play) */}
      <section
        id="play"
        aria-labelledby="heading-play"
        className="scroll-section py-14 sm:py-16 border-t border-line"
      >
        <h2
          id="heading-play"
          className="font-mono text-xs text-signal uppercase tracking-wider mb-2"
        >
          Take a break
        </h2>
        <p className="text-sm text-paper-dim mb-6">
          A quick round of tic-tac-toe — play against the computer or locally.
        </p>

        <LazySection id="play" fallback={<SectionFallback label="tic-tac-toe" />}>
          <TicTacToe />
        </LazySection>
      </section>

      {/* 6. Notes (#notes) */}
      <section
        id="notes"
        aria-labelledby="heading-notes"
        className="scroll-section py-14 sm:py-16 border-t border-line"
      >
        <h2
          id="heading-notes"
          className="font-mono text-xs text-signal uppercase tracking-wider mb-2"
        >
          Notes
        </h2>
        <p className="text-sm text-paper-dim mb-6">
          Leave a short note on the visitor wall.
        </p>

        <LazySection id="notes" fallback={<SectionFallback label="notes wall" />}>
          <NotesWall />
        </LazySection>
      </section>

      {/* 7. Contact (#contact) */}
      <section
        id="contact"
        aria-labelledby="heading-contact"
        className="scroll-section py-14 sm:py-16 border-t border-line"
      >
        <h2
          id="heading-contact"
          className="font-mono text-xs text-signal uppercase tracking-wider mb-4"
        >
          Contact
        </h2>

        <p className="font-display text-xl sm:text-2xl font-medium text-paper max-w-xl leading-snug">
          {siteConfig.availability}.
        </p>

        <div className="flex flex-wrap items-center gap-4 mt-6">
          {siteConfig.email && (
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-sm border border-line-strong bg-ink-raised hover:border-signal font-mono text-xs text-paper hover:text-signal transition-colors cursor-pointer"
            >
              <span>{siteConfig.email}</span>
              {copied ? (
                <Check size={13} className="text-status-ok" aria-label="Copied" />
              ) : (
                <Copy size={13} aria-hidden="true" />
              )}
            </button>
          )}

          <a
            href={siteConfig.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-sm border border-line-strong bg-ink-raised hover:border-signal font-mono text-xs text-paper hover:text-signal transition-colors"
          >
            <GithubIcon size={14} />
            <span>github.com/{siteConfig.githubHandle}</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>

          {siteConfig.linkedinUrl && (
            <a
              href={siteConfig.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-sm border border-line-strong bg-ink-raised hover:border-signal font-mono text-xs text-paper hover:text-signal transition-colors"
            >
              <LinkedinIcon size={14} />
              <span>LinkedIn</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          )}

          {siteConfig.hasResumePdf && (
            <a
              href="/resume.pdf"
              download
              className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-signal text-ink font-mono text-xs font-medium hover:opacity-90 transition-opacity"
            >
              <FileText size={13} aria-hidden="true" />
              <span>Download résumé</span>
            </a>
          )}
        </div>
      </section>
    </div>
  );
}
