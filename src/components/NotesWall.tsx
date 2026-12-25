import { useCallback, useEffect, useRef, useState } from "react";
import { RefreshCw, X } from "lucide-react";
import { NOTE_LIMITS } from "../lib/noteValidation";

export type NoteColor = "yellow" | "pink" | "mint" | "blue" | "lavender";

const NOTE_COLORS: readonly {
  id: NoteColor;
  label: string;
  varName: string;
  hex: string;
}[] = [
  { id: "yellow", label: "Yellow", varName: "var(--note-yellow)", hex: "#fef08a" },
  { id: "pink", label: "Pink", varName: "var(--note-pink)", hex: "#fbcfe8" },
  { id: "mint", label: "Mint", varName: "var(--note-mint)", hex: "#bbf7d0" },
  { id: "blue", label: "Blue", varName: "var(--note-blue)", hex: "#bfdbfe" },
  { id: "lavender", label: "Lavender", varName: "var(--note-lavender)", hex: "#ddd6fe" },
];

const COLOR_MAP: Record<NoteColor, string> = {
  yellow: "var(--note-yellow)",
  pink: "var(--note-pink)",
  mint: "var(--note-mint)",
  blue: "var(--note-blue)",
  lavender: "var(--note-lavender)",
};

const PENDING_STORAGE_KEY = "immortal-pending-notes";
const PAGE_SIZE = 12;

interface PublicNote {
  id: string;
  name: string;
  message: string;
  color?: NoteColor;
  created_at: string;
  pending?: boolean;
}

/** Deterministic slight tilt (-3deg .. +3deg) derived from note id */
function getRotationFromId(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  }
  const normalized = (Math.abs(hash) % 601) / 100 - 3; // -3.00 to +3.00
  return Math.round(normalized * 10) / 10;
}

function getColorById(id: string, explicit?: NoteColor): NoteColor {
  if (explicit && explicit in COLOR_MAP) return explicit;
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 17 + id.charCodeAt(i)) | 0;
  }
  return NOTE_COLORS[Math.abs(hash) % NOTE_COLORS.length].id;
}

