import { type ReactNode } from "react";
import Header from "./Header";
import Footer from "./Footer";
import GeometricBackground from "./GeometricBackground";
import LiquidCursor from "./LiquidCursor";

export default function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col relative">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-3 focus:py-2 focus:bg-signal focus:text-ink focus:font-mono focus:text-xs focus:rounded-sm"
      >
        Skip to content
      </a>

      <GeometricBackground />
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
