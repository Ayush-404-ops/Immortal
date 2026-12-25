import crypto from "node:crypto";
import {
  NOTE_LIMITS,
  isRateLimited,
  validateNoteSubmission,
} from "../src/lib/noteValidation.ts";

interface ApiRequest {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface ApiResponse {
  status(code: number): ApiResponse;
  setHeader(name: string, value: string): void;
  json(payload: unknown): void;
  end(): void;
}

function getHeader(req: ApiRequest, name: string): string {
  const val = req.headers[name.toLowerCase()];
  return Array.isArray(val) ? val[0] ?? "" : val ?? "";
}

function getClientIp(req: ApiRequest): string {
  const fwd = getHeader(req, "x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return getHeader(req, "x-real-ip") || "unknown";
}

function hashIp(ip: string, salt: string): string {
  return crypto.createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return { url, key };
}

function applyCors(req: ApiRequest, res: ApiResponse): boolean {
  const allowedOrigin =
    process.env.ALLOWED_ORIGIN || "https://immortal-portfolio.vercel.app";
  const origin = getHeader(req, "origin");

  if (!origin || origin === allowedOrigin) {
    res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return true;
  }
  return false;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (applyCors(req, res)) return;

  const config = getSupabaseConfig();
  if (!config) {
    res.status(503).json({ error: "Notes service is not configured yet." });
    return;
  }

  const headers = {
    apikey: config.key,
    Authorization: `Bearer ${config.key}`,
    "Content-Type": "application/json",
  };

  if (req.method === "GET") {
    try {
      const rawLimit = Number(req.query?.limit ?? 12);
      const limit = Number.isFinite(rawLimit)
        ? Math.min(24, Math.max(1, Math.floor(rawLimit)))
        : 12;

      const cursorParam = req.query?.cursor;
      const cursor = Array.isArray(cursorParam) ? cursorParam[0] : cursorParam;

      const params = new URLSearchParams({
        select: "id,name,message,color,created_at",
        status: "eq.approved",
        order: "created_at.desc",
        limit: String(limit + 1),
      });

      if (cursor && !Number.isNaN(Date.parse(cursor))) {
        params.set("created_at", `lt.${cursor}`);
      } else {
        const rawOffset = Number(req.query?.offset ?? 0);
        const offset = Number.isFinite(rawOffset)
          ? Math.max(0, Math.floor(rawOffset))
          : 0;
        params.set("offset", String(offset));
      }

      const response = await fetch(`${config.url}/rest/v1/notes?${params}`, {
        headers,
      });

      if (!response.ok) {
        res.status(502).json({ error: "Unable to load notes right now." });
        return;
      }

      const rows = (await response.json()) as {
        id: string;
        name: string | null;
        message: string;
        color: string;
        created_at: string;
      }[];

      const hasMore = rows.length > limit;
      const pageRows = hasMore ? rows.slice(0, limit) : rows;
      const nextCursor =
        hasMore && pageRows.length > 0
          ? pageRows[pageRows.length - 1].created_at
          : null;

      res.setHeader(
        "Cache-Control",
        "public, s-maxage=30, stale-while-revalidate=60"
      );
      res.status(200).json({
        notes: pageRows.map((row) => ({
          ...row,
          name: row.name || "Anonymous",
        })),
        hasMore,
        nextCursor,
      });
    } catch {
      res.status(500).json({ error: "Unable to load notes right now." });
    }
    return;
  }

  if (req.method === "POST") {
    try {
      const rawBody =
        typeof req.body === "string"
          ? req.body
          : JSON.stringify(req.body ?? {});

      if (Buffer.byteLength(rawBody, "utf8") > NOTE_LIMITS.maxBodyBytes) {
        res.status(413).json({ error: "Request body too large." });
        return;
      }

      const parsedBody =
        typeof req.body === "string" ? JSON.parse(req.body) : req.body;

      const validation = validateNoteSubmission(parsedBody ?? {});
      if (!validation.ok) {
        res.status(validation.status).json({ error: validation.error });
        return;
      }

      const salt = process.env.IP_HASH_SALT || "immortal-default-salt";
      const ipHashed = hashIp(getClientIp(req), salt);
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();

      // Per-IP rate limit: max 3 notes per hour
      const rateParams = new URLSearchParams({
        select: "id",
        ip_hash: `eq.${ipHashed}`,
        created_at: `gte.${oneHourAgo}`,
      });
      const rateRes = await fetch(
        `${config.url}/rest/v1/notes?${rateParams}`,
        { headers }
      );
      if (rateRes.ok) {
        const recent = (await rateRes.json()) as { id: string }[];
        if (isRateLimited(recent.length)) {
          res.status(429).json({
            error: "Rate limit reached. Please wait before posting again.",
          });
          return;
        }
      }

      // Duplicate message rejection within last 24 hours
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const dupParams = new URLSearchParams({
        select: "id",
        message: `eq.${validation.data.message}`,
        created_at: `gte.${oneDayAgo}`,
        limit: "1",
      });
      const dupRes = await fetch(`${config.url}/rest/v1/notes?${dupParams}`, {
        headers,
      });
      if (dupRes.ok) {
        const dupes = (await dupRes.json()) as { id: string }[];
        if (dupes.length > 0) {
          res
            .status(409)
            .json({ error: "That note has already been submitted recently." });
          return;
        }
      }

      const insertRes = await fetch(`${config.url}/rest/v1/notes`, {
        method: "POST",
        headers: { ...headers, Prefer: "return=representation" },
        body: JSON.stringify({
          name: validation.data.name,
          message: validation.data.message,
          color: validation.data.color,
          status: "pending",
          ip_hash: ipHashed,
        }),
      });

      if (!insertRes.ok) {
        res.status(502).json({ error: "Could not stick note. Please retry." });
        return;
      }

      const inserted = (await insertRes.json()) as { id: string }[];
      res.status(201).json({
        ok: true,
        id: inserted[0]?.id,
        status: "pending",
        message: "Note sent — waiting for approval.",
      });
    } catch {
      res.status(400).json({ error: "Invalid request." });
    }
    return;
  }

  res.status(405).json({ error: "Method not allowed." });
}
