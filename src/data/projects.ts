export interface ArchNode {
  id: string;
  label: string;
  layer: string;
  note: string;
  x: number; // 0-100 percentage coordinate in schematic viewport
  y: number; // 0-100 percentage coordinate in schematic viewport
}

export interface ArchEdge {
  from: string;
  to: string;
  label?: string;
}

export interface ProjectDecision {
  choice: string;
  over: string;
  because: string;
}

export interface ProjectIncident {
  whatBroke: string;
  howFound: string;
  fix: string;
}

export interface ProjectResult {
  label: string;
  value: string;
  how: string;
}

export interface Project {
  slug: string;
  name: string;
  category: string;
  flagship?: boolean;
  outcome: string;
  year: string;
  role: string;
  stack: string[];
  description?: string[];
  problem?: string;
  constraints?: string[];
  architecture?: {
    nodes: ArchNode[];
    edges: ArchEdge[];
  };
  decisions?: ProjectDecision[];
  incident?: ProjectIncident;
  results?: ProjectResult[];
  nextTime?: string[];
  links?: {
    live?: string;
    repo?: string;
    demoVideo?: string;
  };
  /** Optional real screenshot path (e.g. "/projects/indievault.png"). Falls back to an abstract cover when omitted. */
  coverImage?: string;
  coverAlt?: string;
  media?: {
    src: string;
    alt: string;
    kind: "image" | "video";
  }[];
  repoSlug?: string;
}

