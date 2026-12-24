import { useEffect, useRef } from "react";
import { useMotionPreference } from "../context/MotionContext";
import { useTheme } from "../context/ThemeContext";

interface GeoNode {
  label: string;
  rx: number;
  ry: number;
  primary?: boolean;
}

const GEO_NODES: GeoNode[] = [
  { label: "23.0°N 72.6°E", rx: 0.64, ry: 0.44, primary: true },
  { label: "50.1°N 8.6°E", rx: 0.46, ry: 0.25 },
  { label: "40.7°N 74.0°W", rx: 0.21, ry: 0.31 },
  { label: "35.6°N 139.6°E", rx: 0.84, ry: 0.36 },
  { label: "1.3°N 103.8°E", rx: 0.74, ry: 0.66 },
];

const GEO_ARCS: [number, number][] = [
  [0, 1],
  [0, 3],
  [0, 4],
  [1, 2],
  [3, 4],
];

/**
 * Interactive live geographical & topographic canvas background.
 * Renders subtle elevation contours, lat/lon graticule lines, geodesic arcs,
 * and cursor-reactive cartographic highlights across every route.
 */
export default function GeoBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { reducedMotion } = useMotionPreference();
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isLight = theme === "light";
    const lineBase = isLight ? "rgba(18, 18, 18, 0.065)" : "rgba(237, 237, 237, 0.055)";
    const gridBase = isLight ? "rgba(18, 18, 18, 0.045)" : "rgba(237, 237, 237, 0.038)";
    const labelBase = isLight ? "rgba(18, 18, 18, 0.28)" : "rgba(237, 237, 237, 0.22)";
    const signalRgb = isLight ? "217, 78, 0" : "255, 122, 41";

    let width = window.innerWidth;
    let height = window.innerHeight;
    let scrollY = window.scrollY;
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false };

    function resize() {
      if (!canvas || !ctx) return;
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawFrame(timeSec: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      // Smooth pointer interpolation
      if (pointer.active) {
        pointer.x += (pointer.tx - pointer.x) * 0.14;
        pointer.y += (pointer.ty - pointer.y) * 0.14;
      }

      const scrollShift = (scrollY * 0.08) % 140;
      const gridStep = width < 640 ? 96 : 128;

      // 1. Latitude / Longitude Graticule Lines
      ctx.lineWidth = 1;
      ctx.strokeStyle = gridBase;

      for (let x = (gridStep * 0.5) % gridStep; x < width; x += gridStep) {
        ctx.beginPath();
        for (let y = 0; y <= height; y += 32) {
          const curve = Math.sin((y + scrollShift) * 0.003 + x * 0.002) * 8;
          if (y === 0) ctx.moveTo(x + curve, y);
          else ctx.lineTo(x + curve, y);
        }
        ctx.stroke();
      }

      for (let y = -scrollShift; y < height + gridStep; y += gridStep) {
        ctx.beginPath();
        for (let x = 0; x <= width; x += 40) {
          const curve = Math.cos(x * 0.0025 + timeSec * 0.15) * 6;
          if (x === 0) ctx.moveTo(x, y + curve);
          else ctx.lineTo(x, y + curve);
        }
        ctx.stroke();
      }

      // 2. Topographic Elevation Contour Isolines (cursor-reactive)
      const contourCount = 7;
      for (let c = 0; c < contourCount; c++) {
        const baseY = ((c + 0.7) / (contourCount + 0.4)) * height;
        const phase = timeSec * (0.18 + c * 0.025) + c * 1.15;

        ctx.beginPath();
        let nearCursor = false;

        for (let x = -20; x <= width + 20; x += 18) {
          const wave =
            Math.sin(x * 0.0045 + phase) * 26 +
            Math.cos(x * 0.009 - phase * 0.7) * 14 +
            Math.sin((x + scrollShift * 2) * 0.0022) * 18;

          let y = baseY + wave - (scrollShift * 0.35);

          if (pointer.active) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 220) {
              nearCursor = true;
              const push = (1 - dist / 220) * 22;
              y += dy >= 0 ? push : -push;
            }
          }

          if (x === -20) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.strokeStyle = nearCursor
          ? `rgba(${signalRgb}, 0.22)`
          : lineBase;
        ctx.lineWidth = nearCursor ? 1.2 : 1;
        ctx.stroke();
      }

      // 3. Geodesic Great-Circle Arcs & Travelling Signal Packets
      const screenNodes = GEO_NODES.map((n) => ({
        ...n,
        x: n.rx * width,
        y: n.ry * height - scrollShift * 0.2,
      }));

      for (let a = 0; a < GEO_ARCS.length; a++) {
        const [fromIdx, toIdx] = GEO_ARCS[a];
        const from = screenNodes[fromIdx];
        const to = screenNodes[toIdx];
        const cx = (from.x + to.x) * 0.5;
        const cy = Math.min(from.y, to.y) - Math.abs(from.x - to.x) * 0.18;

        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.quadraticCurveTo(cx, cy, to.x, to.y);
        ctx.strokeStyle = `rgba(${signalRgb}, 0.11)`;
        ctx.setLineDash([4, 6]);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([]);

        // Animated packet gliding along quadratic Bezier
        const t = (timeSec * 0.16 + a * 0.23) % 1;
        const inv = 1 - t;
        const px = inv * inv * from.x + 2 * inv * t * cx + t * t * to.x;
        const py = inv * inv * from.y + 2 * inv * t * cy + t * t * to.y;

        ctx.beginPath();
        ctx.arc(px, py, 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${signalRgb}, 0.65)`;
        ctx.fill();
      }

      // 4. Geographic Coordinate Waypoints
      ctx.font = '10px "IBM Plex Mono", monospace';
      for (const node of screenNodes) {
        const dist = pointer.active
          ? Math.hypot(node.x - pointer.x, node.y - pointer.y)
          : 9999;
        const highlighted = node.primary || dist < 180;

        ctx.beginPath();
        ctx.arc(node.x, node.y, node.primary ? 3 : 2, 0, Math.PI * 2);
        ctx.fillStyle = highlighted
          ? `rgba(${signalRgb}, 0.7)`
          : labelBase;
        ctx.fill();

        if (node.primary) {
          const pulseR = 6 + ((timeSec * 12) % 14);
          const pulseAlpha = Math.max(0, 0.35 - (pulseR - 6) * 0.025);
          ctx.beginPath();
          ctx.arc(node.x, node.y, pulseR, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${signalRgb}, ${pulseAlpha})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        if (width >= 768) {
          ctx.fillStyle = highlighted ? `rgba(${signalRgb}, 0.55)` : labelBase;
          ctx.fillText(node.label, node.x + 8, node.y + 3);
        }
      }

      // 5. Interactive Cartographic Pointer Reticle
      if (pointer.active) {
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 76, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${signalRgb}, 0.14)`;
        ctx.setLineDash([3, 5]);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([]);

        // Crosshair ticks
        ctx.strokeStyle = `rgba(${signalRgb}, 0.24)`;
        ctx.beginPath();
        ctx.moveTo(pointer.x - 10, pointer.y);
        ctx.lineTo(pointer.x + 10, pointer.y);
        ctx.moveTo(pointer.x, pointer.y - 10);
        ctx.lineTo(pointer.x, pointer.y + 10);
        ctx.stroke();
      }
    }

    resize();

    if (reducedMotion) {
      function handleReducedResize() {
        resize();
        drawFrame(0);
      }
      drawFrame(0);
      window.addEventListener("resize", handleReducedResize);
      return () => {
        window.removeEventListener("resize", handleReducedResize);
      };
    }

    let raf = 0;
    let running = true;
    const startMs = performance.now();

    function tick(now: number) {
      if (!running || document.hidden) return;
      drawFrame((now - startMs) / 1000);
      raf = requestAnimationFrame(tick);
    }

    function handlePointerMove(e: PointerEvent) {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      if (!pointer.active) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
      }
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
    }

    function handleScroll() {
      scrollY = window.scrollY;
    }

    function handleVisibility() {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    }

    raf = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [reducedMotion, theme]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    />
  );
}
