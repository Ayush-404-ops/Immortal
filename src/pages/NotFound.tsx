import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

/**
 * Custom 404 page matching the Ember editorial visual system.
 */
export default function NotFound() {
  return (
    <section
      aria-labelledby="not-found-title"
      className="min-h-[76vh] flex items-center justify-center px-4 sm:px-8 pt-28 pb-20"
    >
      <div className="max-w-xl w-full text-center space-y-6">
        <p className="font-mono text-xs uppercase tracking-[0.26em] text-signal font-bold">
          [ 404 // ROUTE_NOT_FOUND ]
        </p>

        <h1
          id="not-found-title"
          className="font-display font-extrabold tracking-[-0.045em] leading-[0.88] text-paper"
          style={{ fontSize: "clamp(4.5rem, 16vw, 9.5rem)" }}
        >
          Lost?
        </h1>

        <p className="text-base sm:text-lg text-paper-dim leading-relaxed max-w-md mx-auto">
          That path doesn&apos;t exist in this portfolio. Head back to the main
          index to explore projects, stack, and notes.
        </p>

        <div className="pt-2 flex justify-center">
          <Link to="/" className="nb-btn">
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to portfolio</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