function formatRelativeDate(iso: string): string {
  const diffSec = Math.max(
    0,
    Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  );
  if (diffSec < 60) return "just now";
  const min = Math.floor(diffSec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const days = Math.floor(hr / 24);
  if (days < 30) return `${days}d ago`;
  return iso.slice(0, 10);
}

function loadPendingLocal(): PublicNote[] {
  try {
    const raw = window.localStorage.getItem(PENDING_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PublicNote[]) : [];
  } catch {
    return [];
  }
}

function savePendingLocal(items: PublicNote[]): void {
  try {
    window.localStorage.setItem(PENDING_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // localStorage blocked — ignore gracefully
  }
}

export default function NotesWall() {
  const [notes, setNotes] = useState<PublicNote[]>([]);
  const [pendingLocal, setPendingLocal] = useState<PublicNote[]>(loadPendingLocal);
  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Composer state
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [color, setColor] = useState<NoteColor>("yellow");
  const [website, setWebsite] = useState(""); // hidden honeypot
  const [renderedAt] = useState<number>(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    kind: "idle" | "sent" | "error";
    text: string;
  }>({ kind: "idle", text: "" });

  // Expanded note dialog state
  const [activeNote, setActiveNote] = useState<PublicNote | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const loadPage = useCallback(
    async (cursor: string | null, offset: number, append: boolean) => {
      if (append) setLoadingMore(true);
      else setLoadError(null);

      try {
        const qs = new URLSearchParams({ limit: String(PAGE_SIZE) });
        if (cursor) qs.set("cursor", cursor);
        else qs.set("offset", String(offset));

        const res = await fetch(`/api/notes?${qs}`);
        if (!res.ok) throw new Error("Notes API unavailable");

        const data = (await res.json()) as {
          notes?: PublicNote[];
          hasMore?: boolean;
          nextCursor?: string | null;
        };

        const incoming = Array.isArray(data.notes) ? data.notes : [];
        setNotes((prev) => (append ? [...prev, ...incoming] : incoming));
        setHasMore(Boolean(data.hasMore));
        setNextCursor(data.nextCursor ?? null);

        // Drop any local pending entries that are now publicly approved
        if (!append && incoming.length > 0) {
          const approvedIds = new Set(incoming.map((n) => n.id));
          setPendingLocal((prev) => {
            const remaining = prev.filter((p) => !approvedIds.has(p.id));
            if (remaining.length !== prev.length) savePendingLocal(remaining);
            return remaining;
          });
        }
      } catch {
        if (!append) {
          setLoadError(
            "Could not load notes right now. The rest of the site still works."
          );
        }
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    []
  );

  useEffect(() => {
    let mounted = true;
    async function init() {
      try {
        const res = await fetch(`/api/notes?limit=${PAGE_SIZE}&offset=0`);
        if (!res.ok) throw new Error("Notes API unavailable");
        const data = (await res.json()) as {
          notes?: PublicNote[];
          hasMore?: boolean;
          nextCursor?: string | null;
        };
        if (!mounted) return;
        const incoming = Array.isArray(data.notes) ? data.notes : [];
        setNotes(incoming);
        setHasMore(Boolean(data.hasMore));
        setNextCursor(data.nextCursor ?? null);
      } catch {
        if (!mounted) return;
        setLoadError(
          "Could not load notes right now. The rest of the site still works."
        );
      } finally {
        if (mounted) setLoading(false);
      }
    }
    init();
    return () => {
      mounted = false;
    };
  }, []);

  // Dialog Escape + focus restoration
  useEffect(() => {
    if (!activeNote) return;
    closeBtnRef.current?.focus();

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        setActiveNote(null);
        requestAnimationFrame(() => lastTriggerRef.current?.focus());
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeNote]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg({ kind: "idle", text: "" });

    const trimmedName = name.trim() || "Anonymous";
    const trimmedMsg = message.trim();

    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName === "Anonymous" ? "" : trimmedName,
          message: trimmedMsg,
          color,
          website,
          renderedAt,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        id?: string;
        error?: string;
        message?: string;
      };

      if (!res.ok) {
        setStatusMsg({
          kind: "error",
          text: data.error || "Could not stick note. Please retry.",
        });
        return;
      }

      const localEntry: PublicNote = {
        id: data.id || `local-${Date.now()}`,
        name: trimmedName,
        message: trimmedMsg,
        color,
        created_at: new Date().toISOString(),
        pending: true,
      };

      setPendingLocal((prev) => {
        const next = [localEntry, ...prev];
        savePendingLocal(next);
        return next;
      });

      setName("");
      setMessage("");
      setWebsite("");
      setStatusMsg({
        kind: "sent",
        text: data.message || "Note sent — waiting for approval.",
      });
    } catch {
      setStatusMsg({
        kind: "error",
        text: "Notes API is unreachable right now. Please try again later.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  const allDisplayedNotes: PublicNote[] = [...pendingLocal, ...notes];
  const noteCount = notes.length;

  return (
    <div className="slate-board border border-line-strong rounded-sm p-4 sm:p-6">
      {/* Board Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-line">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-full bg-signal inline-block"
          />
          <h3 className="font-mono text-xs uppercase tracking-wider text-paper">
            Leave a note
          </h3>
        </div>
        <span className="font-mono text-[11px] text-paper-dim tabular-nums">
          {loading
            ? "Loading…"
            : `${noteCount} ${noteCount === 1 ? "note" : "notes"} on board`}
        </span>
      </div>

      {/* Live status announcer */}
      <p aria-live="polite" className="sr-only">
        {statusMsg.text}
      </p>

      {/* Sticky-note Grid (DOM order matches visual order: composer -> pending -> newest approved) */}
      <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 list-none p-0 m-0">
        {/* Cell 1: Composer Sticky Note */}
        <li className="aspect-square">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="sticky-note h-full w-full rounded-[2px] p-3.5 sm:p-4 flex flex-col justify-between gap-2"
            style={{
              backgroundColor: COLOR_MAP[color],
              ["--note-angle" as string]: "-1.2deg",
            }}
          >
            <span className="sticky-tape" aria-hidden="true" />

            <div className="flex flex-col gap-1.5 flex-1 min-h-0 pt-1">
              <div className="flex items-center justify-between gap-1">
                <label
                  htmlFor="sticky-message"
                  className="font-mono text-[10px] uppercase tracking-wider text-[var(--note-ink-muted)]"
                >
                  New note
                </label>
                <span className="font-mono text-[10px] text-[var(--note-ink-muted)] tabular-nums">
                  {message.length}/{NOTE_LIMITS.maxMessageLength}
                </span>
              </div>

              <textarea
                id="sticky-message"
                required
                maxLength={NOTE_LIMITS.maxMessageLength}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write a note…"
                className="w-full flex-1 min-h-[56px] bg-transparent text-[var(--note-ink)] placeholder:text-[var(--note-ink-muted)]/70 font-[var(--font-hand)] text-base sm:text-lg leading-snug resize-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#121212] rounded-xs"
              />

              <input
                type="text"
                aria-label="Your name (optional)"
                maxLength={NOTE_LIMITS.maxNameLength}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name (optional)"
                className="w-full bg-transparent border-b border-[#121212]/25 pb-0.5 font-mono text-[11px] text-[var(--note-ink)] placeholder:text-[var(--note-ink-muted)]/75 focus:outline-none focus:border-[#121212]"
              />

              {/* Hidden honeypot */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="sticky-website">Website</label>
                <input
                  id="sticky-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5 pt-1">
              {/* Labeled pastel radio group */}
              <div
                role="radiogroup"
                aria-label="Sticky note color"
                className="flex items-center justify-between gap-1"
              >
                {NOTE_COLORS.map((swatch) => {
                  const checked = color === swatch.id;
                  return (
                    <label
                      key={swatch.id}
                      className="cursor-pointer inline-flex items-center justify-center"
                      title={swatch.label}
                    >
                      <input
                        type="radio"
                        name="note-color"
                        value={swatch.id}
                        checked={checked}
                        onChange={() => setColor(swatch.id)}
                        className="sr-only peer"
                        aria-label={swatch.label}
                      />
                      <span
                        className={`w-4 h-4 rounded-full border transition-transform peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#121212] ${
                          checked
                            ? "border-[#121212] scale-110 ring-1 ring-[#121212]"
                            : "border-[#121212]/40"
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <span className="sr-only">{swatch.label}</span>
                    </label>
                  );
                })}
              </div>

              <button
                type="submit"
                disabled={submitting || message.trim().length === 0}
                className="w-full py-1.5 rounded-xs bg-[#121212] text-[#ededed] hover:opacity-90 disabled:opacity-45 font-mono text-[11px] uppercase tracking-wider cursor-pointer disabled:cursor-not-allowed transition-opacity"
              >
                {submitting ? "Sticking…" : "Stick it"}
              </button>
            </div>
          </form>
        </li>

        {/* Loading skeleton notes */}
        {loading &&
          [0, 1, 2].map((i) => (
            <li key={`sk-${i}`} className="aspect-square" aria-hidden="true">
              <div className="h-full w-full rounded-[2px] border border-line bg-ink-surface/70 animate-pulse" />
            </li>
          ))}

        {/* Visitor's own pending notes + Public approved notes */}
        {!loading &&
          allDisplayedNotes.map((note) => {
            const angle = getRotationFromId(note.id);
            const noteColor = getColorById(note.id, note.color);
            const author = note.name || "Anonymous";
            const relDate = formatRelativeDate(note.created_at);

            return (
              <li key={note.id} className="aspect-square">
                <button
                  type="button"
                  onClick={(e) => {
                    lastTriggerRef.current = e.currentTarget;
                    setActiveNote(note);
                  }}
                  aria-label={`Note from ${author}, ${relDate}${
                    note.pending ? ", waiting for approval" : ""
                  }`}
                  className="sticky-note h-full w-full rounded-[2px] p-3.5 sm:p-4 text-left flex flex-col justify-between cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
                  style={{
                    backgroundColor: COLOR_MAP[noteColor],
                    ["--note-angle" as string]: `${angle}deg`,
                  }}
                >
                  <span className="sticky-tape" aria-hidden="true" />

                  <div className="pt-1.5 flex-1 min-h-0 overflow-hidden">
                    {note.pending && (
                      <span className="inline-block font-mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-xs border border-[#121212]/35 text-[#121212] mb-1.5">
                        Waiting for approval
                      </span>
                    )}
                    <p className="font-[var(--font-hand)] text-lg sm:text-xl leading-snug text-[var(--note-ink)] line-clamp-4 sm:line-clamp-5 whitespace-pre-wrap break-words">
                      {note.message}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[#121212]/15 flex items-center justify-between gap-2 font-mono text-[10px] text-[var(--note-ink-muted)] w-full">
                    <span className="truncate">{author}</span>
                    <time dateTime={note.created_at} className="shrink-0">
                      {relDate}
                    </time>
                  </div>
                </button>
              </li>
            );
          })}
      </ul>

      {/* Inline guidance / status feedback */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px]">
        <p className="text-paper-dim">
          Notes appear after review. Please don&apos;t share personal details.
        </p>

        {statusMsg.kind !== "idle" && (
          <p
            className={
              statusMsg.kind === "sent" ? "text-status-ok" : "text-signal"
            }
          >
            {statusMsg.text}
          </p>
        )}
      </div>

      {/* Empty or Error banner (never fake notes) */}
      {!loading && loadError && (
        <div className="mt-4 border border-line rounded-sm p-4 bg-ink-raised/80 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-paper-dim">{loadError}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              loadPage(null, 0, false);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-line-strong text-paper hover:border-signal font-mono text-xs cursor-pointer"
          >
            <RefreshCw size={12} aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {!loading && !loadError && allDisplayedNotes.length === 0 && (
        <p className="mt-4 font-mono text-xs text-paper-dim">
          Be the first to stick a note.
        </p>
      )}

      {hasMore && !loading && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            disabled={loadingMore}
            onClick={() => loadPage(nextCursor, notes.length, true)}
            className="px-4 py-2 rounded-sm border border-line-strong bg-ink-raised text-paper hover:border-signal hover:text-signal font-mono text-xs transition-colors cursor-pointer disabled:opacity-50"
          >
            {loadingMore ? "Loading…" : "Load more"}
          </button>
        </div>
      )}

      {/* Expanded Note Modal Dialog */}
      {activeNote && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setActiveNote(null);
              requestAnimationFrame(() => lastTriggerRef.current?.focus());
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Full note from ${activeNote.name || "Anonymous"}`}
            className="relative w-full max-w-sm rounded-[2px] p-6 shadow-2xl text-[var(--note-ink)]"
            style={{
              backgroundColor: COLOR_MAP[getColorById(activeNote.id, activeNote.color)],
            }}
          >
            <span className="sticky-tape" aria-hidden="true" />

            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => {
                setActiveNote(null);
                requestAnimationFrame(() => lastTriggerRef.current?.focus());
              }}
              aria-label="Close note"
              className="absolute top-3 right-3 p-1 rounded-xs text-[#121212]/70 hover:text-[#121212] hover:bg-[#121212]/10 cursor-pointer"
            >
              <X size={16} aria-hidden="true" />
            </button>

            {activeNote.pending && (
              <span className="inline-block font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-xs border border-[#121212]/35 mb-3">
                Waiting for approval
              </span>
            )}

            <p className="font-[var(--font-hand)] text-2xl leading-relaxed whitespace-pre-wrap break-words pr-4">
              {activeNote.message}
            </p>

            <div className="mt-6 pt-3 border-t border-[#121212]/20 flex items-center justify-between gap-2 font-mono text-xs text-[var(--note-ink-muted)]">
              <span>{activeNote.name || "Anonymous"}</span>
              <time dateTime={activeNote.created_at}>
                {formatRelativeDate(activeNote.created_at)}
              </time>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
