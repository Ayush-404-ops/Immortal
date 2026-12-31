import { lazy, useRef, useState, type CSSProperties } from "react";
import { StackTerminalTiles } from "../components/StackOptions";
import { WorkEditorialIndex } from "../components/WorkOptions";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  GraduationCap,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import CursorRevealHeading from "../components/CursorRevealHeading";
import HeroComposition from "../components/HeroComposition";
import Reveal from "../components/Reveal";
import RotatingWord from "../components/RotatingWord";
import ScrubbedQuote from "../components/ScrubbedQuote";
import SectionHeading from "../components/SectionHeading";
import SectionSeam from "../components/SectionSeam";
import SystemPulseDivider from "../components/SystemPulseDivider";
import TicTacToeOverlay from "../components/TicTacToeOverlay";
import LazySection from "../components/LazySection";
import { GithubIcon, LinkedinIcon } from "../components/icons";
import { siteConfig } from "../data/site";
import { getOriginFromElement, goToSection } from "../lib/motion";

const TicTacToe = lazy(() => import("../components/TicTacToe"));
const NotesWall = lazy(() => import("../components/NotesWall"));

function SectionFallback({ label }: { label: string }) {
  return (
    <div className="nb-card p-6 font-mono text-xs text-paper-dim">
      Loading {label}...
    </div>
  );
}

function NextSectionCue({
  targetId,
  label,
}: {
  targetId: string;
  label: string;
}) {
  return (
    <div className="mt-12 flex justify-end">
      <a
        href={`#${targetId}`}
        onClick={(e) => {
          e.preventDefault();
          goToSection(targetId, { origin: getOriginFromElement(e.currentTarget) });
        }}
        className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-paper-dim hover:text-signal transition-colors"
      >
        <span>Next: {label}</span>
        <ArrowDown size={12} aria-hidden="true" />
      </a>
    </div>
  );
}

