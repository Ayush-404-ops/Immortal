import { Link } from "react-router-dom";
import { projects } from "../data/projects";
import { notes } from "../data/notes";
import { formatDaysAgo, getProofSummary } from "../lib/proof";

export default function Stats() {
  const linkedReposCount = projects.filter((p) => Boolean(p.links?.repo)).length;
  const flagshipCount = projects.filter((p) => p.flagship).length;
  const proof = getProofSummary();

  const items = [
    {
      value: String(projects.length).padStart(2, "0"),
      label: "System dossiers",
      detail: `${flagshipCount} flagship case studies`,
      to: "/#work",
    },
    {
      value: String(notes.length).padStart(2, "0"),
      label: "Technical notes",
      detail: "Architecture & incident write-ups",
      to: "/notes",
    },
    {
      value: String(linkedReposCount).padStart(2, "0"),
      label: "Public repos linked",
      detail: "One-click source verification",
      to: "/work/smartcontainer-risk-engine",
    },
    {
      value: proof.latestPush ? formatDaysAgo(proof.latestPush) : "Local",
      label: "Build-time proof",
      detail: proof.latestPush
        ? `Refreshed from GitHub (${proof.repoCount} tracked)`
        : "Run npm run fetch-proof to sync",
      to: "/work/smartcontainer-risk-engine",
    },
  ];

  return (
    <section
      aria-label="Verified portfolio metrics"
      className="grid grid-cols-2 lg:grid-cols-4 border-y border-line divide-y sm:divide-y-0 sm:divide-x divide-line"
    >
      {items.map((item) => (
        <Link
          key={item.label}
          to={item.to}
          className="group py-6 px-0 sm:px-6 first:pl-0 last:pr-0 hover:bg-ink-raised/60 transition-colors"
        >
          <p className="font-display text-2xl sm:text-3xl font-medium text-signal tabular-nums tracking-tight">
            {item.value}
          </p>
          <p className="font-mono text-[11px] text-paper uppercase tracking-wider mt-1.5 group-hover:text-signal transition-colors">
            {item.label}
          </p>
          <p className="text-xs text-paper-dim mt-1">{item.detail}</p>
        </Link>
      ))}
    </section>
  );
}
