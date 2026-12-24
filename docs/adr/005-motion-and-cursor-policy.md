# ADR 005: Responsible Cursor and Motion Policy

## Context
The signature liquid cursor trail and heading reveal ran continuous `requestAnimationFrame` loops even when idle, on touch screens, or in background tabs, and read `getComputedStyle` every frame.

## Decision
- Gate cursor physics on `(hover: hover) and (pointer: fine)` and `!reducedMotion`.
- Never hide the native OS cursor.
- Stop the animation loop when the chain settles and pause on `document.hidden`.
- Replace per-frame `getComputedStyle` polling with a direct coordinate subscription (`src/lib/cursorBus.ts`).
- Add a persistent `Motion on/off` toggle in the header (`src/context/MotionContext.tsx`) defaulting to OS `prefers-reduced-motion`.

## Consequences
- Zero idle battery drain, zero layout thrash, and full user control over motion.
