import { useRef, useState, type CSSProperties } from "react";
import {
  Boxes,
  Braces,
  Cpu,
  Database,
  GitBranch,
  Layers,
  Lock,
  Server,
  Sparkles,
  Terminal,
  Wrench,
} from "lucide-react";

export type StackOptionId = "1" | "2" | "3" | "4";

interface TechItem {
  name: string;
  short: string;
  category: "Languages" | "Backend" | "Frontend" | "Data" | "Tools";
  role: string;
  accent: string;
}

const TECH_ITEMS: TechItem[] = [
  // Languages
  { name: "TypeScript", short: "TS", category: "Languages", role: "Strict end-to-end types", accent: "var(--color-sky)" },
  { name: "JavaScript", short: "JS", category: "Languages", role: "Runtime & browser scripting", accent: "var(--color-butter)" },
  { name: "Python", short: "PY", category: "Languages", role: "APIs, ML & automation", accent: "var(--color-mint)" },
  // Backend
  { name: "Node.js", short: "ND", category: "Backend", role: "Async service runtime", accent: "var(--color-mint)" },
  { name: "Express", short: "EX", category: "Backend", role: "REST & middleware routing", accent: "var(--color-orange)" },
  { name: "FastAPI", short: "FA", category: "Backend", role: "High-speed Python APIs", accent: "var(--color-mint)" },
  { name: "JWT / RBAC", short: "AC", category: "Backend", role: "Auth & permission gates", accent: "var(--color-pink)" },
  // Frontend
  { name: "React (Vite)", short: "RC", category: "Frontend", role: "Component UI & state", accent: "var(--color-sky)" },
  { name: "Vue", short: "VU", category: "Frontend", role: "Reactive web interfaces", accent: "var(--color-mint)" },
  { name: "Tailwind CSS", short: "TW", category: "Frontend", role: "Utility design systems", accent: "var(--color-sky)" },
  // Data
  { name: "MySQL", short: "SQ", category: "Data", role: "Relational schema & joins", accent: "var(--color-butter)" },
  { name: "MongoDB", short: "MG", category: "Data", role: "Document & flexible stores", accent: "var(--color-mint)" },
  { name: "XGBoost", short: "XG", category: "Data", role: "Gradient boosted inference", accent: "var(--color-orange)" },
  // Tools
  { name: "Git", short: "GT", category: "Tools", role: "Version control & branching", accent: "var(--color-orange)" },
  { name: "GitHub Actions", short: "GA", category: "Tools", role: "CI/CD & automated checks", accent: "var(--color-lilac)" },
  { name: "Octokit", short: "OK", category: "Tools", role: "GitHub API & PR bots", accent: "var(--color-sky)" },
  { name: "Anthropic SDK", short: "AI", category: "Tools", role: "LLM-powered code review", accent: "var(--color-pink)" },
];

const CATEGORIES: Array<{
  name: TechItem["category"];
  accent: string;
  span?: string;
  layerNum: string;
  layerTitle: string;
}> = [
  { name: "Languages", accent: "var(--color-orange)", span: "lg:col-span-2", layerNum: "01", layerTitle: "Core Languages" },
  { name: "Backend", accent: "var(--color-butter)", span: "lg:col-span-2", layerNum: "02", layerTitle: "API, Auth & Services" },
  { name: "Frontend", accent: "var(--color-mint)", span: "lg:col-span-2", layerNum: "03", layerTitle: "Client & Interface" },
  { name: "Data", accent: "var(--color-sky)", span: "lg:col-span-3", layerNum: "04", layerTitle: "Storage & ML Inference" },
  { name: "Tools", accent: "var(--color-pink)", span: "lg:col-span-3", layerNum: "05", layerTitle: "CI/CD & Developer Tooling" },
];

function CategoryIcon({ category, size = 16 }: { category: TechItem["category"]; size?: number }) {
  switch (category) {
    case "Languages":
      return <Braces size={size} aria-hidden="true" />;
    case "Backend":
      return <Server size={size} aria-hidden="true" />;
    case "Frontend":
      return <Layers size={size} aria-hidden="true" />;
    case "Data":
      return <Database size={size} aria-hidden="true" />;
    case "Tools":
      return <Wrench size={size} aria-hidden="true" />;
  }
}

function TechBadgeIcon({ name }: { name: string }) {
  if (name.includes("JWT")) return <Lock size={14} aria-hidden="true" />;
  if (name.includes("XGBoost")) return <Cpu size={14} aria-hidden="true" />;
  if (name.includes("Git")) return <GitBranch size={14} aria-hidden="true" />;
  if (name.includes("Anthropic")) return <Sparkles size={14} aria-hidden="true" />;
  return null;
}

/* ============================================================================
 * OPTION 1: Architectural Bento Matrix + Tech Monograms
 * ========================================================================== */