export const projects: Project[] = [
  {
    slug: "indievault",
    name: "IndieVault",
    category: "Marketplace & Auth",
    flagship: true,
    outcome:
      "A two-sided marketplace where players and developers trade games directly, without losing control of who can act as what.",
    year: "2026",
    role: "Full-stack developer",
    stack: ["MySQL", "MongoDB", "Node.js", "Express", "JWT", "RBAC"],
    problem:
      "Two-sided publishing platforms break when player accounts, developer dashboards, and moderator tools share a flat permission model or squeeze unstructured reviews into rigid transactional tables.",
    constraints: [
      "Three distinct actors (players, developers, admins) requiring strict server-side boundary enforcement",
      "Relational integrity required across 7+ tables for users, listings, roles, and purchases",
      "High-volume, flexible-shape reviews and activity logs unsuitable for rigid SQL migrations",
      "Built incrementally in lab practicals — each layer verified end-to-end before stacking the next",
    ],
    architecture: {
      nodes: [
        {
          id: "client",
          label: "Client Surfaces",
          layer: "Presentation",
          note: "Role-aware views for players browsing listings, developers managing builds, and admins moderating.",
          x: 14,
          y: 50,
        },
        {
          id: "rbac",
          label: "Express + JWT / RBAC",
          layer: "Enforcement",
          note: "Verifies JWT signatures, checks bcrypt-hashed credentials at login, and enforces role permissions inside route middleware rather than trusting UI state.",
          x: 46,
          y: 50,
        },
        {
          id: "mysql",
          label: "MySQL Core (7+ tables)",
          layer: "Transactional",
          note: "Holds relational state that must stay consistent: users, roles, game listings, and purchase transactions.",
          x: 82,
          y: 26,
        },
        {
          id: "mongo",
          label: "MongoDB Store",
          layer: "Document / Log",
          note: "Stores looser, append-heavy records — player reviews and platform activity logs — without bloating the relational schema.",
          x: 82,
          y: 74,
        },
      ],
      edges: [
        { from: "client", to: "rbac", label: "Bearer JWT" },
        { from: "rbac", to: "mysql", label: "SQL core" },
        { from: "rbac", to: "mongo", label: "Reviews & logs" },
      ],
    },
    decisions: [
      {
        choice: "Split MySQL and MongoDB storage",
        over: "Single-database persistence for everything",
        because:
          "Users, listings, transactions, and role mappings demand strict foreign-key integrity across 7+ tables, while reviews and activity logs evolve faster as documents.",
      },
      {
        choice: "Middleware-enforced RBAC + JWT",
        over: "Client-side role hiding or flat user flags",
        because:
          "Hiding a developer or admin button in the UI never protects an endpoint; every mutating route verifies role claims at the Express middleware boundary.",
      },
    ],
    nextTime: [
      "Add automated integration tests covering cross-role authorization boundaries on every endpoint.",
      "Publish a live demo deployment and link the repository with reproducible seed scripts.",
    ],
    description: [
      "IndieVault is a two-sided game marketplace and developer publishing platform, built as the primary project for a full-stack web development course. It borrows structurally from Steam and itch.io: developers publish and manage listings, players discover and buy, and admins moderate — each role gated by its own permission layer rather than a single flat user table.",
      "The data layer is deliberately split: MySQL holds the relational core — users, listings, transactions, roles — across a schema of 7+ tables, while MongoDB handles looser, high-volume data like reviews and activity logs. Auth runs on JWT with bcrypt-hashed passwords, and role-based access control is enforced at the middleware layer, not just in the UI.",
      "Built incrementally, one practical at a time, in a college lab — each feature only added once the previous one was confirmed working end to end.",
    ],
  },
  {
    slug: "smartcontainer-risk-engine",
    name: "SmartContainer Risk Engine",
    category: "Applied ML",
    flagship: true,
    outcome:
      "Turns raw shipment manifests into a real-time risk score, instead of a static checklist.",
    year: "2026",
    role: "ML engineer",
    stack: ["Python", "XGBoost", "FastAPI", "ML"],
    repoSlug: "Ayush-404-ops/Hachamined2k26",
    links: {
      repo: "https://github.com/Ayush-404-ops/Hachamined2k26",
    },
    problem:
      "Port logistics teams relying on fixed rule-based checklists cannot adapt quickly to anomalous shipment manifest combinations and face bottlenecks waiting on manual review queues.",
    constraints: [
      "Needs synchronous, on-arrival manifest scoring rather than overnight batch jobs",
      "Built under hackathon time constraints where stubbed endpoints can easily mask real model integration gaps",
      "Tabular shipment manifest features with non-linear interactions",
    ],
    architecture: {
      nodes: [
        {
          id: "manifest",
          label: "Shipment Manifest",
          layer: "Input",
          note: "Raw container and shipment declaration fields submitted for inspection.",
          x: 12,
          y: 50,
        },
        {
          id: "fastapi",
          label: "FastAPI Service",
          layer: "API Boundary",
          note: "Receives incoming manifest payloads synchronously and validates request shape before inference.",
          x: 40,
          y: 50,
        },
        {
          id: "xgboost",
          label: "XGBoost Classifier",
          layer: "Inference",
          note: "Trained gradient-boosted tree model scoring manifest features in real time rather than falling back to static rules.",
          x: 68,
          y: 50,
        },
        {
          id: "score",
          label: "Risk Score Output",
          layer: "Decision",
          note: "Returns live risk classification so high-risk containers can be triaged immediately on arrival.",
          x: 90,
          y: 50,
        },
      ],
      edges: [
        { from: "manifest", to: "fastapi", label: "POST JSON" },
        { from: "fastapi", to: "xgboost", label: "Feature vector" },
        { from: "xgboost", to: "score", label: "Risk score" },
      ],
    },
    decisions: [
      {
        choice: "XGBoost over FastAPI",
        over: "Static rule checklists or batch-only scoring scripts",
        because:
          "Gradient-boosted trees handle tabular manifest features cleanly and FastAPI exposes the trained model for immediate scoring on container arrival.",
      },
    ],
    incident: {
      whatBroke:
        "An early version of the inference path returned placeholder predictions instead of real XGBoost model output.",
      howFound:
        "Auditing the end-to-end prediction flow revealed the API response was decoupled from the trained model artifact.",
      fix: "Wired the FastAPI inference route directly to the live XGBoost model and verified predictions end-to-end.",
    },
    nextTime: [
      "Add contract tests asserting prediction variance across edge-case manifests so stubbed outputs fail CI immediately.",
      "Capture and publish holdout evaluation metrics and reproducible benchmark scripts in the repository.",
    ],
    description: [
      "Built for a hackathon focused on port logistics: a machine learning platform that classifies container risk from shipment and manifest data, instead of relying on fixed rule-based checks.",
      "An XGBoost model is trained on manifest features and served through a FastAPI inference layer, so a container can be scored the moment its data arrives rather than waiting on a manual review queue.",
      "The inference path was later corrected after an early version was found to be returning placeholder predictions instead of real model output — the model now runs live end to end.",
    ],
  },
  {
    slug: "pr-review-bot",
    name: "GitHub PR Review Bot",
    category: "Developer Tooling",
    outcome:
      "Reviews every pull request the moment it opens, so feedback doesn't wait for a human to have free time.",
    year: "2026",
    role: "Designer & builder",
    stack: ["GitHub Actions", "Octokit", "Anthropic SDK"],
    problem:
      "Pull requests sit idle waiting for first-pass human feedback, and generic summary bots force reviewers to hunt manually for which line a comment refers to.",
    constraints: [
      "Must trigger automatically on PR lifecycle events inside GitHub Actions",
      "Output must parse reliably into line-anchored inline comments via GitHub's batch reviews API",
      "Designed to demonstrate judgment on a real engineering workflow rather than another CRUD app",
    ],
    architecture: {
      nodes: [
        {
          id: "pr",
          label: "Pull Request Event",
          layer: "Trigger",
          note: "GitHub Actions workflow fires automatically when a pull request opens or updates.",
          x: 13,
          y: 50,
        },
        {
          id: "octokit",
          label: "Octokit Diff Fetcher",
          layer: "Context",
          note: "Pulls the PR diff and file metadata using @octokit/rest.",
          x: 39,
          y: 50,
        },
        {
          id: "claude",
          label: "Anthropic SDK",
          layer: "Analysis",
          note: "Prompts Claude for structured JSON review items anchored to specific paths and line offsets.",
          x: 65,
          y: 50,
        },
        {
          id: "review",
          label: "Inline Batch Review",
          layer: "Enforcement",
          note: "Posts structured comments directly onto the exact diff lines via GitHub's batch reviews API.",
          x: 90,
          y: 50,
        },
      ],
      edges: [
        { from: "pr", to: "octokit", label: "Webhook" },
        { from: "octokit", to: "claude", label: "PR diff" },
        { from: "claude", to: "review", label: "JSON comments" },
      ],
    },
    decisions: [
      {
        choice: "Structured JSON prompt + GitHub batch reviews API",
        over: "Single top-level PR summary comment",
        because:
          "Line-attached inline comments meet developers at the exact hunk they need to inspect instead of burying feedback in a wall of text.",
      },
    ],
    nextTime: [
      "Publish as a reusable GitHub Action with a public demo pull request anyone can inspect.",
    ],
    description: [
      "A GitHub Actions–triggered bot designed specifically as a portfolio differentiator — something that shows judgment about a real developer workflow, not just CRUD.",
      "On each pull request, the bot fetches the diff, sends it to Claude with a structured prompt requesting JSON output, and posts the results back as inline review comments using GitHub's batch reviews API — so feedback appears attached to the exact lines it concerns.",
      "Built with @octokit/rest for the GitHub side and the Anthropic JS SDK for the review generation itself.",
    ],
  },
  {
    slug: "doctor-appointment-platform",
    name: "MERN Doctor Appointment Platform",
    category: "Full-Stack App",
    outcome:
      "An end-to-end booking flow connecting patients and doctors, from search to confirmed appointment.",
    year: "2026",
    role: "Full-stack developer",
    stack: ["MongoDB", "Express", "React", "Node.js"],
    problem:
      "Scheduling appointments through manual follow-up breaks down when patient authentication, doctor slot availability, and booking state transitions are disconnected.",
    constraints: [
      "Consistent end-to-end state across search, slot availability, authentication, and confirmation",
      "Unified JavaScript stack across client and API layers",
    ],
    architecture: {
      nodes: [
        {
          id: "react",
          label: "React Booking UI",
          layer: "Client",
          note: "Patient search, slot selection, and appointment confirmation workflow.",
          x: 16,
          y: 50,
        },
        {
          id: "api",
          label: "Node / Express API",
          layer: "Backend",
          note: "Handles authentication, availability validation, and appointment state transitions.",
          x: 50,
          y: 50,
        },
        {
          id: "mongodb",
          label: "MongoDB",
          layer: "Persistence",
          note: "Stores user accounts, doctor schedules, and confirmed appointment records.",
          x: 84,
          y: 50,
        },
      ],
      edges: [
        { from: "react", to: "api", label: "REST" },
        { from: "api", to: "mongodb", label: "Mongoose" },
      ],
    },
    nextTime: [
      "Add pessimistic slot locking or unique composite indexes to prevent double-booking races under concurrent requests.",
    ],
    description: [
      "A booking platform connecting patients with doctors across a standard MERN stack — MongoDB, Express, React, and Node.js working together end to end.",
      "Handles authentication, doctor availability, and appointment state so a booking moves cleanly from search through confirmation rather than needing manual follow-up.",
    ],
  },
];
