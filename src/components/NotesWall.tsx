import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Send } from "lucide-react";
import { NOTE_LIMITS } from "../lib/noteValidation";

interface PublicNote {
  id: string;
  name: string;
  message: string;
  created_at: string;
}

const PAGE_SIZE = 12;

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

export default function NotesWall() {
  const [notes, setNotes] = useState<PublicNote[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // hidden honeypot
  const [renderedAt] = useState<number>(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    kind: "idle" | "sent" | "error";
    text: string;
  }>({ kind: "idle", text: "" });

  const fetchNotes = useCallback(async (offset: number, append: boolean) => {
    if (append) setLoadingMore(true);
    else {
      setLoading(true);
      setLoadError(null);
    }

    try {
      const res = await fetch(`/api/notes?limit=${PAGE_SIZE}&offset=${offset}`);
      if (!res.ok) {
        throw new Error("Notes API unavailable");
      }
      const data = (await res.json()) as {
        notes?: PublicNote[];
        hasMore?: boolean;
      };
      const incoming = Array.isArray(data.notes) ? data.notes : [];
      setNotes((prev) => (append ? [...prev, ...incoming] : incoming));
      setHasMore(Boolean(data.hasMore));
    } catch {
      if (!append) {
        setLoadError(
          "Could not load notes right now. The rest of the site works normally."
        );
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function loadInitial() {
      try {
        const res = await fetch(`/api/notes?limit=${PAGE_SIZE}&offset=0`);
        if (!res.ok) throw new Error("Notes API unavailable");
        const data = (await res.json()) as {
          notes?: PublicNote[];
          hasMore?: boolean;
        };
        if (!active) return;
        setNotes(Array.isArray(data.notes) ? data.notes : []);
        setHasMore(Boolean(data.hasMore));
      } catch {
        if (!active) return;
        setLoadError(
          "Could not load notes right now. The rest of the site works normally."
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    loadInitial();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitStatus({ kind: "idle", text: "" });

    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          message,
          website,
          renderedAt,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
      };

      if (!res.ok) {
        setSubmitStatus({
          kind: "error",
          text: data.error || "Could not send note. Please try again later.",
        });
        return;
      }

      setName("");
      setMessage("");
      setWebsite("");
      setSubmitStatus({
        kind: "sent",
        text: data.message || "Thanks — your note will appear after review.",
      });
    } catch {
      setSubmitStatus({
        kind: "error",
        text: "Notes API is currently unreachable. Please try again later.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-10">
      {/* Submission Form */}
      <form
        onSubmit={handleSubmit}
        className="border border-line rounded-sm bg-ink-raised/80 p-5 sm:p-6 max-w-2xl"
        noValidate
      >
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="note-name"
              className="block font-mono text-[11px] uppercase tracking-wider text-paper-dim mb-1.5"
            >
              Name (optional)
            </label>
            <input
              id="note-name"
              type="text"
              maxLength={NOTE_LIMITS.maxNameLength}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Anonymous"
              className="w-full rounded-sm border border-line-strong bg-ink px-3 py-2 text-sm text-paper placeholder:text-paper-dim/70 focus:border-signal focus:outline-none"
            />
          </div>

          {/* Hidden honeypot field against bots */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="note-website">Website</label>
            <input
              id="note-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor="note-message"
              className="block font-mono text-[11px] uppercase tracking-wider text-paper-dim"
            >
              Message *
            </label>
            <span
              aria-live="off"
              className="font-mono text-[11px] text-paper-dim tabular-nums"
            >
              {message.length} / {NOTE_LIMITS.maxMessageLength}
            </span>
          </div>
          <textarea
            id="note-message"
            required
            rows={3}
            maxLength={NOTE_LIMITS.maxMessageLength}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Say hello or leave feedback on a project..."
            className="w-full rounded-sm border border-line-strong bg-ink px-3 py-2 text-sm text-paper placeholder:text-paper-dim/70 focus:border-signal focus:outline-none resize-y"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            disabled={submitting || message.trim().length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-signal text-ink font-mono text-xs font-medium uppercase tracking-wider hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer disabled:cursor-not-allowed"
          >
            <Send size={13} aria-hidden="true" />
            <span>{submitting ? "Sending..." : "Send"}</span>
          </button>

          <p className="text-xs text-paper-dim">
            Notes are public after approval. Don&apos;t share personal details.
          </p>
        </div>

        {submitStatus.kind !== "idle" && (
          <p
            role="status"
            aria-live="polite"
            className={`mt-3 font-mono text-xs ${
              submitStatus.kind === "sent" ? "text-status-ok" : "text-signal"
            }`}
          >
            {submitStatus.text}
          </p>
        )}
      </form>

      {/* Notes Wall Display */}
      <div>
        {loading ? (
          <div
            aria-label="Loading notes"
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-28 rounded-sm border border-line bg-ink-raised/50 animate-pulse"
              />
            ))}
          </div>
        ) : loadError ? (
          <div className="border border-line rounded-sm p-5 bg-ink-raised/60 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-paper-dim">{loadError}</p>
            <button
              type="button"
              onClick={() => fetchNotes(0, false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-line-strong text-paper hover:border-signal font-mono text-xs cursor-pointer"
            >
              <RefreshCw size={12} aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        ) : notes.length === 0 ? (
          <p className="border border-line rounded-sm p-6 bg-ink-raised/40 text-sm text-paper-dim font-mono">
            Be the first to leave a note.
          </p>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {notes.map((note) => (
                <article
                  key={note.id}
                  className="border border-line rounded-sm p-4 bg-ink-raised/70 flex flex-col justify-between gap-3"
                >
                  <p className="text-sm text-paper leading-relaxed whitespace-pre-wrap break-words">
                    {note.message}
                  </p>
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-paper-dim pt-2 border-t border-line/60">
                    <span className="truncate">{note.name || "Anonymous"}</span>
                    <time dateTime={note.created_at} className="shrink-0">
                      {formatRelativeDate(note.created_at)}
                    </time>
                  </div>
                </article>
              ))}
            </div>

            {hasMore && (
              <div className="mt-6">
                <button
                  type="button"
                  disabled={loadingMore}
                  onClick={() => fetchNotes(notes.length, true)}
                  className="px-4 py-2 rounded-sm border border-line-strong bg-ink-raised text-paper hover:border-signal hover:text-signal font-mono text-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  {loadingMore ? "Loading..." : "Load more"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
