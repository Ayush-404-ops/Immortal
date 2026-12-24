import { siteConfig } from "../data/site";

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="border-t border-line mt-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 font-mono text-[11px] text-paper-dim">
        <p>© {CURRENT_YEAR} {siteConfig.name}</p>
        <a
          href="#top"
          className="hover:text-signal transition-colors w-fit"
        >
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
