// All site copy lives here. Edit this file to update the portfolio.

export const person = {
  name: "Nikhil Kadam",
  fullName: "Nikhil Rajesh Kadam",
  initials: "NK",
  role: "Backend & Full Stack Developer",
  city: "Mumbai, India",
  email: "nikhilrkadam2005@gmail.com",
  github: "https://github.com/theanarchist123",
  linkedin: "https://www.linkedin.com/in/nikhil-kadam-20584930a",
  now: "Final-year B.E. IT at VESIT",
  stackLine: "FastAPI · Node · Postgres · LangGraph",
  status: "Open to 6-month internships",
};

export type Project = {
  slug: string;
  name: string;
  oneLiner: string;
  role: string;
  badge?: string;
  year: string;
  stack: string[];
  summary: string;
  problem: string;
  built: string[];
  honest?: string;
  live?: string;
  code?: string;
  tone: "accent" | "ink" | "paper";
  tag: string;
  status: string;
  recognition: string;
  flowTitle: [string, string];
  flow: { t: string; d: string }[];
  shots: { src: string; caption: string }[];
  result: string;
};

export const projects: Project[] = [
  {
    slug: "pramaan",
    name: "Pramaan",
    oneLiner: "A registry where every claim shows its proof.",
    role: "Backend · solo",
    badge: "570+ tests",
    year: "2026",
    stack: ["FastAPI", "PostgreSQL", "pgvector", "Redis", "LangGraph", "Docker", "GitHub Actions"],
    summary:
      "A Who's Who of Indian achievers where nothing is taken on trust. People get listed by chatting with an assistant; each achievement is labelled with how far it has been proven, and approved profiles become signed certificates anyone can verify.",
    problem:
      "Anyone can type “award-winning” on a profile. Fake degrees and borrowed honours are easy to write and hard to catch, and most directories are just a pile of self-claims.",
    built: [
      "FastAPI backend with 160+ REST endpoints, async SQLAlchemy, PostgreSQL + pgvector and 21 Alembic migrations.",
      "A LangGraph workflow that researches, fact-checks and audits claims, while fixed rules (not the model) make the final call.",
      "Ed25519-signed certificates and a hash-chained Merkle transparency log, so editing one word breaks verification.",
      "Scoped API keys, Redis-backed rate limiting, role-based access with two-person approval for risky actions, and signed webhooks.",
      "Python and TypeScript SDKs plus an MCP server so other agents can search and verify.",
      "570+ pytest tests and GitHub Actions CI running on real Postgres and Redis, with migration checks and Docker image builds.",
    ],
    live: "https://pramaan-rose-chi.vercel.app/",
    code: "https://github.com/theanarchist123/Pramaan",
    tone: "accent",
    tag: "Verified achievers registry",
    status: "Live",
    recognition: "570+ tests",
    flowTitle: ["From claim", "to certificate"],
    flow: [
      { t: "Talk", d: "A chat builds the profile" },
      { t: "Research", d: "Public evidence is gathered" },
      { t: "Check", d: "Citations must exist in the source" },
      { t: "Audit", d: "Fixed rules decide, people review doubts" },
      { t: "Sign", d: "Ed25519 certificate with a QR code" },
    ],
    shots: [
      { src: "/shots/pramaan-1.webp", caption: "Plain-language search" },
      { src: "/shots/pramaan-2.webp", caption: "The registry" },
      { src: "/shots/pramaan-3.webp", caption: "Three steps to a profile" },
    ],
    result: "A registry you can check, not just trust",
  },
  {
    slug: "aangan",
    name: "Aangan",
    oneLiner: "Family care for NRIs. Agents act, code guards.",
    role: "Full stack · solo",
    badge: "Web + mobile",
    year: "2026",
    stack: ["FastAPI", "LangGraph", "Supabase", "Next.js", "Expo", "Gemini", "Sarvam"],
    summary:
      "A care platform for Indians abroad whose parents live back home. Agents book, remind, read documents and raise the alarm in the parents' language, but money, medical consent and sharing are guarded by plain code no model can talk its way past.",
    problem:
      "It is 2 AM in San Francisco and a father in Pune has chest pain. The insurance papers are in a drawer and the nearest relative is 40 km away. Families need help that acts fast without ever acting recklessly.",
    built: [
      "FastAPI + LangGraph orchestrator: the model only proposes a plan; a deterministic gate checks spending limits and routes risky steps to a human approval card.",
      "Amounts are taken only from the user's own words, so the model can never invent a payment.",
      "SOS never touches an LLM: a fixed plan, emergency keywords in several Indian languages and a watchdog that escalates stalled cases.",
      "Hash-chained audit log plus an append-only Postgres trigger; Aadhaar/PAN masked unless consent is granted.",
      "WhatsApp webhook with HMAC signature checks and duplicate-message protection; Gemini document reading and Sarvam Indic speech-to-text.",
      "Next.js web app and Expo mobile app, 58 pytest tests and GitHub Actions CI.",
    ],
    honest: "Ambulance dispatch, bill payment and bookings are sandbox connectors and are labelled as such in the app.",
    code: "https://github.com/theanarchist123/Aangan",
    tone: "ink",
    tag: "Family care for NRIs",
    status: "Prototype · web + mobile",
    recognition: "58 tests",
    flowTitle: ["From voice note", "to action"],
    flow: [
      { t: "Speak", d: "Voice or text, in Indian languages" },
      { t: "Propose", d: "The model only drafts a plan" },
      { t: "Gate", d: "Plain code checks limits and consent" },
      { t: "Approve", d: "Big or risky steps ask a human" },
      { t: "Record", d: "Hash-chained audit log" },
    ],
    shots: [
      { src: "/shots/aangan-1.webp", caption: "Meet Mitthu" },
      { src: "/shots/aangan-2.webp", caption: "What it does" },
      { src: "/shots/aangan-3.webp", caption: "The AI proposes, code decides" },
    ],
    result: "Agents that act, with code that says no",
  },
  {
    slug: "navi",
    name: "Navi (OpsHub)",
    oneLiner: "One codebase for every site. Configured, not rebuilt.",
    role: "Backend · team build",
    badge: "Team project",
    year: "2026",
    stack: ["Express", "TypeScript", "PostgreSQL", "Drizzle ORM", "React", "Zod", "PWA"],
    summary:
      "An operations platform for warehouses, repair centres and logistics hubs. Instead of a separate app per site, one runtime renders each site's workflows from a versioned configuration.",
    problem:
      "Three operating units usually means three apps with their own logins, schemas and fragile forms. Every new field means a redeploy.",
    built: [
      "Multi-tenant PostgreSQL backend with row-level security, scoping every query to a site inside its transaction.",
      "13 typed modules configured per site through versioned JSONB releases, with publishing and rollback serialised per site.",
      "A Zod-validated configuration compiler that every release and proposal must pass.",
      "A rule-based generator that turns plain-language requests into schema-validated workflow proposals.",
      "Offline caching in IndexedDB for low-connectivity floors.",
    ],
    honest: "Built with a teammate on a shared repo.",
    live: "https://navi-five-nu.vercel.app/",
    tone: "paper",
    tag: "Operations command centre",
    status: "Live demo",
    recognition: "13 typed modules",
    flowTitle: ["From config", "to live site"],
    flow: [
      { t: "Configure", d: "Modules, fields and roles per site" },
      { t: "Compile", d: "A Zod-validated compiler checks it" },
      { t: "Publish", d: "A new immutable release" },
      { t: "Run", d: "One runtime renders every site" },
      { t: "Rollback", d: "History is never rewritten" },
    ],
    shots: [{ src: "/shots/navi-1.webp", caption: "Role-based sign in" }],
    result: "One codebase, configured per site",
  },
  {
    slug: "griha-ai",
    name: "Griha AI",
    oneLiner: "House-hunting without the broker.",
    role: "Full stack · solo",
    badge: "Live",
    year: "2026",
    stack: ["FastAPI", "MongoDB", "Playwright", "Gemini", "Next.js", "Clerk", "OSRM"],
    summary:
      "A rental search assistant for Indian cities that finds listings, ranks them against your preferences and tells you what to check before you sign.",
    problem:
      "Renting in Indian cities means brokers, stale listings and paperwork nobody explains.",
    built: [
      "Playwright scrapers for major listing sites with live progress streamed over WebSockets.",
      "Compatibility-score matching against each user's preferences, plus a price-drop monitor and alerts.",
      "Gemini-generated legal risk reports (RERA, encumbrance, tax, builder) and clause analysis for uploaded agreements.",
      "Commute times via OSRM and an LLM-powered neighbourhood assistant on a Leaflet map.",
    ],
    honest: "The legal report is AI-generated guidance, not an official verification.",
    live: "https://griha-ai-728z.vercel.app/",
    code: "https://github.com/theanarchist123/GRIHA-AI",
    tone: "accent",
    tag: "AI rental-search assistant",
    status: "Live",
    recognition: "Live on the web",
    flowTitle: ["From wishlist", "to shortlist"],
    flow: [
      { t: "Prefer", d: "Budget, area and must-haves" },
      { t: "Scrape", d: "Listings with live progress" },
      { t: "Match", d: "A compatibility score ranks them" },
      { t: "Review", d: "AI-written legal risk report" },
      { t: "Watch", d: "Price-drop alerts" },
    ],
    shots: [
      { src: "/shots/griha-ai-1.webp", caption: "Landing page" },
      { src: "/shots/griha-ai-2.webp", caption: "How it works" },
    ],
    result: "House-hunting help, live on the web",
  },
];