export function StackBentoMatrix() {
  const [hovered, setHovered] = useState<TechItem | null>(null);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-5">
        {CATEGORIES.map((cat) => {
          const items = TECH_ITEMS.filter((t) => t.category === cat.name);
          return (
            <div
              key={cat.name}
              className={`nb-card p-5 flex flex-col justify-between ${cat.span ?? ""}`}
              style={{ ["--accent" as string]: cat.accent } as CSSProperties}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span
                    className="nb-pill flex items-center gap-1.5"
                    style={{ ["--pill-bg" as string]: cat.accent } as CSSProperties}
                  >
                    <CategoryIcon category={cat.name} size={13} />
                    {cat.name}
                  </span>
                  <span className="font-mono text-[11px] text-paper-dim">
                    {String(items.length).padStart(2, "0")}
                  </span>
                </div>

                <div
                  className={`grid grid-cols-1 ${
                    cat.span === "lg:col-span-3" ? "sm:grid-cols-2" : ""
                  } gap-2.5`}
                >
                  {items.map((item) => {
                    const extraIcon = TechBadgeIcon({ name: item.name });
                    return (
                      <button
                        key={item.name}
                        type="button"
                        onMouseEnter={() => setHovered(item)}
                        onFocus={() => setHovered(item)}
                        onMouseLeave={() => setHovered(null)}
                        className="group flex items-center gap-3 rounded-xl border-2 border-edge bg-ink px-3 py-2.5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:bg-ink-surface cursor-pointer"
                      >
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-edge font-mono text-xs font-bold text-cocoa transition-transform group-hover:scale-105"
                          style={{ backgroundColor: item.accent }}
                        >
                          {extraIcon ?? item.short}
                        </span>
                        <span className="min-w-0">
                          <span className="block font-display text-sm font-bold text-paper truncate">
                            {item.name}
                          </span>
                          <span className="block font-mono text-[10px] text-paper-dim truncate">
                            {item.role}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live readout bar */}
      <div className="nb-card px-4 py-3 flex items-center justify-between gap-4 font-mono text-xs">
        <span className="text-paper-dim">
          {hovered ? (
            <>
              <span className="text-signal font-bold">{hovered.name}</span> — {hovered.role}
            </>
          ) : (
            "Hover any tile to inspect its role in my stack."
          )}
        </span>
        <span className="text-paper-dim hidden sm:inline">
          {TECH_ITEMS.length} technologies
        </span>
      </div>
    </div>
  );
}

/* ============================================================================
 * OPTION 2: Systems Architecture Stack Layers
 * ========================================================================== */
export function StackSystemLayers() {
  const layers: Array<TechItem["category"]> = [
    "Frontend",
    "Backend",
    "Data",
    "Languages",
    "Tools",
  ];

  return (
    <div className="relative space-y-4">
      {layers.map((layerName, idx) => {
        const meta = CATEGORIES.find((c) => c.name === layerName)!;
        const items = TECH_ITEMS.filter((t) => t.category === layerName);

        return (
          <div
            key={layerName}
            className="nb-card nb-card--lift p-4 sm:p-5 flex flex-col md:flex-row md:items-center gap-4 md:gap-6"
            style={{ ["--accent" as string]: meta.accent } as CSSProperties}
          >
            <div className="flex items-center gap-3 md:w-60 shrink-0">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-edge font-mono text-xs font-bold text-cocoa"
                style={{ backgroundColor: meta.accent }}
              >
                0{idx + 1}
              </span>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-paper-dim">
                  {meta.name}
                </p>
                <p className="font-display text-base font-bold text-paper leading-tight">
                  {meta.layerTitle}
                </p>
              </div>
            </div>

            <div className="h-px md:h-9 w-full md:w-px bg-line shrink-0" aria-hidden="true" />

            <div className="flex flex-wrap gap-2.5 flex-1">
              {items.map((item) => (
                <div
                  key={item.name}
                  className="group flex items-center gap-2.5 rounded-xl border-2 border-edge bg-ink px-3.5 py-2 transition-all duration-150 hover:-translate-y-0.5 hover:bg-signal-subtle"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-edge shrink-0"
                    style={{ backgroundColor: item.accent }}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs font-semibold text-paper">
                    {item.name}
                  </span>
                  <span className="hidden sm:inline font-mono text-[10px] text-paper-dim border-l border-line pl-2">
                    {item.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================================
 * OPTION 3: Filterable Spec Sheet Cards
 * ========================================================================== */
export function StackFilterableGrid() {
  const [activeCat, setActiveCat] = useState<"All" | TechItem["category"]>("All");
  const filtered =
    activeCat === "All"
      ? TECH_ITEMS
      : TECH_ITEMS.filter((t) => t.category === activeCat);

  const tabs: Array<"All" | TechItem["category"]> = [
    "All",
    "Languages",
    "Backend",
    "Frontend",
    "Data",
    "Tools",
  ];

  return (
    <div className="space-y-6">
      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-2.5" role="tablist" aria-label="Filter stack by category">
        {tabs.map((tab) => {
          const isActive = activeCat === tab;
          const count =
            tab === "All"
              ? TECH_ITEMS.length
              : TECH_ITEMS.filter((t) => t.category === tab).length;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveCat(tab)}
              className={`rounded-full border-2 border-edge px-4 py-1.5 font-mono text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? "bg-signal text-cocoa shadow-[3px_3px_0_var(--color-edge)] -translate-y-0.5"
                  : "bg-ink-raised text-paper hover:bg-ink-surface"
              }`}
            >
              {tab} <span className="opacity-75">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Uniform Spec Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filtered.map((item) => (
          <div
            key={item.name}
            className="nb-card nb-card--lift p-4 flex flex-col justify-between gap-3"
            style={{ ["--accent" as string]: item.accent } as CSSProperties}
          >
            <div className="flex items-start justify-between gap-2">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-edge font-mono text-sm font-bold text-cocoa"
                style={{ backgroundColor: item.accent }}
              >
                {item.short}
              </span>
              <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-paper-dim">
                {item.category}
              </span>
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-paper">
                {item.name}
              </h3>
              <p className="font-mono text-xs text-paper-dim mt-1">
                {item.role}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * OPTION 4: Interactive Terminal Inspector + Magnetic Square Tiles
 * ========================================================================== */
export function StackTerminalTiles() {
  const [selected, setSelected] = useState<TechItem>(TECH_ITEMS[0]);
  const tileRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  function handleTileKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, globalIndex: number) {
    let nextIndex = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIndex = (globalIndex + 1) % TECH_ITEMS.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIndex = (globalIndex - 1 + TECH_ITEMS.length) % TECH_ITEMS.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = TECH_ITEMS.length - 1;
    }

    if (nextIndex >= 0) {
      e.preventDefault();
      const target = TECH_ITEMS[nextIndex];
      setSelected(target);
      tileRefs.current[target.name]?.focus();
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.45fr] gap-6 items-start">
      {/* Left: Sticky Terminal / Spec Inspector */}
      <div
        className="nb-card p-5 sm:p-6 font-mono lg:sticky lg:top-24"
        style={{ ["--accent" as string]: selected.accent } as CSSProperties}
      >
        <div className="flex items-center justify-between border-b border-line pb-3 mb-4">
          <div className="flex items-center gap-2 text-xs text-paper-dim">
            <Terminal size={14} className="text-signal" aria-hidden="true" />
            <span>stack.inspect()</span>
          </div>
          <span
            className="rounded-full border border-edge px-2.5 py-0.5 text-[10px] font-bold text-cocoa"
            style={{ backgroundColor: selected.accent }}
          >
            {selected.category}
          </span>
        </div>

        <div className="space-y-3 text-xs sm:text-sm">
          <div className="flex items-center gap-3">
            <span
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-edge font-mono text-base font-bold text-cocoa"
              style={{ backgroundColor: selected.accent }}
            >
              {selected.short}
            </span>
            <div>
              <p className="font-display text-xl font-bold text-paper">
                {selected.name}
              </p>
              <p className="text-xs text-signal">{selected.role}</p>
            </div>
          </div>

          <div className="rounded-xl border border-line bg-ink p-3.5 text-xs space-y-1.5 text-paper-dim">
            <p>
              <span className="text-paper">layer:</span>{" "}
              <span className="text-signal">&quot;{selected.category.toLowerCase()}&quot;</span>
            </p>
            <p>
              <span className="text-paper">focus:</span>{" "}
              <span>&quot;{selected.role}&quot;</span>
            </p>
            <p>
              <span className="text-paper">status:</span>{" "}
              <span className="text-status-ok">production_ready</span>
            </p>
          </div>

          <p className="text-[11px] text-paper-dim flex items-center gap-1.5 pt-1">
            <Boxes size={13} className="text-signal shrink-0" aria-hidden="true" />
            <span>Click a tile or use arrow keys to inspect.</span>
          </p>
        </div>
      </div>

      {/* Right: Tiles grouped by architectural layer */}
      <div className="space-y-5">
        {CATEGORIES.map((cat) => {
          const items = TECH_ITEMS.filter((t) => t.category === cat.name);
          return (
            <div key={cat.name} className="space-y-2.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-paper-dim flex items-center gap-2">
                <span className="text-signal font-bold">{cat.layerNum}</span>
                <span>//</span>
                <span>{cat.name}</span>
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                {items.map((item) => {
                  const globalIdx = TECH_ITEMS.findIndex((t) => t.name === item.name);
                  const isSelected = selected.name === item.name;
                  return (
                    <button
                      key={item.name}
                      ref={(el) => {
                        tileRefs.current[item.name] = el;
                      }}
                      type="button"
                      tabIndex={isSelected ? 0 : -1}
                      aria-pressed={isSelected}
                      onClick={() => setSelected(item)}
                      onKeyDown={(e) => handleTileKeyDown(e, globalIdx)}
                      className={`stack-tile-enter group relative rounded-xl border px-3 py-2.5 flex items-center gap-2.5 text-left transition-all duration-150 cursor-pointer ${
                        isSelected
                          ? "border-orange bg-ink-surface -translate-y-0.5"
                          : "border-line bg-ink-raised hover:border-line-strong hover:-translate-y-0.5"
                      }`}
                    >
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-edge font-mono text-[11px] font-bold text-cocoa transition-transform group-hover:scale-105"
                        style={{ backgroundColor: item.accent }}
                      >
                        {item.short}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-paper leading-tight">
                        {item.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
