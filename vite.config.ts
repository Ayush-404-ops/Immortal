import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const ALLOWED_COLORS = new Set(["yellow", "pink", "mint", "blue", "lavender"]);
const LINK_RE =
  /(https?:\/\/|www\.|[a-z0-9-]+\.(com|org|net|io|dev|co|xyz|info|biz|me|ru|cn)(\/|\b))/i;

/**
 * Dev-only mock endpoint for /api/notes so `npm run dev` works without Vercel/Supabase.
 * Does NOT run in production builds (api/notes.ts handles production).
 */
function devNotesApiPlugin(): Plugin {
  const devNotes = [
    {
      id: "dev-seed-1",
      name: "Visitor",
      message: "Clean blueprint grid and Ember palette. Love the terminal stack inspector!",
      color: "yellow",
      created_at: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
    },
    {
      id: "dev-seed-2",
      name: "Anonymous",
      message: "Nice work on IndieVault RBAC and the SmartContainer pipeline.",
      color: "mint",
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    },
  ];

  return {
    name: "dev-notes-api",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use("/api/notes", (req, res, next) => {
        if (req.method === "GET") {
          res.setHeader("Content-Type", "application/json");
          res.statusCode = 200;
          res.end(
            JSON.stringify({
              notes: devNotes,
              hasMore: false,
              nextCursor: null,
            })
          );
          return;
        }

        if (req.method === "POST") {
          let raw = "";
          req.on("data", (chunk) => {
            raw += chunk;
          });
          req.on("end", () => {
            res.setHeader("Content-Type", "application/json");
            try {
              const parsed = JSON.parse(raw || "{}") as {
                name?: string;
                message?: string;
                color?: string;
                website?: string;
              };
              if (typeof parsed.website === "string" && parsed.website.trim().length > 0) {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: "Submission rejected." }));
                return;
              }
              const msg = typeof parsed.message === "string" ? parsed.message.trim() : "";
              if (!msg || msg.length > 280) {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: "Message must be between 1 and 280 characters." }));
                return;
              }
              if (LINK_RE.test(msg)) {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: "Links are not allowed in notes." }));
                return;
              }
              const color =
                typeof parsed.color === "string" && ALLOWED_COLORS.has(parsed.color)
                  ? parsed.color
                  : "yellow";
              const name =
                typeof parsed.name === "string" && parsed.name.trim().length > 0
                  ? parsed.name.trim().slice(0, 40)
                  : "Anonymous";
              const newNote = {
                id: `dev-${Date.now()}`,
                name,
                message: msg,
                color,
                created_at: new Date().toISOString(),
              };
              devNotes.unshift(newNote);
              res.statusCode = 201;
              res.end(
                JSON.stringify({
                  id: newNote.id,
                  message: "Thanks, your note is waiting for review.",
                })
              );
            } catch {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: "Invalid JSON body." }));
            }
          });
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), devNotesApiPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes("node_modules/react") ||
            id.includes("node_modules/react-dom") ||
            id.includes("node_modules/react-router")
          ) {
            return "vendor-react";
          }
        },
      },
    },
  },
});
