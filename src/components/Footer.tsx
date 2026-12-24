import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./icons";
import { siteConfig } from "../data/site";

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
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
    <footer className="border-t border-line mt-20">
      <div className="max-w-5xl mx-auto px-5 sm:px-10 py-10">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="flex flex-col gap-1.5">
            {siteConfig.email ? (
              <button
                type="button"
                onClick={handleCopy}
                className="font-mono text-sm text-paper hover:text-signal transition-colors inline-flex items-center gap-2 w-fit cursor-pointer"
              >
                <span>{siteConfig.email}</span>
                {copied ? (
                  <Check size={14} className="text-status-ok" aria-label="Copied" />
                ) : (
                  <Copy size={14} aria-hidden="true" />
                )}
              </button>
            ) : (
              <a
                href={siteConfig.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-sm text-paper hover:text-signal transition-colors inline-flex items-center gap-1.5 w-fit"
              >
                <span>github.com/{siteConfig.githubHandle}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            )}
            <span className="font-mono text-xs text-paper-dim">
              {siteConfig.availability}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <Link
              to="/notes"
              className="font-mono text-xs text-paper-dim hover:text-paper transition-colors"
            >
              Notes
            </Link>
            <Link
              to="/resume"
              className="font-mono text-xs text-paper-dim hover:text-paper transition-colors"
            >
              Résumé
            </Link>
            <a
              href={siteConfig.githubUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub profile"
              className="text-paper-dim hover:text-signal transition-colors inline-flex items-center"
            >
              <GithubIcon size={16} />
            </a>
            {siteConfig.linkedinUrl && (
              <a
                href={siteConfig.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn profile"
                className="text-paper-dim hover:text-signal transition-colors inline-flex items-center"
              >
                <LinkedinIcon size={16} />
              </a>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mt-8 pt-6 border-t border-line/60 font-mono text-[11px] text-paper-dim">
          <p>© {CURRENT_YEAR} {siteConfig.name}</p>
          <p>Press Ctrl+K / ⌘K anywhere to navigate</p>
        </div>
      </div>
    </footer>
  );
}
