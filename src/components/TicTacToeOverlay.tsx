import { Suspense, lazy, useEffect, useRef } from "react";
import { X } from "lucide-react";

const TicTacToe = lazy(() => import("./TicTacToe"));

interface TicTacToeOverlayProps {
  open: boolean;
  onClose: () => void;
  restoreFocusTo: React.RefObject<HTMLButtonElement | null>;
}

/**
 * Accessible modal launcher for the signature Tic-Tac-Toe interaction.
 * Supports Escape to close, backdrop click, initial focus, and focus restoration.
 */
export default function TicTacToeOverlay({
  open,
  onClose,
  restoreFocusTo,
}: TicTacToeOverlayProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const triggerEl = restoreFocusTo.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      triggerEl?.focus({ preventScroll: true });
    };
  }, [open, onClose, restoreFocusTo]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-6 bg-ink/80 backdrop-blur-md project-view-enter"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ttt-overlay-title"
        className="relative w-full max-w-xl rounded-2xl border border-edge bg-ink-raised p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between gap-4 pb-4 mb-4 border-b border-line">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-signal">
              Signature game
            </p>
            <h2
              id="ttt-overlay-title"
              className="font-display text-2xl font-extrabold tracking-tight text-paper"
            >
              Tic-Tac-Toe
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close game dialog"
            className="grid h-9 w-9 place-items-center rounded-full border border-line text-paper-dim hover:text-paper hover:border-edge transition-colors cursor-pointer"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <Suspense
          fallback={
            <p className="font-mono text-xs text-paper-dim py-8 text-center">
              Loading tic-tac-toe...
            </p>
          }
        >
          <TicTacToe />
        </Suspense>
      </div>
    </div>
  );
}
