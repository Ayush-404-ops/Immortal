import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, RefreshCw, Send, Trash2, X } from "lucide-react";
import { NOTE_LIMITS, validateNoteSubmission } from "../lib/noteValidation";

export type NoteColor = "yellow" | "pink" | "mint" | "blue" | "lavender";

const NOTE_COLORS: readonly {
  id: NoteColor;
  label: string;
  hex: string;
}[] = [
  { id: "yellow", label: "Yellow", hex: "#ffd86b" },
  { id: "pink", label: "Pink", hex: "#ff8fb1" },
  { id: "mint", label: "Mint", hex: "#7fd6b0" },
  { id: "blue", label: "Blue", hex: "#8ec5ff" },
  { id: "lavender", label: "Lavender", hex: "#c9b8ff" },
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

/** Deterministic slight tilt (-2deg .. +2deg) derived from note id */
function getRotationFromId(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  }
  const normalized = (Math.abs(hash) % 401) / 100 - 2;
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
  const [renderedAt, setRenderedAt] = useState<number>(() => Date.now());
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
        const contentType = res.headers.get("content-type") || "";
        if (!res.ok || !contentType.includes("application/json")) {
          throw new Error("Notes API unavailable");
        }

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
    const timer = window.setTimeout(() => {
      void loadPage(null, 0, false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadPage]);

  // Dialog Escape, body scroll lock & focus restoration
  useEffect(() => {
    if (!activeNote) return;
    const prevOverflow = document.body.style.overflow;
    const triggerEl = lastTriggerRef.current;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        setActiveNote(null);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      triggerEl?.focus({ preventScroll: true });
    };
  }, [activeNote]);

  function removePendingLocal(id: string) {
    setPendingLocal((prev) => {
      const next = prev.filter((n) => n.id !== id);
      savePendingLocal(next);
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg({ kind: "idle", text: "" });

    const trimmedName = name.trim();
    const trimmedMsg = message.trim();

    // Instant client-side validation using the exact server rules
    const clientCheck = validateNoteSubmission({
      name: trimmedName,
      message: trimmedMsg,
      color,
      website,
      renderedAt,
    });

    if (!clientCheck.ok) {
      setStatusMsg({
        kind: "error",
        text: clientCheck.error,
      });
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          message: trimmedMsg,
          color,
          website,
          renderedAt,
        }),
      });

      const contentType = res.headers.get("content-type") || "";
      const data = contentType.includes("application/json")
        ? ((await res.json().catch(() => ({}))) as {
            id?: string;
            error?: string;
            message?: string;
          })
        : {};

      if (!res.ok) {
        setStatusMsg({
          kind: "error",
          text: data.error || "Could not stick note. Please retry.",
        });
        return;
      }

      const localEntry: PublicNote = {
        id: data.id || `local-${Date.now()}`,
        name: trimmedName || "Anonymous",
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
      setRenderedAt(Date.now());
      setStatusMsg({
        kind: "sent",
        text: "Thanks, your note is waiting for review.",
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

  // Deduplicate pending entries that already exist in approved `notes`
  const approvedIds = new Set(notes.map((n) => n.id));
  const visiblePending = pendingLocal.filter((p) => !approvedIds.has(p.id));
  const allDisplayedNotes: PublicNote[] = [...visiblePending, ...notes];
  const noteCount = notes.length;

  return (
    <div className="space-y-5">
      {/* Header row matching reference */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-line-strong">
        <div className="flex items-center gap-2.5">
          <h3 className="font-display text-lg font-bold text-paper">
            Leave a note
          </h3>
          <span className="font-mono text-[11px] text-paper-dim tabular-nums">
            {loading
              ? "Loading…"
              : `${noteCount} ${noteCount === 1 ? "note" : "notes"}`}
          </span>
          {visiblePending.length > 0 && (
            <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] text-signal">
              +{visiblePending.length} pending
            </span>
          )}
        </div>
        <p className="font-mono text-[11px] text-paper-dim">
          {import.meta.env.DEV
            ? "Local dev preview — notes stay in memory."
            : "Public board · reviewed before posting."}
        </p>
      </div>

      {/* Live status announcer */}
      <p aria-live="polite" className="sr-only">
        {statusMsg.text}
      </p>

      {/* Compact horizontal composer bar across the top */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-lg border border-line-strong bg-ink-raised px-4 py-3 flex flex-col md:flex-row md:items-center gap-3"
      >
        <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center gap-2.5">
          <label htmlFor="sticky-message" className="sr-only">
            Write a note
          </label>
          <input
            id="sticky-message"
            type="text"
            required
            maxLength={NOTE_LIMITS.maxMessageLength}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (statusMsg.kind === "error") {
                setStatusMsg({ kind: "idle", text: "" });
              }
            }}
            placeholder="Write a short line… (no links)"
            className="flex-1 min-w-0 bg-transparent text-paper placeholder:text-paper-dim/75 text-sm py-1 focus:outline-none"
          />

          <span className="hidden sm:inline h-4 w-px bg-line shrink-0" aria-hidden="true" />

          <input
            type="text"
            aria-label="Your name (optional)"
            maxLength={NOTE_LIMITS.maxNameLength}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name (optional)"
            className="w-full sm:w-36 bg-transparent text-paper placeholder:text-paper-dim/75 font-mono text-xs py-1 focus:outline-none"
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

        <div className="flex items-center justify-between md:justify-end gap-3 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-line">
          <div
            role="radiogroup"
            aria-label="Sticky note color"
            className="flex items-center gap-1.5"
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
                    className={`w-4 h-4 rounded-full border transition-transform peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-signal ${
                      checked
                        ? "border-paper scale-115 ring-1 ring-paper"
                        : "border-[#121212]/40 opacity-80 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <span className="sr-only">{swatch.label}</span>
                </label>
              );
            })}
          </div>

          <span className="font-mono text-[10px] text-paper-dim tabular-nums hidden sm:inline">
            {message.length}/{NOTE_LIMITS.maxMessageLength}
          </span>

          <button
            type="submit"
            disabled={submitting || message.trim().length === 0}
            className="px-4 py-2 rounded-md bg-orange text-cocoa font-mono text-xs font-bold hover:opacity-90 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-opacity inline-flex items-center gap-1.5 shrink-0"
          >
            <Send size={12} aria-hidden="true" />
            <span>{submitting ? "Sending…" : "Post note"}</span>
          </button>
        </div>
      </form>

      {/* Thank-you / status feedback */}
      {statusMsg.kind === "sent" && (
        <div
          role="status"
          className="rounded-lg border border-orange/60 bg-signal-subtle px-4 py-3 flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-paper"
        >
          <span className="inline-flex items-center gap-2 font-semibold">
            <CheckCircle2 size={15} className="text-signal shrink-0" aria-hidden="true" />
            {statusMsg.text}
          </span>
          <button
            type="button"
            onClick={() => setStatusMsg({ kind: "idle", text: "" })}
            className="text-signal underline underline-offset-4 hover:text-paper cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {statusMsg.kind === "error" && (
        <p role="alert" className="font-mono text-xs text-signal font-semibold">
          {statusMsg.text}
        </p>
      )}

      {/* Compact landscape sticky-note grid */}
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 list-none p-0 m-0">
        {/* Loading skeleton notes */}
        {loading &&
          [0, 1, 2, 3].map((i) => (
            <li key={`sk-${i}`} className="h-[138px]" aria-hidden="true">
              <div className="h-full w-full rounded-[3px] border border-dashed border-line-strong bg-ink-surface/50 animate-pulse" />
            </li>
          ))}

        {/* Visitor's own pending notes + Public approved notes */}
        {!loading &&
          allDisplayedNotes.map((note, noteIndex) => {
            const angle = getRotationFromId(note.id);
            const noteColor = getColorById(note.id, note.color);
            const author = note.name || "Anonymous";
            const initial = author.trim().charAt(0).toUpperCase() || "A";
            const relDate = formatRelativeDate(note.created_at);

            return (
              <li
                key={note.id}
                className="relative h-[142px] note-in pt-1.5"
                style={{ ["--i" as string]: noteIndex }}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    lastTriggerRef.current = e.currentTarget;
                    setActiveNote(note);
                  }}
                  aria-label={`Note from ${author}, ${relDate}${
                    note.pending ? ", waiting for approval" : ""
                  }`}
                  className="sticky-note group h-full w-full rounded-[3px] px-4 py-3.5 text-left flex flex-col justify-between cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
                  style={{
                    backgroundColor: COLOR_MAP[noteColor],
                    ["--note-angle" as string]: `${angle}deg`,
                  }}
                >
                  <span className="sticky-tape" aria-hidden="true" />
                  <div className="flex-1 min-h-0 overflow-hidden pt-1">
                    {note.pending && (
                      <span className="inline-block font-mono text-[8px] uppercase tracking-wider px-1 py-0.5 rounded-xs border border-[#121212]/40 text-[#121212] mr-1.5 align-middle">
                        Pending
                      </span>
                    )}
                    <p className="font-[var(--font-hand)] text-[17px] leading-snug text-[var(--note-ink)] line-clamp-3 whitespace-pre-wrap break-words">
                      {note.message}
                    </p>
                  </div>

                  {/* Bottom-right compact avatar + underlined author name */}
                  <div className="flex items-center justify-end gap-2 pt-1.5 pr-3 w-full">
                    <span
                      aria-hidden="true"
                      className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#121212] text-[#fff4e3] font-mono text-[10px] font-bold"
                    >
                      {initial}
                    </span>
                    <span className="font-[var(--font-hand)] text-sm text-[var(--note-ink)] underline underline-offset-2 decoration-[#121212]/45 truncate max-w-[130px]">
                      {author}
                    </span>
                  </div>
                </button>

                {note.pending && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removePendingLocal(note.id);
                    }}
                    aria-label="Remove pending note from this browser"
                    title="Remove local pending note"
                    className="absolute top-2 right-2 z-10 grid h-5 w-5 place-items-center rounded-full bg-[#121212]/15 text-[#121212] hover:bg-[#121212] hover:text-[#fff4e3] transition-colors cursor-pointer"
                  >
                    <Trash2 size={10} aria-hidden="true" />
                  </button>
                )}
              </li>
            );
          })}
      </ul>

      {/* Empty or Error banner (never fake notes) */}
      {!loading && loadError && (
        <div className="nb-card p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-paper-dim">{loadError}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadPage(null, 0, false);
            }}
            className="nb-btn nb-btn--ghost"
          >
            <RefreshCw size={12} aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {!loading && !loadError && allDisplayedNotes.length === 0 && (
        <p className="font-mono text-xs text-paper-dim">
          Be the first to leave a note.
        </p>
      )}

      {hasMore && !loading && (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={loadingMore}
            onClick={() => void loadPage(nextCursor, notes.length, true)}
            className="font-mono text-xs font-semibold text-paper underline underline-offset-4 hover:text-signal cursor-pointer disabled:opacity-50"
          >
            {loadingMore ? "Loading…" : "See all notes"}
          </button>
        </div>
      )}

      {/* Expanded Note Modal Dialog */}
      {activeNote && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-rise"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setActiveNote(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Full note from ${activeNote.name || "Anonymous"}`}
            className="animate-pop relative w-full max-w-sm rounded-[4px] border border-[#121212]/40 p-6 text-[var(--note-ink)] shadow-2xl"
            style={{
              backgroundColor: COLOR_MAP[getColorById(activeNote.id, activeNote.color)],
            }}
          >
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => setActiveNote(null)}
              aria-label="Close note"
              className="absolute top-3 right-3 p-1.5 rounded-full text-[#121212]/75 hover:text-[#121212] hover:bg-[#121212]/10 cursor-pointer"
            >
              <X size={16} aria-hidden="true" />
            </button>

            {activeNote.pending && (
              <span className="inline-block font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-xs border border-[#121212]/35 mb-3">
                Pending review
              </span>
            )}

            <p className="font-[var(--font-hand)] text-2xl leading-relaxed whitespace-pre-wrap break-words pr-6">
              {activeNote.message}
            </p>

            <div className="mt-6 pt-3 border-t border-[#121212]/20 flex items-center justify-between gap-2 font-mono text-xs text-[var(--note-ink-muted)]">
              <span className="font-semibold">{activeNote.name || "Anonymous"}</span>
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
