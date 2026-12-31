import { useState } from "react";
import type { ArchEdge, ArchNode } from "../data/projects";

interface ArchitectureDiagramProps {
  nodes: ArchNode[];
  edges: ArchEdge[];
  projectName: string;
}

export default function ArchitectureDiagram({
  nodes,
  edges,
  projectName,
}: ArchitectureDiagramProps) {
  const [selectedId, setSelectedId] = useState<string>(nodes[0]?.id ?? "");

  if (nodes.length === 0) return null;

  const selectedIndex = Math.max(
    0,
    nodes.findIndex((n) => n.id === selectedId)
  );
  const selectedNode = nodes[selectedIndex] ?? nodes[0];

  function handleNodeKeyDown(
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = nodes[(index + 1) % nodes.length];
      setSelectedId(next.id);
      document.getElementById(`arch-node-${next.id}`)?.focus();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      const prev = nodes[(index - 1 + nodes.length) % nodes.length];
      setSelectedId(prev.id);
      document.getElementById(`arch-node-${prev.id}`)?.focus();
    }
  }

  return (
    <div className="border border-line rounded-sm overflow-hidden bg-ink-raised">
      {/* Top schematic bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-line font-mono text-[11px] text-paper-dim">
        <span className="uppercase tracking-wider">
          System Topology // {projectName}
        </span>
        <span>Click or use arrow keys to inspect nodes</span>
      </div>

      {/* Interactive SVG + keyboard button canvas */}
      <div className="relative w-full h-72 sm:h-80 blueprint-grid overflow-hidden">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <marker
              id="arrow-muted"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="4.5"
              markerHeight="4.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--color-line-strong)" />
            </marker>
            <marker
              id="arrow-signal"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="4.5"
              markerHeight="4.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--color-signal)" />
            </marker>
          </defs>

          {edges.map((edge) => {
            const from = nodes.find((n) => n.id === edge.from);
            const to = nodes.find((n) => n.id === edge.to);
            if (!from || !to) return null;

            const isHighlighted =
              edge.from === selectedNode.id || edge.to === selectedNode.id;

            const midX = (from.x + to.x) / 2;
            const midY = (from.y + to.y) / 2;

            return (
              <g key={`${edge.from}-${edge.to}`}>
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={isHighlighted ? "var(--color-signal)" : "var(--color-line-strong)"}
                  strokeWidth={isHighlighted ? "0.65" : "0.4"}
                  strokeDasharray={isHighlighted ? undefined : "1.4 1.2"}
                  markerEnd={
                    isHighlighted ? "url(#arrow-signal)" : "url(#arrow-muted)"
                  }
                />
                {edge.label && (
                  <text
                    x={midX}
                    y={midY - 2.5}
                    textAnchor="middle"
                    fill={isHighlighted ? "var(--color-signal)" : "var(--color-paper-dim)"}
                    fontSize="3"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {edge.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {nodes.map((node, i) => {
          const active = node.id === selectedNode.id;
          return (
            <button
              key={node.id}
              id={`arch-node-${node.id}`}
              type="button"
              onClick={() => setSelectedId(node.id)}
              onKeyDown={(e) => handleNodeKeyDown(e, i)}
              aria-pressed={active}
              style={{
                left: `${node.x}%`,
                top: `${node.y}%`,
                transform: "translate(-50%, -50%)",
              }}
              className={`absolute z-10 min-w-[112px] sm:min-w-[138px] max-w-[165px] px-3 py-2 rounded-sm border text-left transition-all cursor-pointer ${
                active
                  ? "bg-ink border-signal shadow-[0_0_0_1px_var(--color-signal-dim)]"
                  : "bg-ink/95 border-line-strong hover:border-paper-dim"
              }`}
            >
              <span
                className={`block font-mono text-[9px] uppercase tracking-wider ${
                  active ? "text-signal" : "text-paper-dim"
                }`}
              >
                {node.layer}
              </span>
              <span className="block font-display text-xs sm:text-sm font-medium text-paper mt-0.5 leading-tight">
                {node.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Node Inspector below the diagram */}
      <div
        aria-live="polite"
        className="border-t border-line px-4 sm:px-5 py-4 bg-ink flex flex-col sm:flex-row sm:items-start justify-between gap-4"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
            <span className="text-signal">{selectedNode.layer}</span>
            <span className="text-paper-dim">·</span>
            <span className="text-paper">{selectedNode.label}</span>
          </div>
          <p className="text-sm text-paper-dim leading-relaxed mt-1.5 max-w-2xl">
            {selectedNode.note}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 font-mono text-[11px] text-paper-dim">
          <span>
            {String(selectedIndex + 1).padStart(2, "0")} /{" "}
            {String(nodes.length).padStart(2, "0")}
          </span>
        </div>
      </div>
    </div>
  );
}