export const shelf = [
  { no: "A1", name: "Kisan Vaani", spine: "Kisan Vaani", line: "A Hindi AI voice assistant for farmers.", note: "1st place · Nexathon", foot: "1st place", href: "https://github.com/theanarchist123/KisanVaani" },
  { no: "A2", name: "HackNova Aid", spine: "HackNova Aid", line: "Flutter disaster app with alerts, offline guides and OCR.", note: "2nd place · Hackcelestial", foot: "2nd place", href: "https://github.com/theanarchist123/hacknova_aid" },
  { no: "A3", name: "Oncopilot", spine: "Oncopilot", line: "Clinical decision support for breast-cancer oncologists.", note: "Next.js · FastAPI", foot: "Team build", href: "https://github.com/theanarchist123/Oncopilot" },
  { no: "A4", name: "MindBridge", spine: "MindBridge", line: "Student mental-health support with three escalation tiers.", note: "Next.js · MongoDB", foot: "Side story", href: "https://github.com/theanarchist123/MindBridge" },
];

/** "Off the page" polaroids. Replace the files in public/photos with real photos and edit captions. */
export const snaps = [
  { src: "/photos/1.webp", caption: "Night shift" },
  { src: "/photos/2.webp", caption: "Deadline run" },
  { src: "/photos/3.webp", caption: "Wide view" },
  { src: "/photos/4.webp", caption: "Mumbai, after dark" },
];
export const layers = [
  { n: "01", name: "Languages", sub: "What I think in", tools: ["Python", "TypeScript", "JavaScript", "SQL", "Java", "Dart"], usedIn: "Everything" },
  { n: "02", name: "Interface", sub: "What people touch", tools: ["Next.js", "React", "React Native (Expo)", "Flutter", "Tailwind CSS", "PWA"], usedIn: "Aangan, Navi, Griha AI" },
  { n: "03", name: "API", sub: "Where requests land", tools: ["FastAPI", "Node.js", "Express", "REST", "WebSockets", "Webhooks"], usedIn: "Pramaan, Aangan, Griha AI" },
  { n: "04", name: "Data", sub: "What stays true", tools: ["PostgreSQL", "Supabase", "pgvector", "Redis", "MongoDB", "SQLAlchemy · Alembic · Drizzle"], usedIn: "Pramaan, Navi, Aangan" },
  { n: "05", name: "AI", sub: "What proposes", tools: ["LangGraph", "Gemini", "Sarvam STT", "spaCy", "OCR", "Playwright"], usedIn: "Pramaan, Aangan, Griha AI" },
  { n: "06", name: "Trust", sub: "What decides", tools: ["Auth & RBAC", "Row-level security", "HMAC webhooks", "Ed25519 signing", "Audit logs"], usedIn: "Pramaan, Aangan, Navi" },
  { n: "07", name: "Ship", sub: "How it leaves my laptop", tools: ["Docker", "GitHub Actions", "pytest", "Vercel", "Render"], usedIn: "Pramaan, Aangan" },
];

