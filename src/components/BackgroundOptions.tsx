import { useEffect, useRef } from "react";
import { useMotionPreference } from "../context/MotionContext";
import { useTheme } from "../context/ThemeContext";
import { readRgbVar, usePalette } from "../lib/palette";

export type BgOptionId = "1" | "2" | "3" | "4";

function useCanvasSetup(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  draw: (
    ctx: CanvasRenderingContext2D,
    state: {
      width: number;
      height: number;
      time: number;
      scrollY: number;
      px: number;
      py: number;
      pActive: boolean;
      clickPulse: { x: number; y: number; t: number } | null;
      isLight: boolean;
      c1: string;
      c2: string;
      c3: string;
      c4: string;
      paperRgb: string;
    },
  ) => void,
) {
  const { reducedMotion } = useMotionPreference();
  const { theme } = useTheme();
  const palette = usePalette();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isLight = theme === "light";
    const c1 = readRgbVar("--shape-1", "255, 84, 0");
    const c2 = readRgbVar("--shape-2", isLight ? "26, 20, 16" : "248, 238, 232");
    const c3 = readRgbVar("--shape-3", isLight ? "184, 56, 0" : "255, 112, 41");
    const c4 = readRgbVar("--shape-4", isLight ? "92, 75, 65" : "201, 185, 174");
    const paperRgb = readRgbVar("--shape-2", isLight ? "26, 20, 16" : "248, 238, 232");

    let width = window.innerWidth;
    let height = window.innerHeight;
    let scrollY = window.scrollY;
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false };
    let clickPulse: { x: number; y: number; t: number } | null = null;
    let rafId = 0;

    function resize() {
      if (!canvas || !ctx) return;
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function onMove(e: PointerEvent) {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      if (!pointer.active) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
      }
      pointer.active = true;
    }

    function onLeave() {
      pointer.active = false;
      pointer.tx = -9999;
      pointer.ty = -9999;
    }

    function onDown(e: PointerEvent) {
      clickPulse = { x: e.clientX, y: e.clientY, t: performance.now() / 1000 };
    }

    function onScroll() {
      scrollY = window.scrollY;
    }

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    const render = (now: number) => {
      const time = now / 1000;
      if (pointer.active) {
        pointer.x += (pointer.tx - pointer.x) * 0.16;
        pointer.y += (pointer.ty - pointer.y) * 0.16;
      } else {
        pointer.x += (-9999 - pointer.x) * 0.08;
        pointer.y += (-9999 - pointer.y) * 0.08;
      }

      if (clickPulse && time - clickPulse.t > 1.8) {
        clickPulse = null;
      }

      ctx.clearRect(0, 0, width, height);
      draw(ctx, {
        width,
        height,
        time: reducedMotion ? 0 : time,
        scrollY,
        px: pointer.x,
        py: pointer.y,
        pActive: pointer.active,
        clickPulse,
        isLight,
        c1,
        c2,
        c3,
        c4,
        paperRgb,
      });

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    if (reducedMotion) {
      render(0);
    } else {
      rafId = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", onScroll);
    };
  }, [canvasRef, draw, reducedMotion, theme, palette]);
}

/* ============================================================================
 * OPTION 1: Architectural Blueprint Grid & Magnetic Crosshairs (Swiss / CAD)
 * ========================================================================== */
