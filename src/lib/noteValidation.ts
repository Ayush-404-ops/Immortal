import { NOTE_BLOCKLIST } from "./noteBlocklist";

export const NOTE_LIMITS = {
  maxNameLength: 40,
  minMessageLength: 1,
  maxMessageLength: 280,
  minFillMs: 3000,
  maxBodyBytes: 4096,
  rateLimitPerHour: 3,
} as const;

export interface NoteInput {
  name?: unknown;
  message?: unknown;
  website?: unknown; // hidden honeypot field
  renderedAt?: unknown;
}

export interface ValidatedNote {
  name: string;
  message: string;
}

export type ValidationResult =
  | { ok: true; data: ValidatedNote }
  | { ok: false; error: string; status: number };

const LINK_RE =
  /(https?:\/\/|www\.|[a-z0-9-]+\.(com|org|net|io|dev|co|xyz|info|biz|me|ru|cn)(\/|\b))/i;

export function stripControlChars(input: string): string {
  let out = "";
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    const isDisallowed =
      (code >= 0 && code <= 8) ||
      code === 11 ||
      code === 12 ||
      (code >= 14 && code <= 31) ||
      code === 127;
    if (!isDisallowed) out += input[i];
  }
  return out;
}

export function validateNoteSubmission(
  input: NoteInput,
  options: {
    nowMs?: number;
    rejectLinks?: boolean;
    blocklist?: readonly string[];
  } = {}
): ValidationResult {
  const nowMs = options.nowMs ?? Date.now();
  const rejectLinks = options.rejectLinks ?? true;
  const blocklist = options.blocklist ?? NOTE_BLOCKLIST;

  // Honeypot check: bots fill hidden fields
  if (typeof input.website === "string" && input.website.trim().length > 0) {
    return { ok: false, error: "Submission rejected.", status: 400 };
  }

  // Minimum fill-time check (< 3 seconds after form mount)
  if (typeof input.renderedAt === "number" && Number.isFinite(input.renderedAt)) {
    const elapsed = nowMs - input.renderedAt;
    if (elapsed < NOTE_LIMITS.minFillMs) {
      return {
        ok: false,
        error: "Please take a moment before submitting.",
        status: 400,
      };
    }
  }

  // Message validation (required, trimmed, control chars stripped, 1..280)
  if (typeof input.message !== "string") {
    return { ok: false, error: "Message is required.", status: 400 };
  }
  const cleanMessage = stripControlChars(input.message).trim();
  if (cleanMessage.length < NOTE_LIMITS.minMessageLength) {
    return { ok: false, error: "Message cannot be empty.", status: 400 };
  }
  if (cleanMessage.length > NOTE_LIMITS.maxMessageLength) {
    return {
      ok: false,
      error: `Message must be ${NOTE_LIMITS.maxMessageLength} characters or fewer.`,
      status: 400,
    };
  }

  // Optional name validation (default to Anonymous)
  let cleanName = "Anonymous";
  if (typeof input.name === "string") {
    const trimmedName = stripControlChars(input.name).trim();
    if (trimmedName.length > NOTE_LIMITS.maxNameLength) {
      return {
        ok: false,
        error: `Name must be ${NOTE_LIMITS.maxNameLength} characters or fewer.`,
        status: 400,
      };
    }
    if (trimmedName.length > 0) {
      cleanName = trimmedName;
    }
  }

  // Optional URL/link rejection
  if (rejectLinks && LINK_RE.test(cleanMessage)) {
    return {
      ok: false,
      error: "Links are not allowed in notes.",
      status: 400,
    };
  }

  // Simple editable word blocklist
  const lowered = `${cleanName} ${cleanMessage}`.toLowerCase();
  for (const term of blocklist) {
    if (term.trim().length > 0 && lowered.includes(term.toLowerCase())) {
      return {
        ok: false,
        error: "Message contains blocked content.",
        status: 400,
      };
    }
  }

  return {
    ok: true,
    data: {
      name: cleanName,
      message: cleanMessage,
    },
  };
}
