import { type ReactNode, useEffect, useState } from "react";
import Header from "./Header";
import Footer from "./Footer";
import { BgBlueprintGrid } from "./BackgroundOptions";
import IntroMark from "./IntroMark";
import LiquidCursor from "./LiquidCursor";
import { applyPalette, getPalette } from "../lib/palette";
import { ANNOUNCE_EVENT, goToSection } from "../lib/motion";
import { startSectionScrollProgress } from "../lib/scrollProgress";
import { useMotionPreference } from "../context/MotionContext";

export default function Shell({ children }: { children: ReactNode }) {
  const { reducedMotion } = useMotionPreference();
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    applyPalette(getPalette());
  }, []);

  useEffect(() => {
    function onAnnounce(e: Event) {
      const msg = (e as CustomEvent<string>).detail;
      if (msg) setAnnouncement(msg);
    }
    window.addEventListener(ANNOUNCE_EVENT, onAnnounce);
    return () => window.removeEventListener(ANNOUNCE_EVENT, onAnnounce);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    return startSectionScrollProgress();
  }, [reducedMotion]);

  // Keep browser Back/Forward in sync with section hashes via goToSection
  useEffect(() => {
    function onPopState() {
      const hash = window.location.hash.replace(/^#/, "");
      if (hash.startsWith("work-")) return;
      goToSection(hash || "top", { replaceHistory: true });
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  return (
    <div className="min-h-screen flex flex-col relative">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-3 focus:py-2 focus:bg-signal focus:text-ink focus:font-mono focus:text-xs focus:rounded-sm"
      >
        Skip to content
      </a>

      {/* Shared polite live region for teleport section announcements */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </div>

      <IntroMark />
      <BgBlueprintGrid />
      <LiquidCursor />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
      </div>
    </div>
  );
}