export function BgBlueprintGrid() {
  const ref = useRef<HTMLCanvasElement>(null);

  useCanvasSetup(ref, (ctx, s) => {
    const cell = s.width < 640 ? 48 : 64;
    const majorEvery = 4;
    const scrollOffset = (s.scrollY * 0.18) % (cell * majorEvery);
    const cols = Math.ceil(s.width / cell) + 2;
    const rows = Math.ceil(s.height / cell) + majorEvery + 2;

    // Subtle diagonal architectural construction lines
    ctx.save();
    ctx.strokeStyle = `rgba(${s.paperRgb}, ${s.isLight ? 0.045 : 0.035})`;
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.moveTo(s.width * 0.72, 0);
    ctx.lineTo(s.width * 0.42, s.height);
    ctx.moveTo(s.width * 0.88, 0);
    ctx.lineTo(s.width * 0.58, s.height);
    ctx.stroke();
    ctx.restore();

    // Orthogonal grid lines
    for (let i = 0; i <= cols; i++) {
      const x = i * cell;
      const isMajor = i % majorEvery === 0;
      ctx.strokeStyle = `rgba(${s.paperRgb}, ${
        isMajor ? (s.isLight ? 0.09 : 0.075) : s.isLight ? 0.035 : 0.028
      })`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, s.height);
      ctx.stroke();
    }

    for (let j = -majorEvery; j <= rows; j++) {
      const y = j * cell - scrollOffset;
      if (y < -cell || y > s.height + cell) continue;
      const isMajor = ((j % majorEvery) + majorEvery) % majorEvery === 0;
      ctx.strokeStyle = `rgba(${s.paperRgb}, ${
        isMajor ? (s.isLight ? 0.09 : 0.075) : s.isLight ? 0.035 : 0.028
      })`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(s.width, y);
      ctx.stroke();
    }

    // Highlighted architectural quadrants (slow ambient breath)
    const accentCells = [
      { cx: Math.floor(cols * 0.78), cy: 2, color: s.c1 },
      { cx: Math.floor(cols * 0.85), cy: 5, color: s.c3 },
      { cx: Math.floor(cols * 0.14), cy: 6, color: s.c2 },
    ];
    accentCells.forEach((ac, idx) => {
      const x = ac.cx * cell;
      const y = ac.cy * cell - (scrollOffset % cell);
      const pulse = 0.04 + 0.025 * Math.sin(s.time * 0.9 + idx * 2.1);
      ctx.fillStyle = `rgba(${ac.color}, ${pulse})`;
      ctx.fillRect(x, y, cell, cell);
      ctx.strokeStyle = `rgba(${ac.color}, ${pulse * 3})`;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, cell - 1, cell - 1);
    });

    // Cursor magnetic crosshair & illuminated intersection nodes
    const radius = 210;
    for (let i = 0; i <= cols; i++) {
      for (let j = -majorEvery; j <= rows; j++) {
        const x = i * cell;
        const y = j * cell - scrollOffset;
        if (y < -10 || y > s.height + 10) continue;

        const isMajor = i % majorEvery === 0 && ((j % majorEvery) + majorEvery) % majorEvery === 0;
        const dx = s.px - x;
        const dy = s.py - y;
        const dist = Math.hypot(dx, dy);

        if (dist < radius && s.pActive) {
          const t = 1 - dist / radius;
          const arm = 4 + t * 5;
          ctx.strokeStyle = `rgba(${s.c1}, ${0.22 + t * 0.55})`;
          ctx.lineWidth = 1 + t * 0.8;
          ctx.beginPath();
          ctx.moveTo(x - arm, y);
          ctx.lineTo(x + arm, y);
          ctx.moveTo(x, y - arm);
          ctx.lineTo(x, y + arm);
          ctx.stroke();

          if (dist < cell * 0.85) {
            ctx.fillStyle = `rgba(${s.c1}, ${0.08 * t})`;
            ctx.fillRect(x, y, cell, cell);
          }
        } else if (isMajor) {
          ctx.strokeStyle = `rgba(${s.paperRgb}, ${s.isLight ? 0.22 : 0.18})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x - 4, y);
          ctx.lineTo(x + 4, y);
          ctx.moveTo(x, y - 4);
          ctx.lineTo(x, y + 4);
          ctx.stroke();
        }
      }
    }

    // Click pulse ring
    if (s.clickPulse) {
      const age = s.time - s.clickPulse.t;
      const r = age * 260;
      const alpha = Math.max(0, 1 - age / 1.4) * 0.35;
      ctx.strokeStyle = `rgba(${s.c1}, ${alpha})`;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(s.clickPulse.x - r, s.clickPulse.y - r, r * 2, r * 2);
    }
  });

  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 pointer-events-none z-0" />;
}

/* ============================================================================
 * OPTION 2: Isometric Wireframe Cube Lattice (3D Depth)
 * ========================================================================== */
export function BgIsometricLattice() {
  const ref = useRef<HTMLCanvasElement>(null);

  useCanvasSetup(ref, (ctx, s) => {
    const size = s.width < 640 ? 44 : 58;
    const dx = size * Math.sqrt(3);
    const dy = size * 1.5;
    const scrollShift = (s.scrollY * 0.15) % (dy * 2);

    const cols = Math.ceil(s.width / dx) + 3;
    const rows = Math.ceil(s.height / dy) + 4;

    const drawHexOutline = (cx: number, cy: number, r: number, stroke: string, fill?: string) => {
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const angle = (Math.PI / 3) * k - Math.PI / 6;
        const vx = cx + r * Math.cos(angle);
        const vy = cy + r * Math.sin(angle);
        if (k === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    const drawIsoCube = (cx: number, cy: number, r: number, colorRgb: string, intensity: number) => {
      // Top face
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + r * 0.866, cy - r * 0.5);
      ctx.lineTo(cx, cy - r);
      ctx.lineTo(cx - r * 0.866, cy - r * 0.5);
      ctx.closePath();
      ctx.fillStyle = `rgba(${colorRgb}, ${0.09 * intensity})`;
      ctx.fill();

      // Right face
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + r * 0.866, cy - r * 0.5);
      ctx.lineTo(cx + r * 0.866, cy + r * 0.5);
      ctx.lineTo(cx, cy + r);
      ctx.closePath();
      ctx.fillStyle = `rgba(${colorRgb}, ${0.045 * intensity})`;
      ctx.fill();

      // Left face
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - r * 0.866, cy - r * 0.5);
      ctx.lineTo(cx - r * 0.866, cy + r * 0.5);
      ctx.lineTo(cx, cy + r);
      ctx.closePath();
      ctx.fillStyle = `rgba(${colorRgb}, ${0.025 * intensity})`;
      ctx.fill();

      // Crisp inner Y-ribs
      ctx.strokeStyle = `rgba(${colorRgb}, ${0.22 * intensity})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx, cy + r);
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + r * 0.866, cy - r * 0.5);
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - r * 0.866, cy - r * 0.5);
      ctx.stroke();
    };

    for (let row = -2; row < rows; row++) {
      for (let col = -1; col < cols; col++) {
        const cx = col * dx + (row % 2 === 0 ? 0 : dx * 0.5);
        const cy = row * dy - scrollShift;

        const hash = Math.abs(Math.sin(col * 12.9898 + row * 78.233) * 43758.5453) % 1;
        const dist = s.pActive ? Math.hypot(s.px - cx, s.py - cy) : 9999;
        const cursorT = Math.max(0, 1 - dist / 210);

        let pulseT = 0;
        if (s.clickPulse) {
          const age = s.time - s.clickPulse.t;
          const ringR = age * 280;
          const dClick = Math.abs(Math.hypot(s.clickPulse.x - cx, s.clickPulse.y - cy) - ringR);
          if (dClick < 60) pulseT = (1 - dClick / 60) * Math.max(0, 1 - age / 1.5);
        }

        const baseAlpha = s.isLight ? 0.065 : 0.05;
        drawHexOutline(cx, cy, size, `rgba(${s.paperRgb}, ${baseAlpha + cursorT * 0.14})`);

        // Subtle ambient breathing cubes on ~14% of cells, plus cursor-lit cubes
        const ambientWave = 0.5 + 0.5 * Math.sin(s.time * 0.8 + col * 0.7 + row * 0.5);
        if (cursorT > 0.08 || pulseT > 0.08) {
          const intensity = Math.min(1.6, cursorT * 1.4 + pulseT * 1.6);
          const color = cursorT > 0.4 ? s.c1 : s.c4;
          drawIsoCube(cx, cy, size * 0.94, color, intensity);
        } else if (hash > 0.86) {
          const color = hash > 0.94 ? s.c1 : hash > 0.9 ? s.c3 : s.c2;
          drawIsoCube(cx, cy, size * 0.94, color, 0.35 + ambientWave * 0.45);
        }
      }
    }
  });

  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 pointer-events-none z-0" />;
}