export const experience = [
  {
    n: "01",
    when: "Nov 2024 — Apr 2025",
    now: false,
    title: "Developer Intern",
    org: "PALCOA SL · Internship",
    shipped: [
      { t: "Booking APIs", d: "Node/Express + MongoDB APIs for Bayleaf Salon, in a team of four." },
      { t: "Razorpay", d: "Server-side orders with HMAC-SHA256 signature verification." },
      { t: "Admin + mail", d: "Accept or decline bookings, with email on every decision." },
    ],
    line: "",
    chips: [] as string[],
    cta: "",
  },
  {
    n: "02",
    when: "Right now",
    now: true,
    title: "Looking for my next team",
    org: "6-month internship · Pune or remote",
    shipped: [] as { t: string; d: string }[],
    line: "Available for backend, full-stack and applied-AI work where tests and correctness matter.",
    chips: ["Backend", "Full stack", "Applied AI"],
    cta: "Get in touch",
  },
  {
    n: "03",
    when: "2023 — 2027",
    now: false,
    title: "B.E., Information Technology",
    org: "Vivekanand Education Society's Institute of Technology · Mumbai",
    shipped: [] as { t: string; d: string }[],
    line: "",
    chips: ["CGPA 8.97", "Class of 2027"],
    cta: "",
  },
];

export const receipts = [
  { no: "01", award: "1st Place", event: "Nexathon", meta: "24-hour hackathon · G.H. Patel College of Engineering", built: "Kisan Vaani", href: "https://github.com/theanarchist123/KisanVaani" },
  { no: "02", award: "2nd Place", event: "Hackcelestial", meta: "36-hour hackathon · Pillai College of Engineering", built: "HackNova Aid", href: "https://github.com/theanarchist123/hacknova_aid" },
  { no: "03", award: "Top 10 Finalist", event: "DEV WITH AI", meta: "E-Cell BVDU & Unstop · Apr 2025", built: "", href: "" },
  { no: "04", award: "4× Finalist", event: "Hackathons overall", meta: "Including the two podium finishes", built: "", href: "" },
];

export const offers = [
  { n: "01", title: "Backend APIs", body: "Typed, tested FastAPI or Node services with auth, rate limits and migrations.", proof: "Pramaan · Navi" },
  { n: "02", title: "AI with guardrails", body: "LLM features where the model proposes and code decides: validated outputs, human approvals, audit trails.", proof: "Aangan · Pramaan" },
  { n: "03", title: "Full-stack product", body: "From the database schema to a Next.js or Expo front end, deployed.", proof: "Aangan · Griha AI" },
  { n: "04", title: "Tests and CI", body: "pytest suites, CI on real databases and Docker builds.", proof: "Pramaan · Aangan" },
];
