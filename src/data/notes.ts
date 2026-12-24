export interface TechnicalNote {
  slug: string;
  title: string;
  summary: string;
  publishedAt: string;
  readingTime: string;
  relatedProjectSlug: string;
  relatedProjectName: string;
  sections: {
    heading: string;
    paragraphs: string[];
  }[];
}

export const notes: TechnicalNote[] = [
  {
    slug: "indievault-mysql-mongodb-split",
    title: "Why IndieVault keeps relational data in MySQL and reviews and logs in MongoDB",
    summary:
      "Designing around boundaries instead of forcing both transactional marketplace state and append-heavy activity records into a single storage model.",
    publishedAt: "2026-12-19",
    readingTime: "3 min read",
    relatedProjectSlug: "indievault",
    relatedProjectName: "IndieVault",
    sections: [
      {
        heading: "The boundary problem in a two-sided marketplace",
        paragraphs: [
          "IndieVault separates users into three distinct roles: players who discover and purchase games, developers who publish and manage listings, and admins who moderate the catalog. Each role carries strict server-side rules about what records it can create, mutate, or read.",
          "When building a multi-role marketplace incrementally—one lab practical at a time—the easiest shortcut is throwing every entity into whichever database is already open. That shortcut creates friction later: either rigid SQL tables start accumulating sparse JSON blobs for activity logs, or a document store gets forced to act like a relational ledger for purchases and permissions.",
        ],
      },
      {
        heading: "What belongs in the MySQL core",
        paragraphs: [
          "IndieVault uses MySQL across a schema of 7+ tables for the transactional and identity core: users, role definitions, game listings, and purchase transactions. Every entity in this layer has well-defined foreign keys and invariant relationships that must remain consistent.",
          "Authentication runs on JWT with bcrypt-hashed passwords, and role-based access control is enforced at the Express middleware layer rather than relying on UI visibility checks. Keeping identity and role assignments inside MySQL ensures a permission lookup and a listing ownership check speak the same relational language.",
        ],
      },
      {
        heading: "Why reviews and activity logs live in MongoDB",
        paragraphs: [
          "Reviews and platform activity logs behave differently from purchases and role grants. They arrive at higher volume, carry looser shapes as new event types or review metadata are added, and rarely need multi-table joins against core transaction state.",
          "Routing reviews and logs to MongoDB keeps the MySQL schema focused on the 7+ relational tables that actually require strict structure. Each store does the job it fits best, and the Express middleware acts as the single enforcement boundary coordinating both.",
        ],
      },
      {
        heading: "What I would verify next",
        paragraphs: [
          "Splitting storage introduces an operational trade-off: cross-store consistency and local setup complexity increase because developers must run both engines. Adding automated integration tests that exercise role boundaries across both stores—plus repeatable seed scripts—is the highest-leverage next step.",
        ],
      },
    ],
  },
  {
    slug: "smartcontainer-placeholder-inference-fix",
    title: "Finding and fixing a silent placeholder inference path in SmartContainer",
    summary:
      "How a stubbed prediction response slipped into an early build of the port logistics risk engine, why silent mocks are dangerous in ML APIs, and wiring the live XGBoost path.",
    publishedAt: "2026-12-19",
    readingTime: "3 min read",
    relatedProjectSlug: "smartcontainer-risk-engine",
    relatedProjectName: "SmartContainer Risk Engine",
    sections: [
      {
        heading: "The context: real-time manifest scoring under hackathon pressure",
        paragraphs: [
          "SmartContainer Risk Engine was built for a port logistics hackathon to classify container risk directly from shipment and manifest data, replacing static rule-based checklists with an XGBoost model served through FastAPI.",
          "Because the API had to score incoming manifests synchronously on arrival rather than waiting on a manual review queue, the frontend and FastAPI service were scaffolded early while the XGBoost training pipeline was still being iterated on.",
        ],
      },
      {
        heading: "What broke: a valid HTTP 200 with placeholder predictions",
        paragraphs: [
          "During end-to-end verification, an early version of the inference path was discovered to be returning placeholder predictions instead of live output from the trained XGBoost model.",
          "This failure mode is particularly deceptive in ML systems because nothing crashes. FastAPI still returns HTTP 200 with a well-formed JSON payload, the UI renders a plausible risk tier, and basic smoke checks that only assert status codes pass silently.",
        ],
      },
      {
        heading: "The fix and the engineering lesson",
        paragraphs: [
          "The inference route was rewired directly to the serialized XGBoost model artifact so every incoming manifest passes through real feature preprocessing and model scoring end to end.",
          "The lasting takeaway is straightforward: never leave a silent fallback or placeholder stub inside an inference endpoint without an explicit error or loud dev-only banner. Even better, add a contract test that feeds two contrasting manifests into the API and asserts that the model produces meaningfully different scores—catching disconnected artifacts automatically before anything ships.",
        ],
      },
    ],
  },
];