/* ============================================================================
 * OPTION 3: Bauhaus Neo-Brutalist Kinetic Blocks (Architectural Poster)
 * ========================================================================== */
export function BgBauhausBlocks() {
  const ref = useRef<HTMLCanvasElement>(null);

  useCanvasSetup(ref, (ctx, s) => {
    const pxNorm = s.pActive ? (s.px / s.width - 0.5) * 2 : 0;
    const pyNorm = s.pActive ? (s.py / s.height - 0.5) * 2 : 0;
    const scrollShift = s.scrollY * 0.08;

    // Fine architectural framing grid (very subtle)
    ctx.strokeStyle = `rgba(${s.paperRgb}, ${s.isLight ? 0.045 : 0.035})`;
    ctx.lineWidth = 1;
    const vLines = [0.12, 0.5, 0.88];
    vLines.forEach((vr) => {
      const x = Math.round(s.width * vr) + 0.5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, s.height);
      ctx.stroke();
    });

    // Top-right Bauhaus Quarter-Circle & Concentric Ring
    {
      const cx = s.width * 0.88 + pxNorm * -18;
      const cy = s.height * 0.18 + pyNorm * -14 - scrollShift * 0.4;
      const r = Math.min(s.width, s.height) * 0.22;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.sin(s.time * 0.25) * 0.04);

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, Math.PI * 0.5, Math.PI * 1.5);
      ctx.closePath();
      ctx.fillStyle = `rgba(${s.c1}, ${s.isLight ? 0.09 : 0.075})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(${s.c1}, ${s.isLight ? 0.28 : 0.22})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Inner orbital ring
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${s.paperRgb}, ${s.isLight ? 0.12 : 0.09})`;
      ctx.setLineDash([5, 7]);
      ctx.stroke();
      ctx.restore();
    }

    // Mid-right Stepped Neo-Brutalist Frame
    {
      const x = s.width * 0.72 + pxNorm * 14;
      const y = s.height * 0.56 + pyNorm * 12 - scrollShift * 0.6;
      const w = Math.min(220, s.width * 0.22);
      const h = w * 1.15;

      ctx.save();
      // Hard offset shadow frame
      ctx.strokeStyle = `rgba(${s.c2}, ${s.isLight ? 0.24 : 0.18})`;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 12, y + 12, w, h);

      ctx.fillStyle = `rgba(${s.c3}, ${s.isLight ? 0.055 : 0.045})`;
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = `rgba(${s.paperRgb}, ${s.isLight ? 0.16 : 0.12})`;
      ctx.strokeRect(x, y, w, h);

      // Diagonal divider
      ctx.beginPath();
      ctx.moveTo(x, y + h);
      ctx.lineTo(x + w, y);
      ctx.strokeStyle = `rgba(${s.c3}, ${s.isLight ? 0.26 : 0.2})`;
      ctx.stroke();
      ctx.restore();
    }

    // Bottom-left Bauhaus Sliced Triangle & Crosshair
    {
      const bx = s.width * 0.09 + pxNorm * -12;
      const by = s.height * 0.78 + pyNorm * 16 - scrollShift * 0.3;
      const sz = Math.min(180, s.width * 0.18);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + sz, by + sz * 0.35);
      ctx.lineTo(bx + sz * 0.25, by - sz * 0.75);
      ctx.closePath();
      ctx.fillStyle = `rgba(${s.c4}, ${s.isLight ? 0.08 : 0.065})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(${s.c4}, ${s.isLight ? 0.28 : 0.22})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Solid geometric dot accent
      ctx.beginPath();
      ctx.arc(bx + sz * 0.85, by - sz * 0.45, 10, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${s.c1}, ${s.isLight ? 0.4 : 0.32})`;
      ctx.fill();
      ctx.restore();
    }

    // Top-left minimal Swiss ruler ticks
    {
      const rx = s.width * 0.06 + pxNorm * 8;
      const ry = s.height * 0.16 + pyNorm * 8;
      ctx.strokeStyle = `rgba(${s.paperRgb}, ${s.isLight ? 0.18 : 0.14})`;
      ctx.lineWidth = 1;
      for (let t = 0; t < 8; t++) {
        const len = t % 2 === 0 ? 16 : 8;
        ctx.beginPath();
        ctx.moveTo(rx, ry + t * 14);
        ctx.lineTo(rx + len, ry + t * 14);
        ctx.stroke();
      }
    }
  });

  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 pointer-events-none z-0" />;
}

