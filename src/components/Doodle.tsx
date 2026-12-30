import { useRef, useState, type ReactNode } from "react";

interface DoodleProps {
  children: ReactNode;
  className?: string;
}

/**
 * Purely decorative sticker you can drag around; it springs back on release.
 * Hidden from assistive tech and never required for any task.
 */
export default function Doodle({ children, className = "" }: DoodleProps) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  return (
    <div
      aria-hidden="true"
      data-dragging={dragging}
      className={`doodle ${className}`}
      style={{ translate: `${offset.x}px ${offset.y}px` }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        start.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
        setDragging(true);
      }}
      onPointerMove={(e) => {
        if (!start.current) return;
        setOffset({ x: e.clientX - start.current.x, y: e.clientY - start.current.y });
      }}
      onPointerUp={() => {
        start.current = null;
        setDragging(false);
        setOffset({ x: 0, y: 0 });
      }}
      onPointerCancel={() => {
        start.current = null;
        setDragging(false);
        setOffset({ x: 0, y: 0 });
      }}
    >
      {children}
    </div>
  );
}