export default function Home() {
  const [copied, setCopied] = useState(false);
  const [gameOpen, setGameOpen] = useState(false);
  const playBtnRef = useRef<HTMLButtonElement | null>(null);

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
    <>
      {/* 1. Hero (#top) — Asymmetric full-bleed 12-col composition */}
      <section id="top" className="scroll-section relative pt-28 sm:pt-36 pb-20 sm:pb-24">
        <div className="relative max-w-6xl mx-auto px-4 sm:px-8">
          <div className="layout-grid items-center">
            <div className="col-span-4 md:col-span-8">
              <p
                className="pop-in nb-pill mb-6"
                style={{ ["--d" as string]: "0ms" } as CSSProperties}
              >
                <span
                  aria-hidden="true"
                  className="pulse-dot inline-block h-2 w-2 rounded-full bg-orange"
                />
                {siteConfig.availability}
              </p>

              <div className="pop-in hero-scroll-name" style={{ ["--d" as string]: "120ms" } as CSSProperties}>
                <CursorRevealHeading />
              </div>

              <h1
                className="pop-in hero-scroll-thesis font-display text-2xl sm:text-3xl font-bold tracking-tight text-paper leading-[1.2] max-w-2xl mt-7"
                style={{ ["--d" as string]: "260ms" } as CSSProperties}
              >
                {siteConfig.thesis}
              </h1>

              <p
                className="pop-in font-display text-lg sm:text-xl font-semibold text-paper mt-5"
                style={{ ["--d" as string]: "380ms" } as CSSProperties}
              >
                Right now I&apos;m deep in{" "}
                <span className="text-signal">
                  <RotatingWord
                    words={["access control", "ML pipelines", "review bots", "booking flows"]}
                  />
                </span>
              </p>

              <div
                className="pop-in flex flex-wrap items-center gap-3.5 mt-9"
                style={{ ["--d" as string]: "500ms" } as CSSProperties}
              >
                <a
                  href="#work"
                  onClick={(e) => {
                    e.preventDefault();
                    goToSection("work", { origin: getOriginFromElement(e.currentTarget) });
                  }}
                  className="nb-btn"
                >
                  <span>See work</span>
                  <ArrowDown size={14} aria-hidden="true" className="bounce-y" />
                </a>
                <a
                  href="#notes"
                  onClick={(e) => {
                    e.preventDefault();
                    goToSection("notes", { origin: getOriginFromElement(e.currentTarget) });
                  }}
                  className="nb-btn nb-btn--ghost"
                >
                  <MessageSquare size={13} aria-hidden="true" />
                  <span>Leave a note</span>
                </a>
                <button
                  ref={playBtnRef}
                  type="button"
                  onClick={() => setGameOpen(true)}
                  aria-haspopup="dialog"
                  className="nb-btn nb-btn--butter"
                >
                  <Sparkles size={13} aria-hidden="true" />
                  <span>Play a game</span>
                </button>
              </div>
            </div>

            {/* Right-side pointer-reactive geometric composition (decorative) */}
            <div className="col-span-4 md:col-span-4 flex justify-center hero-scroll-art">
              <HeroComposition />
            </div>
          </div>

          {/* Precise scroll cue */}
          <a
            href="#work"
            onClick={(e) => {
              e.preventDefault();
              goToSection("work", { origin: getOriginFromElement(e.currentTarget) });
            }}
            aria-label="Scroll to selected work"
            className="hidden sm:inline-flex items-center gap-3 mt-12 font-mono text-[10px] uppercase tracking-[0.24em] text-paper-dim hover:text-signal transition-colors"
          >
            <span className="inline-block h-px w-10 bg-line-strong" aria-hidden="true" />
            <span>Scroll to explore</span>
            <ArrowDown size={11} aria-hidden="true" className="bounce-y" />
          </a>
        </div>
      </section>

      {/* Architectural signal-bus section transition */}
      <SystemPulseDivider />

      {/* 2. Selected work (#work) */}
      <section
        id="work"
        aria-labelledby="heading-work"
        className="scroll-section work-section-reveal py-24 sm:py-32"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-8">
          <SectionHeading
            id="heading-work"
            num="01"
            title="Selected work"
            sub="Four projects, each explained down to the decision that mattered. Click a row to open its case study."
            color="var(--color-orange)"
          />
          <WorkEditorialIndex />
          <NextSectionCue targetId="about" label="How I think" />
        </div>
      </section>

      <SectionSeam />

      {/* 3. How I think (#about) */}
      <section
        id="about"
        aria-labelledby="heading-about"
        className="scroll-section band py-24 sm:py-32"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-8">
          <SectionHeading
            id="heading-about"
            num="02"
            title="How I think"
            variant="editorial"
            meta="PHILOSOPHY & FOCUS"
          />

          <div className="layout-grid md:items-start">
            <Reveal
              className="col-span-4 md:col-span-7 flex flex-col gap-6"
              from="left"
            >
              <ScrubbedQuote
                text="I gravitate toward the parts of a system nobody notices until they break — a permission layer that denies the wrong request, an inference pipeline scoring in real time, a bot reviewing a PR before a human gets to it."
                className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] leading-[1.22] text-paper border-l-2 border-orange pl-5 sm:pl-6"
              />
              <div className="space-y-4 text-sm sm:text-base leading-relaxed text-paper-dim pl-5 sm:pl-6 max-w-prose">
                <p>
                  Most of what I build starts as a way to prove I understand a
                  system well enough to get the fundamentals right: schema design,
                  access control, real-time inference, and the glue code connecting
                  each layer end to end.
                </p>
                <p>
                  I&apos;d rather focus on a few projects I can explain in real
                  depth than a long list of half-finished ones.
                </p>
              </div>
            </Reveal>

            <Reveal
              className="col-span-4 md:col-span-5 md:pl-6 border-t md:border-t-0 md:border-l border-line pt-6 md:pt-0 divide-y divide-line about-facts-enter"
              from="right"
              delay={120}
            >
              <div className="py-4 first:pt-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-signal mb-1.5 flex items-center gap-1.5">
                  <GraduationCap aria-hidden="true" size={13} />
                  Education
                </p>
                <p className="font-display font-bold text-lg text-paper">
                  {siteConfig.alumniOf}
                </p>
                <p className="text-xs text-paper-dim mt-0.5">
                  {siteConfig.education}
                </p>
              </div>
              <div className="py-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-signal mb-1.5">
                  Current focus
                </p>
                <p className="font-mono text-xs text-paper leading-relaxed">
                  {siteConfig.knowsAbout.slice(0, 6).join(" · ")}
                </p>
              </div>
              <div className="py-4 last:pb-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-signal mb-1.5">
                  Availability
                </p>
                <p className="font-display font-bold text-base text-paper leading-snug">
                  {siteConfig.availability}
                </p>
              </div>
            </Reveal>
          </div>
          <NextSectionCue targetId="stack" label="Stack" />
        </div>
      </section>

      <SectionSeam />

      {/* 4. Stack (#stack) */}
      <section
        id="stack"
        aria-labelledby="heading-stack"
        className="scroll-section py-24 sm:py-32"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-8">
          <SectionHeading
            id="heading-stack"
            num="03"
            title="Stack"
            sub="What I reach for. Click a tile to inspect."
            variant="ruler"
            meta="TOOLING & LAYERS"
          />

          <StackTerminalTiles />
          <NextSectionCue targetId="play" label="Take a break" />
        </div>
      </section>

      <SectionSeam />

      {/* 5. Take a break (#play) */}
      <section
        id="play"
        aria-labelledby="heading-play"
        className="scroll-section band py-24 sm:py-32"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-8">
          <SectionHeading
            id="heading-play"
            num="04"
            title="Take a break"
            sub="A quick round of tic-tac-toe. Beat the computer (good luck) or pass the screen to a friend."
            variant="centered"
            meta="ARCADE"
          />

          <Reveal className="flex justify-center">
            <LazySection id="play" fallback={<SectionFallback label="tic-tac-toe" />}>
              <TicTacToe />
            </LazySection>
          </Reveal>
          <NextSectionCue targetId="notes" label="Visitor wall" />
        </div>
      </section>

      <SectionSeam />

      {/* 6. Notes (#notes) */}
      <section
        id="notes"
        aria-labelledby="heading-notes"
        className="scroll-section py-24 sm:py-32"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-8">
          <SectionHeading
            id="heading-notes"
            num="05"
            title="Visitor wall"
            sub="Leave a short note on the board."
            variant="split"
            meta="PUBLIC BOARD"
          />

          <Reveal>
            <LazySection id="notes" fallback={<SectionFallback label="notes wall" />}>
              <NotesWall />
            </LazySection>
          </Reveal>
          <NextSectionCue targetId="contact" label="Contact" />
        </div>
      </section>

      <SectionSeam />

      {/* 7. Contact (#contact) — bold full-bleed accent band */}
      <section
        id="contact"
        aria-labelledby="heading-contact"
        className="scroll-section band-accent contact-iris py-24 sm:py-32"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-8">
          <SectionHeading
            id="heading-contact"
            num="06"
            title="Contact"
            variant="closing"
            meta="LET'S BUILD"
          />

          <Reveal>
            <p className="font-display text-3xl sm:text-5xl font-extrabold text-cocoa max-w-3xl leading-[1.04] tracking-tight">
              {siteConfig.availability}.
            </p>
          </Reveal>

          <Reveal className="flex flex-wrap items-center gap-3.5 mt-10" delay={120}>
            {siteConfig.email && (
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 rounded-full border border-cocoa bg-cocoa/10 px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-cocoa hover:bg-cocoa/20 transition-colors cursor-pointer"
              >
                <span>{siteConfig.email}</span>
                {copied ? (
                  <Check size={13} aria-label="Copied" />
                ) : (
                  <Copy size={13} aria-hidden="true" />
                )}
              </button>
            )}

            <a
              href={siteConfig.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-cocoa bg-cocoa px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-cream hover:-translate-y-0.5 transition-transform"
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
                className="inline-flex items-center gap-2 rounded-full border border-cocoa bg-transparent px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-cocoa hover:bg-cocoa/15 transition-colors"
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
                className="inline-flex items-center gap-2 rounded-full border border-cocoa bg-cream px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-cocoa hover:-translate-y-0.5 transition-transform"
              >
                <FileText size={13} aria-hidden="true" />
                <span>Download résumé</span>
              </a>
            )}
          </Reveal>
        </div>
      </section>
      <TicTacToeOverlay
        open={gameOpen}
        onClose={() => setGameOpen(false)}
        restoreFocusTo={playBtnRef}
      />
    </>
  );
}
