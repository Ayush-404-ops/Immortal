import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import LiquidCursor from "./LiquidCursor";
import { getRouteMeta } from "../lib/seo";

const CommandPalette = lazy(() => import("./CommandPalette"));

function ScrollAndMetaManager() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    const meta = getRouteMeta(pathname);
    document.title = meta.title;

    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) {
      descEl.setAttribute("content", meta.description);
    }

    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) {
      canonicalEl.setAttribute("href", meta.canonical);
    }
  }, [pathname]);

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView();
        return;
      }
    }
    if (navigationType !== "POP") {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash, navigationType]);

  return null;
}

export default function Shell({ children }: { children: ReactNode }) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteMounted, setPaletteMounted] = useState(false);
  const paletteTriggerRef = useRef<HTMLButtonElement | null>(null);

  const openPalette = useCallback(() => {
    setPaletteMounted(true);
    setPaletteOpen(true);
  }, []);

  const restoreTriggerFocus = useCallback(() => {
    paletteTriggerRef.current?.focus();
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteMounted(true);
        setPaletteOpen((prev) => {
          const next = !prev;
          if (!next) {
            requestAnimationFrame(() => paletteTriggerRef.current?.focus());
          }
          return next;
        });
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="bg-ink min-h-screen flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-3 focus:py-2 focus:bg-signal focus:text-ink focus:font-mono focus:text-xs focus:rounded-sm"
      >
        Skip to content
      </a>

      <ScrollAndMetaManager />
      <LiquidCursor />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header
          onOpenPalette={openPalette}
          paletteTriggerRef={paletteTriggerRef}
        />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
      </div>

      {paletteMounted && (
        <Suspense fallback={null}>
          <CommandPalette
            open={paletteOpen}
            onOpenChange={setPaletteOpen}
            onRestoreFocus={restoreTriggerFocus}
          />
        </Suspense>
      )}
    </div>
  );
}
