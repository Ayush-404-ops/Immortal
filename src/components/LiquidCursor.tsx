import { useEffect, useRef } from "react";
import { useMotionPreference } from "../context/MotionContext";
import { publishCursor } from "../lib/cursorBus";
import { readRgbVar } from "../lib/palette";

/**
 * Ambient fluid cursor trail — runs strictly on fine pointers when motion is enabled.
 * Stops its animation loop automatically once the trail settles and pauses when hidden.
 * Never hides the native OS cursor.
 */
export default function LiquidCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { reducedMotion } = useMotionPreference();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (reducedMotion) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      publishCursor(-9999, -9999);
      return;
    }

    const canHoverFine = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    if (!canHoverFine) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    function resize() {
      if (!canvas || !ctx) return;
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    const CHAIN_LENGTH = 16;
    const chain = Array.from({ length: CHAIN_LENGTH }, () => ({
      x: -9999,
      y: -9999,
    }));
    let target = { x: -9999, y: -9999 };
    let running = false;
    let raf = 0;

    type Particle = {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      color: string;
    };
    const particles: Particle[] = [];
    let sparkColors: string[] = [];
    let glow = ["255, 122, 41", "255, 216, 107", "142, 197, 255"];
    function refreshColors() {
      const v = [1, 2, 3, 4, 5].map((n) => readRgbVar(`--shape-${n}`, "255, 122, 41"));
      sparkColors = v.map((c) => `rgb(${c})`);
      glow = [v[0], v[1], v[3]];
    }
    refreshColors();
    const onPaletteChange = () => window.setTimeout(refreshColors, 60);
    window.addEventListener("immortal-palette-change", onPaletteChange);
    window.addEventListener("immortal-theme-change", onPaletteChange);
    let lastSpark = 0;
    let lastMoveTime = 0;

    function startLoop() {
      if (!running && !document.hidden) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    }

    function stopLoop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    function handlePointerMove(e: PointerEvent) {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const firstInit = target.x < -1000;
      target = { x: e.clientX, y: e.clientY };
      lastMoveTime = performance.now();
      if (firstInit) {
        for (const p of chain) {
          p.x = target.x;
          p.y = target.y;
        }
      }
      startLoop();
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        stopLoop();
      } else if (target.x > -1000) {
        startLoop();
      }
    }

    function loop(now: number) {
      if (!ctx || !canvas || document.hidden) {
        running = false;
        return;
      }
      ctx.clearRect(0, 0, width, height);

      chain[0].x += (target.x - chain[0].x) * 0.24;
      chain[0].y += (target.y - chain[0].y) * 0.24;
      for (let i = 1; i < chain.length; i++) {
        chain[i].x += (chain[i - 1].x - chain[i].x) * 0.3;
        chain[i].y += (chain[i - 1].y - chain[i].y) * 0.3;
      }

      publishCursor(chain[0].x, chain[0].y);

      ctx.beginPath();
      const radii = chain.map((_, i) => 30 * (1 - i / chain.length) + 5);
      for (let i = 0; i < chain.length; i++) {
        const p = chain[i];
        const r = radii[i];
        ctx.moveTo(p.x + r, p.y);
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      }
      const grad = ctx.createRadialGradient(
        chain[0].x,
        chain[0].y,
        0,
        chain[0].x,
        chain[0].y,
        210
      );
      grad.addColorStop(0, `rgba(${glow[0]}, 0.32)`);
      grad.addColorStop(0.45, `rgba(${glow[1]}, 0.28)`);
      grad.addColorStop(1, `rgba(${glow[2]}, 0)`);
      ctx.fillStyle = grad;
      ctx.filter = "blur(6px)";
      ctx.fill();
      ctx.filter = "none";

      if (now - lastMoveTime < 120 && now - lastSpark > 85) {
        lastSpark = now;
        particles.push({
          x: chain[0].x + (Math.random() - 0.5) * 10,
          y: chain[0].y + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 1.4,
          vy: (Math.random() - 0.5) * 1.4 - 0.3,
          life: 1,
          color: sparkColors[Math.floor(Math.random() * sparkColors.length)],
        });
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.035;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Check if trail settled so we stop RAF when idle
      const headDx = Math.abs(target.x - chain[0].x);
      const headDy = Math.abs(target.y - chain[0].y);
      const tailDx = Math.abs(chain[0].x - chain[CHAIN_LENGTH - 1].x);
      const tailDy = Math.abs(chain[0].y - chain[CHAIN_LENGTH - 1].y);

      if (
        headDx < 0.2 &&
        headDy < 0.2 &&
        tailDx < 0.2 &&
        tailDy < 0.2 &&
        particles.length === 0
      ) {
        running = false;
        return;
      }

      raf = requestAnimationFrame(loop);
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.removeEventListener("immortal-palette-change", onPaletteChange);
      window.removeEventListener("immortal-theme-change", onPaletteChange);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      stopLoop();
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    />
  );
}
