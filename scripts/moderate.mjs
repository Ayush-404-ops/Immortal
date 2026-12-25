/**
 * Local moderation CLI for sticky notes (Supabase Postgres).
 * No public admin UI is exposed on the website.
 *
 * Required environment variables:
 *   SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 *   ADMIN_TOKEN
 *
 * Usage:
 *   node scripts/moderate.mjs list
 *   node scripts/moderate.mjs approve <uuid>
 *   node scripts/moderate.mjs reject <uuid>
 *   node scripts/moderate.mjs delete <uuid>
 */

const [, , command, id] = process.argv;

const url = process.env.SUPABASE_URL?.replace(/\/+$/, "");
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const adminToken = process.env.ADMIN_TOKEN;

if (!adminToken) {
  console.error("Missing ADMIN_TOKEN environment variable.");
  process.exit(1);
}

if (!url || !key) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}

const headers = {
  apikey: key,
  Authorization: `Bearer ${key}`,
  "Content-Type": "application/json",
};

async function main() {
  if (command === "list") {
    const params = new URLSearchParams({
      select: "id,name,message,color,status,created_at",
      status: "eq.pending",
      order: "created_at.desc",
    });
    const res = await fetch(`${url}/rest/v1/notes?${params}`, { headers });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows = await res.json();
    if (rows.length === 0) {
      console.log("No pending notes.");
      return;
    }
    for (const r of rows) {
      console.log(
        `[${r.id}] (${r.color}) ${r.created_at} | ${r.name || "Anonymous"}: ${r.message}`
      );
    }
    return;
  }

  if (command === "approve" && id) {
    const res = await fetch(
      `${url}/rest/v1/notes?id=eq.${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: { ...headers, Prefer: "return=representation" },
        body: JSON.stringify({ status: "approved" }),
      }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    console.log(`Approved note ${id}`);
    return;
  }

  if (command === "reject" && id) {
    const res = await fetch(
      `${url}/rest/v1/notes?id=eq.${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: { ...headers, Prefer: "return=representation" },
        body: JSON.stringify({ status: "rejected" }),
      }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    console.log(`Rejected note ${id}`);
    return;
  }

  if (command === "delete" && id) {
    const res = await fetch(
      `${url}/rest/v1/notes?id=eq.${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        headers,
      }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    console.log(`Deleted note ${id}`);
    return;
  }

  console.log(
    "Usage: node scripts/moderate.mjs <list|approve <id>|reject <id>|delete <id>>"
  );
  process.exit(1);
}

main().catch((err) => {
  console.error("Moderation error:", err.message);
  process.exit(1);
});