/* ============================================================================
 * OPTION 4: Generative Truchet Circuit Tiles (Systems & Flow)
 * ========================================================================== */
export function BgTruchetTiles() {
  const ref = useRef<HTMLCanvasElement>(null);

  useCanvasSetup(ref, (ctx, s) => {
    const tile = s.width < 640 ? 52 : 68;
    const scrollOffset = (s.scrollY * 0.16) % (tile * 2);
    const cols = Math.ceil(s.width / tile) + 2;
    const rows = Math.ceil(s.height / tile) + 3;

    // Faint cell grid
    ctx.strokeStyle = `rgba(${s.paperRgb}, ${s.isLight ? 0.03 : 0.024})`;
    ctx.lineWidth = 1;

    for (let r = -1; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * tile;
        const y = r * tile - scrollOffset;
        if (y < -tile || y > s.height + tile) continue;

        const cx = x + tile * 0.5;
        const cy = y + tile * 0.5;
        const dist = s.pActive ? Math.hypot(s.px - cx, s.py - cy) : 9999;
        const cursorT = Math.max(0, 1 - dist / 195);

        // Deterministic orientation with slow periodic flip on select tiles
        const seed = Math.abs(Math.sin(c * 17.13 + r * 31.71) * 9173.13) % 1;
        const flipPhase = Math.floor(s.time * 0.22 + seed * 10);
        const variant = (Math.floor(seed * 4) + (seed > 0.72 ? flipPhase : 0)) % 2;

        const baseAlpha = s.isLight ? 0.095 : 0.075;
        const activeAlpha = cursorT * 0.42;

        ctx.strokeStyle =
          cursorT > 0.12
            ? `rgba(${seed > 0.5 ? s.c1 : s.c3}, ${baseAlpha + activeAlpha})`
            : `rgba(${s.paperRgb}, ${baseAlpha})`;
        ctx.lineWidth = cursorT > 0.15 ? 1.5 + cursorT * 1.2 : 1.1;

        const half = tile * 0.5;
        ctx.beginPath();
        if (variant === 0) {
          // Top-left & bottom-right quarter arcs
          ctx.arc(x, y, half, 0, Math.PI * 0.5);
          ctx.moveTo(x + tile, y + half);
          ctx.arc(x + tile, y + tile, half, Math.PI, Math.PI * 1.5);
        } else {
          // Top-right & bottom-left quarter arcs
          ctx.arc(x + tile, y, half, Math.PI * 0.5, Math.PI);
          ctx.moveTo(x + half, y + tile);
          ctx.arc(x, y + tile, half, Math.PI * 1.5, Math.PI * 2);
        }
        ctx.stroke();

        // Tiny junction dot when highlighted
        if (cursorT > 0.45) {
          ctx.fillStyle = `rgba(${s.c1}, ${cursorT * 0.65})`;
          ctx.beginPath();
          ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  });

  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 pointer-events-none z-0" />;
}
