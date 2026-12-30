import { readRgbVar, usePalette } from "../lib/palette";
import { useEffect, useRef } from "react";
import { useMotionPreference } from "../context/MotionContext";
import { useTheme } from "../context/ThemeContext";

/* ============================================================================
 * TWEAKABLE CONFIGURATION
 * Adjust shape density, speed, palette, and interaction physics here.
 * ========================================================================== */
const GEO_CONFIG = {
  /** Base shape count on desktop vs. mobile/tablet viewports */
  desktopCount: 34,
  mobileCount: 14,
  mobileBreakpoint: 768,

  /** Natural drift speed multiplier (lower = calmer ambient motion) */
  baseSpeed: 0.28,
  rotationSpeed: 0.0045,
  pulseSpeed: 1.4,

  /** Mouse / pointer interaction radius in CSS pixels */
  cursorRadius: 150,
  /** Positive = repel away from cursor, negative = gently attract */
  cursorForce: 0.55,
  /** Spring return strength & velocity damping (0–1) */
  springReturn: 0.028,
  damping: 0.88,

  /** Proximity constellation line thresholds (CSS pixels) */
  linkDistance: 145,
  cursorLinkDistance: 165,

  /** Scroll-driven 3D parallax strength */
  parallaxStrength: 0.22,

  /** Expanding geometric ripple on click */
  rippleSpeed: 4.6,
  rippleMaxRadius: 210,

  /** Color palettes (kept low-opacity so foreground text stays readable) */
  palettes: {
    dark: {
      primary: "255, 122, 41", // orange
      colors: [
        "255, 122, 41", // orange
        "255, 216, 107", // butter
        "127, 214, 176", // mint
        "142, 197, 255", // sky
        "255, 143, 177", // pink
      ],
      lineOpacity: 0.22,
      cursorLineOpacity: 0.4,
      minShapeOpacity: 0.3,
      maxShapeOpacity: 0.58,
    },
    light: {
      primary: "224, 90, 10",
      colors: [
        "224, 90, 10", // orange
        "214, 150, 0", // amber
        "20, 150, 100", // green
        "40, 120, 210", // blue
        "220, 70, 120", // pink
      ],
      lineOpacity: 0.2,
      cursorLineOpacity: 0.36,
      minShapeOpacity: 0.3,
      maxShapeOpacity: 0.55,
    },
  },
} as const;

type ShapeKind = "triangle" | "hexagon" | "circle" | "diamond" | "plus" | "star";

interface GeoShape {
  kind: ShapeKind;
  filled: boolean;
  colorIdx: number;
  /** Anchor / home position in viewport coordinates */
  x: number;
  y: number;
  /** Spring offset from natural drift position */
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  /** Natural drift velocity */
  dx: number;
  dy: number;
  /** Depth layer (0.35 = far, 1.0 = near) for 3D scroll parallax */
  depth: number;
  size: number;
  rotation: number;
  rotSpeed: number;
  pulsePhase: number;
  baseOpacity: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  sides: 6 | 3 | 0; // hexagon, triangle, or hollow circle
}

function createShape(width: number, height: number, index: number): GeoShape {
  const kinds: ShapeKind[] = ["triangle", "star", "circle", "plus", "hexagon", "diamond"];
  const kind = kinds[index % kinds.length];
  const depth = 0.35 + Math.random() * 0.65;
  const { minShapeOpacity, maxShapeOpacity } = GEO_CONFIG.palettes.dark;

  return {
    kind,
    filled: Math.random() < 0.32, // balanced mix of wireframe & subtly filled
    colorIdx: Math.floor(Math.random() * 5),
    x: Math.random() * width,
    y: Math.random() * height,
    ox: 0,
    oy: 0,
    vx: 0,
    vy: 0,
    dx: (Math.random() - 0.5) * GEO_CONFIG.baseSpeed * depth * 2,
    dy: (Math.random() - 0.5) * GEO_CONFIG.baseSpeed * depth * 2,
    depth,
    size: (kind === "circle" ? 8 : 11) + depth * 22 + Math.random() * 6,
    rotation: Math.random() * Math.PI * 2,
    rotSpeed:
      (Math.random() - 0.5) * GEO_CONFIG.rotationSpeed * (0.6 + depth),
    pulsePhase: Math.random() * Math.PI * 2,
    baseOpacity:
      minShapeOpacity + Math.random() * (maxShapeOpacity - minShapeOpacity),
  };
}

function traceStar(ctx: CanvasRenderingContext2D, radius: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? radius : radius * 0.45;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function tracePlus(ctx: CanvasRenderingContext2D, radius: number) {
  const t = radius * 0.34;
  ctx.beginPath();
  ctx.moveTo(-t, -radius);
  ctx.lineTo(t, -radius);
  ctx.lineTo(t, -t);
  ctx.lineTo(radius, -t);
  ctx.lineTo(radius, t);
  ctx.lineTo(t, t);
  ctx.lineTo(t, radius);
  ctx.lineTo(-t, radius);
  ctx.lineTo(-t, t);
  ctx.lineTo(-radius, t);
  ctx.lineTo(-radius, -t);
  ctx.lineTo(-t, -t);
  ctx.closePath();
}

function tracePolygon(
  ctx: CanvasRenderingContext2D,
  sides: number,
  radius: number
) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const angle = (i * Math.PI * 2) / sides - Math.PI / 2;
    const px = Math.cos(angle) * radius;
    const py = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

/**
 * Lightweight 60fps interactive geometric background canvas.
 * - Fixed behind all content (`z-index: -1`, `pointer-events: none`).
 * - Responds to pointer repulsion/tilt, proximity constellations, click ripples, and scroll parallax.
 * - Automatically adapts to Dark/Light theme, mobile density, DPR, `prefers-reduced-motion`, and tab visibility.
 */
export default function GeometricBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { reducedMotion } = useMotionPreference();
  const { theme } = useTheme();
  const paletteId = usePalette();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const basePalette = GEO_CONFIG.palettes[theme];
    const shapeColors = [1, 2, 3, 4, 5].map((n, i) =>
      readRgbVar(`--shape-${n}`, basePalette.colors[i])
    );
    const palette = {
      ...basePalette,
      colors: shapeColors,
      primary: shapeColors[0],
    };
    const pointer = { x: -9999, y: -9999, active: false };
    let width = window.innerWidth;
    let height = window.innerHeight;
    let scrollY = window.scrollY;
    let shapes: GeoShape[] = [];
    const ripples: Ripple[] = [];

    function initShapes() {
      const targetCount =
        width < GEO_CONFIG.mobileBreakpoint
          ? GEO_CONFIG.mobileCount
          : GEO_CONFIG.desktopCount;
      shapes = Array.from({ length: targetCount }, (_, i) =>
        createShape(width, height, i)
      );
    }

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

      const expectedCount =
        width < GEO_CONFIG.mobileBreakpoint
          ? GEO_CONFIG.mobileCount
          : GEO_CONFIG.desktopCount;
      if (shapes.length !== expectedCount) {
        initShapes();
      }
    }

    /** Compute screen Y with seamless wrapping & 3D parallax offset */
    function getScreenPos(s: GeoShape): { sx: number; sy: number } {
      const pad = 48;
      const spanY = height + pad * 2;
      const rawY = s.y + s.oy - scrollY * GEO_CONFIG.parallaxStrength * s.depth;
      const wrappedY = ((((rawY + pad) % spanY) + spanY) % spanY) - pad;
      return { sx: s.x + s.ox, sy: wrappedY };
    }

    function renderFrame(timeSec: number, advance: boolean) {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      const screenPositions: { sx: number; sy: number; shape: GeoShape }[] = [];

      // 1. Update shape physics & ambient drift
      for (const s of shapes) {
        if (advance) {
          s.x += s.dx;
          s.y += s.dy;
          s.rotation += s.rotSpeed;

          // Wrap horizontally across edges smoothly
          const pad = 48;
          if (s.x < -pad) s.x = width + pad;
          else if (s.x > width + pad) s.x = -pad;
          if (s.y < -pad) s.y = height + pad;
          else if (s.y > height + pad) s.y = -pad;

          // Cursor repulsion & subtle tilt toward pointer
          if (pointer.active) {
            const { sx, sy } = getScreenPos(s);
            const dx = sx - pointer.x;
            const dy = sy - pointer.y;
            const dist = Math.hypot(dx, dy);

            if (dist > 0.001 && dist < GEO_CONFIG.cursorRadius) {
              const strength =
                (1 - dist / GEO_CONFIG.cursorRadius) *
                GEO_CONFIG.cursorForce *
                (0.7 + s.depth * 0.5);
              s.vx += (dx / dist) * strength;
              s.vy += (dy / dist) * strength;

              // Gently tilt rotation toward pointer angle
              const targetAngle = Math.atan2(dy, dx);
              const diff = Math.atan2(
                Math.sin(targetAngle - s.rotation),
                Math.cos(targetAngle - s.rotation)
              );
              s.rotation += diff * 0.02;
            }
          }

          // Spring back to natural drift position
          s.vx += -s.ox * GEO_CONFIG.springReturn;
          s.vy += -s.oy * GEO_CONFIG.springReturn;
          s.vx *= GEO_CONFIG.damping;
          s.vy *= GEO_CONFIG.damping;
          s.ox += s.vx;
          s.oy += s.vy;
        }

        const pos = getScreenPos(s);
        screenPositions.push({ sx: pos.sx, sy: pos.sy, shape: s });
      }

      // 2. Constellation / proximity connecting vector lines
      ctx.lineWidth = 1.4;
      for (let i = 0; i < screenPositions.length; i++) {
        const a = screenPositions[i];

        for (let j = i + 1; j < screenPositions.length; j++) {
          const b = screenPositions[j];
          const dist = Math.hypot(a.sx - b.sx, a.sy - b.sy);
          if (dist < GEO_CONFIG.linkDistance) {
            const alpha =
              (1 - dist / GEO_CONFIG.linkDistance) * palette.lineOpacity;
            const rgb = palette.colors[a.shape.colorIdx];
            ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }

        // Faint vector line from nearby shapes to cursor
        if (pointer.active) {
          const cDist = Math.hypot(a.sx - pointer.x, a.sy - pointer.y);
          if (cDist < GEO_CONFIG.cursorLinkDistance) {
            const alpha =
              (1 - cDist / GEO_CONFIG.cursorLinkDistance) *
              palette.cursorLineOpacity;
            ctx.strokeStyle = `rgba(${palette.primary}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      // 3. Draw wireframe & subtly filled geometric shapes
      for (const { sx, sy, shape: s } of screenPositions) {
        const pulse =
          1 + Math.sin(timeSec * GEO_CONFIG.pulseSpeed + s.pulsePhase) * 0.08;
        const r = s.size * pulse;
        const rgb = palette.colors[s.colorIdx];
        const strokeAlpha = Math.min(0.62, Math.max(0.3, s.baseOpacity));

        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(s.rotation);

        if (s.kind === "triangle") {
          tracePolygon(ctx, 3, r);
        } else if (s.kind === "hexagon") {
          tracePolygon(ctx, 6, r);
        } else if (s.kind === "diamond") {
          tracePolygon(ctx, 4, r);
        } else if (s.kind === "star") {
          traceStar(ctx, r * 1.1);
        } else if (s.kind === "plus") {
          tracePlus(ctx, r * 0.9);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
        }

        if (s.filled) {
          ctx.fillStyle = `rgba(${rgb}, ${(strokeAlpha * 0.35).toFixed(3)})`;
          ctx.fill();
        }
        ctx.strokeStyle = `rgba(${rgb}, ${strokeAlpha.toFixed(3)})`;
        ctx.lineWidth = s.depth > 0.72 ? 2.4 : 1.7;
        ctx.lineJoin = "round";
        ctx.stroke();

        ctx.restore();
      }

      // 4. Expanding geometric shockwaves on click
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        if (advance) {
          rp.radius += GEO_CONFIG.rippleSpeed;
          rp.alpha = Math.max(
            0,
            (1 - rp.radius / GEO_CONFIG.rippleMaxRadius) * 0.55
          );
          if (rp.radius >= GEO_CONFIG.rippleMaxRadius || rp.alpha <= 0.005) {
            ripples.splice(i, 1);
            continue;
          }
        }

        ctx.save();
        ctx.translate(rp.x, rp.y);
        ctx.rotate(rp.radius * 0.008);
        if (rp.sides === 0) {
          ctx.beginPath();
          ctx.arc(0, 0, rp.radius, 0, Math.PI * 2);
        } else {
          tracePolygon(ctx, rp.sides, rp.radius);
        }
        ctx.strokeStyle = `rgba(${palette.primary}, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.restore();
      }
    }

    initShapes();
    resize();

    // Respect prefers-reduced-motion & manual Motion toggle: render static frame
    if (reducedMotion) {
      renderFrame(0, false);
      const handleStaticResize = () => {
        resize();
        renderFrame(0, false);
      };
      const handleStaticScroll = () => {
        scrollY = window.scrollY;
        renderFrame(0, false);
      };
      window.addEventListener("resize", handleStaticResize);
      window.addEventListener("scroll", handleStaticScroll, { passive: true });
      return () => {
        window.removeEventListener("resize", handleStaticResize);
        window.removeEventListener("scroll", handleStaticScroll);
      };
    }

    let raf = 0;
    let running = true;
    const startMs = performance.now();

    function loop(now: number) {
      if (!running || document.hidden) return;
      renderFrame((now - startMs) / 1000, true);
      raf = requestAnimationFrame(loop);
    }

    function handlePointerMove(e: PointerEvent) {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    }

    function handlePointerLeave() {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    }

    function handleClick(e: MouseEvent) {
      const cycle: (6 | 3 | 0)[] = [6, 0, 3];
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 10,
        alpha: 0.55,
        sides: cycle[ripples.length % cycle.length],
      });

      // Gentle radial impulse on shapes near the click
      for (const s of shapes) {
        const { sx, sy } = getScreenPos(s);
        const dx = sx - e.clientX;
        const dy = sy - e.clientY;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.001 && dist < GEO_CONFIG.rippleMaxRadius) {
          const push = (1 - dist / GEO_CONFIG.rippleMaxRadius) * 2.4 * s.depth;
          s.vx += (dx / dist) * push;
          s.vy += (dy / dist) * push;
        }
      }
    }

    function handleScroll() {
      scrollY = window.scrollY;
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    }

    raf = requestAnimationFrame(loop);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("click", handleClick);
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("click", handleClick);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [reducedMotion, theme, paletteId]);

  return (
    <canvas
      ref={canvasRef}
      style={{ zIndex: -1 }}
      className="fixed inset-0 pointer-events-none"
      aria-hidden="true"
    />
  );
}
