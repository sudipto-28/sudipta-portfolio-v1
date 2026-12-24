/**
 * All the words on the site live here, so the page can be updated without
 * touching layout code. Facts mirror the LinkedIn profile and the resume.
 */

export type StepKind = "auto" | "llm" | "human" | "out";

export type Step = {
  tag: string;
  title: string;
  text: string;
  kind: StepKind;
};

export type Pipeline = {
  label: string;
  steps: Step[];
  loop?: string;
};

export type AISystem = {
  id: string;
  kind: string;
  title: string;
  period: string;
  summary: string;
  pipelines: Pipeline[];
  points: string[];
  stats: { value: string; label: string }[];
  notes: string[];
  stack: string[];
};

export const HERO = {
  status: "Available for AI and SaaS projects",
  place: "AI Engineer at Genesys Softwares · Dhaka, Bangladesh",
  lead:
    "I'm Sudipta Mondal. I build RAG assistants, AI agents and LLM workflows, then keep them running with alerts, backups and a runbook. Behind that are eight years of building and operating software products.",
  telemetryLabel: "The AI system I run for Phantom Stays, a US membership business",
  telemetry: [
    { value: "~24,000", label: "workflow runs a month" },
    { value: "~15,000", label: "entries in the vector knowledge base" },
    { value: "1,000+", label: "members it serves" },
    { value: "21", label: "workflows migrated" },
  ],
} as const;

export const MARQUEE = [
  "RAG assistants",
  "AI agents",
  "LLM workflows",
  "n8n automation",
  "Human in the loop",
  "SaaS platforms",
  "Real-time systems",
  "Cloud & DevOps",
] as const;

export const ABOUT = {
  paragraphs: [
    "I'm an AI Engineer at Genesys Softwares in Dhaka. I build and run AI automation for our clients and for the company itself: retrieval-augmented assistants, agents that call tools, and LLM pipelines where a person signs off before anything ships.",
    "I came to AI from the product side. For seven years at Genesys I have built and operated SaaS platforms across frontend, backend and infrastructure, and I lead the teams behind two of them. That is why what I build comes with failure alerts, tested backups and documentation, and keeps working after the demo.",
  ],
  stats: [
    { value: 8, suffix: "+", label: "Years building software" },
    { value: 12, suffix: "+", label: "Products shipped" },
    { value: 24, prefix: "~", suffix: "k", label: "AI workflow runs a month" },
    { value: 2, suffix: "", label: "Product teams I lead" },
  ],
} as const;

export const AI_SYSTEMS: AISystem[] = [
  {
    id: "knowledge-assistant",
    kind: "Production AI system · n8n + LLM",
    title: "Phantom Stays — AI Knowledge Assistant (RAG)",
    period: "Aug 2026 – Present",
    summary:
      "The AI system behind Phantom Stays, a US membership business where the assistant is part of the paid product. I took it over undocumented, migrated it to client-owned infrastructure and extended it with an onboarding coach.",
    pipelines: [
      {
        label: "Answering member questions",
        steps: [
          { tag: "01", title: "Knowledge sources", text: "Community Q&A and call notes", kind: "auto" },
          { tag: "02", title: "Ingestion", text: "Writes Q&A entries and merges near-duplicates", kind: "llm" },
          { tag: "03", title: "Vector knowledge base", text: "~15,000 entries in pgvector", kind: "auto" },
          { tag: "04", title: "Retrieval", text: "Query rewrite, vector search, rerank to the best five", kind: "llm" },
          { tag: "05", title: "Tool-calling agent", text: "Lookups, web search, deep research, fallback model", kind: "llm" },
          { tag: "06", title: "Web chat + Slack bot", text: "Answers with sources, where members already are", kind: "out" },
        ],
      },
      {
        label: "AI onboarding coach, built on top",
        steps: [
          { tag: "A", title: "Slack interview", text: "Learns each new member's goals and situation", kind: "llm" },
          { tag: "B", title: "Personal plan", text: "Steps come only from a library the team owns", kind: "auto" },
          { tag: "C", title: "Daily check-ins", text: "Follows up on the plan with each member, every day", kind: "llm" },
          { tag: "D", title: "Team action cards", text: "Raised for the team when a member needs a person", kind: "out" },
          { tag: "E", title: "Dashboards", text: "One view for the member, one for the team", kind: "out" },
        ],
      },
    ],
    points: [
      "Reverse-engineered 21 undocumented n8n workflows (779 nodes) and wrote the architecture docs, the runbook and a client guide.",
      "Migrated the whole backend to client-owned infrastructure, then to a self-hosted n8n.",
      "Built the onboarding coach so every AI output is validated against the team's step library. The model never invents steps.",
      "Rebuilt the pipeline that turns call notes into draft posts, and built a daily generator that proposes X post concepts and learns from what gets posted.",
    ],
    stats: [
      { value: "1,000+", label: "members" },
      { value: "21", label: "workflows migrated" },
      { value: "~24,000", label: "runs a month" },
    ],
    notes: [
      "Failure alerts on every workflow",
      "Automatic retries",
      "Nightly backups, restore tested",
      "Runbook, docs and change log",
    ],
    stack: [
      "n8n",
      "OpenAI",
      "Claude",
      "Gemini",
      "Cohere",
      "Perplexity",
      "Supabase / pgvector",
      "Airtable",
      "Slack API",
      "React",
      "DigitalOcean",
    ],
  },
  {
    id: "seo-content-pipeline",
    kind: "Content automation · n8n + LLM",
    title: "AI SEO Content Pipeline",
    period: "Sep 2026 – Present",
    summary:
      "From topic research to a published article and back to search data, with a person approving every draft before it goes live.",
    pipelines: [
      {
        label: "One article, end to end",
        loop: "Search performance is synced back into the keyword backlog",
        steps: [
          { tag: "01", title: "Topic finder", text: "Collects topics worth writing about", kind: "auto" },
          { tag: "02", title: "Keyword finder", text: "Scores each keyword by demand and difficulty", kind: "auto" },
          { tag: "03", title: "Scheduler", text: "Picks the next keyword from the backlog each day", kind: "auto" },
          { tag: "04", title: "LLM draft", text: "Writes the article using facts the team supplied", kind: "llm" },
          { tag: "05", title: "Slack review", text: "A person reviews and approves each draft", kind: "human" },
          { tag: "06", title: "Publisher", text: "Publishes the approved article to the site", kind: "out" },
          { tag: "07", title: "Performance sync", text: "Pulls search impressions and rankings back in", kind: "auto" },
        ],
      },
    ],
    points: [
      "No article is published until someone on the team approves it in Slack.",
      "Every keyword carries a score built from search demand and difficulty.",
      "Search performance flows back, so results sit next to every keyword.",
    ],
    stats: [
      { value: "2", label: "sites" },
      { value: "170+", label: "keywords researched and scored" },
    ],
    notes: ["Human in the loop", "Scored backlog", "Closed loop"],
    stack: ["n8n", "LLM drafting", "Slack approval", "Search data sync"],
  },
  {
    id: "lead-research-outreach",
    kind: "Sales automation · n8n + LLM",
    title: "AI Lead Research & Outreach Pipeline",
    period: "Nov 2026 – Present",
    summary:
      "Turns a description of the ideal customer into verified contacts and a personalised first message for each one.",
    pipelines: [
      {
        label: "One lead, end to end",
        steps: [
          { tag: "01", title: "Target profile", text: "Who the ideal customer is, written as rules", kind: "auto" },
          { tag: "02", title: "Collect", text: "Finds companies that match the profile", kind: "auto" },
          { tag: "03", title: "Enrich", text: "Adds the right contact and company signals", kind: "auto" },
          { tag: "04", title: "Verify", text: "Checks that each email address is deliverable", kind: "auto" },
          { tag: "05", title: "LLM pass 1", text: "Drafts a personalised message for the contact", kind: "llm" },
          { tag: "06", title: "LLM pass 2", text: "Refines the draft in a second pass", kind: "llm" },
          { tag: "07", title: "Outreach-ready list", text: "Lead, contact and draft, exported together", kind: "out" },
        ],
      },
    ],
    points: [
      "Fit reason: why this company matches the profile, in one line.",
      "Verified contact: a named decision-maker with a checked email address.",
      "Personalised opening: a first line written for that company, not a template.",
      "Ready draft: a full message, refined in a second LLM pass.",
    ],
    stats: [
      { value: "2", label: "LLM passes per message" },
      { value: "4", label: "things every lead ends up with" },
    ],
    notes: ["Profile in, drafts out", "Two-pass LLM writing", "Email verification built in"],
    stack: ["n8n", "LLM drafting", "Contact enrichment", "Email verification"],
  },
];

export type Project = {
  name: string;
  kind: string;
  role?: string;
  desc: string;
  stack: string[];
  videoId: string;
  hd: boolean;
  live?: string;
  wide?: boolean;
};

export const PROJECTS: Project[] = [
  {
    name: "TaskGrid",
    kind: "Project & task management SaaS",
    role: "Delivery lead · frontend and real-time sync",
    desc: "An all-in-one project and task management platform: boards, real-time collaboration, analytics, automation and team communication. I lead delivery with a five-person team and designed the frontend and its real-time sync layer.",
    stack: ["Nuxt.js", "NestJS", "MongoDB", "PostgreSQL", "Redis", "Socket.io", "AWS"],
    videoId: "gsfYeQrA9so",
    hd: true,
    live: "https://taskgrid.io",
    wide: true,
  },
  {
    name: "Craft Music",
    kind: "Global music lesson platform",
    role: "Delivery lead · real-time lesson room",
    desc: "A real-time music learning platform connecting students and instructors worldwide with audio-optimised lessons. I lead delivery with a five-person team and designed the real-time lesson room (WebRTC audio and video).",
    stack: ["Nuxt.js", "NestJS", "WebRTC", "GetStream", "Docker", "AWS"],
    videoId: "GEPMdtkZmTU",
    hd: true,
    live: "https://craft-music.dev",
    wide: true,
  },
  {
    name: "Pengine",
    kind: "Print-on-demand SaaS",
    role: "Seller dashboard · rendering pipeline",
    desc: "A next-generation POD platform with Shopify integration, bulk mockup generation, wallets and enterprise APIs. I built the multi-tenant seller dashboard in Nuxt.js and the mockup rendering pipeline in Node.js and Go.",
    stack: ["Nuxt.js", "NestJS", "ClickHouse", "Shopify"],
    videoId: "B41rkkrPfpo",
    hd: true,
    live: "https://pengine.io",
  },
  {
    name: "Egshop",
    kind: "eCommerce SaaS platform",
    role: "Frontend · payments and delivery",
    desc: "A multi-tenant eCommerce platform built for Bangladeshi merchants. I built the frontend, including bKash, Nagad and SSLCommerz payments and Pathao and RedX delivery integrations.",
    stack: ["Node.js", "MongoDB", "Redis", "Docker"],
    videoId: "wkrosRgWdVc",
    hd: true,
    live: "https://egshop.io",
  },
  {
    name: "Campus Automation System",
    kind: "University management platform",
    role: "Websites · role-based dashboard",
    desc: "A full campus management and automation system for universities. I built the university and department websites and the role-based dashboard for departments, teachers and officers, running at JUST, CSTU and BAU.",
    stack: ["React.js", "Node.js", "PostgreSQL", "Docker"],
    videoId: "y9HwAAE0zYQ",
    hd: true,
  },
  {
    name: "BoostUGC",
    kind: "Video reviews & UGC SaaS",
    desc: "Video testimonial platform. Multi-brand agency management, secure storage, moderation at scale.",
    stack: ["Nuxt.js", "NestJS", "WebRTC", "AWS"],
    videoId: "Mvr0De1yDRY",
    hd: true,
  },
  {
    name: "Eselfmade",
    kind: "EdTech SaaS",
    desc: "EdTech SaaS with course discovery, automated payments, progress tracking and centralised admin operations.",
    stack: ["Nuxt.js", "Node.js", "PostgreSQL", "AWS"],
    videoId: "Fm08Xy39CPg",
    hd: true,
  },
  {
    name: "Forecasting & Budget Automation",
    kind: "Hatchery forecasting and budgeting",
    desc: "ACI Godrej's forecasting and budget system for hatchery planning. It replaced Excel with multi-year production and budget analytics, real-time dashboards and operational decision support.",
    stack: ["React.js", "Python", "FastAPI", "PostgreSQL"],
    videoId: "8f40GePeLWI",
    hd: true,
  },
];

export type ClientWork = {
  name: string;
  kind: string;
  desc: string;
  /** YouTube id of a walkthrough, when one exists on the channel. */
  videoId?: string;
};

export const CLIENT_WORK: ClientWork[] = [
  {
    name: "Tucker Arensberg",
    kind: "US law firm · WordPress",
    desc: "Built the custom WordPress theme and its features from scratch for a 100+ year old US law firm with nearly 100 attorneys: linked attorney, practice and office pages, PDF and vCard bio exports, HubSpot lead forms and role-based publishing.",
  },
  {
    name: "Augmentive",
    kind: "UK wellness marketplace · frontend",
    desc: "Led the frontend build in its early phase for a UK wellness and mental-health marketplace, with practitioner search, booking, payments, messaging and video sessions.",
    videoId: "x-UQDPvVOtg",
  },
];

export const EXPERIENCE = [
  {
    period: "Oct 2025 – Present",
    role: "AI Engineer",
    company: "Genesys Softwares",
    place: "Dhaka, Bangladesh",
    current: true,
    points: [
      "Took over the undocumented production RAG assistant behind Phantom Stays, a 1,000+ member US community, migrated it to client-owned infrastructure and added alerting, backups and a runbook.",
      "Built an AI onboarding coach for the same community: a Slack interview, a personal plan from a team-owned step library, daily check-ins, action cards for the team, and member and team dashboards.",
      "Built Genesys's internal AI pipelines for SEO content and for lead research and outreach.",
    ],
  },
  {
    period: "Jan 2025 – Present",
    role: "Project Manager",
    company: "Genesys Softwares",
    place: "Dhaka, Bangladesh",
    current: true,
    points: [
      "Lead delivery of two Genesys SaaS products: TaskGrid (project management) and Craft Music (real-time music lessons).",
      "Each product has a five-person team: two frontend engineers, one backend engineer, one SQA engineer and one UI/UX designer.",
      "Own the Tucker Arensberg account: maintenance and security for the law firm's five WordPress sites, and the cookie-consent system on its main site.",
    ],
  },
  {
    period: "Jan 2020 – Feb 2026",
    role: "Senior Software Engineer",
    company: "Genesys Softwares",
    place: "Dhaka, Bangladesh",
    current: false,
    points: [
      "Full-stack engineer and infrastructure owner across Genesys's SaaS products and client projects: Egshop, Pengine, Tucker Arensberg, Augmentive and the Campus Automation System.",
      "Campus Automation System runs at three Bangladeshi public universities (JUST, CSTU and BAU) with about 12,000 students and 900 teachers between them.",
      "Set up and ran the infrastructure: AWS, Docker, Kubernetes, Terraform and Ansible, with CI/CD and monitoring.",
    ],
  },
  {
    period: "Jun 2018 – Dec 2019",
    role: "Web Developer",
    company: "Utshab Technologies",
    place: "Jashore, Bangladesh",
    current: false,
    points: [
      "Built business software for clients, including an inventory management platform with multi-warehouse tracking and the Just Diary mobile app with its admin panel.",
    ],
  },
  {
    period: "Sep 2017 – May 2018",
    role: "Technical Trainer",
    company: "Utshab Training Institute",
    place: "Jashore, Bangladesh",
    current: false,
    points: [
      "Taught web development, WordPress development and ICT to more than 2,000 learners.",
    ],
  },
] as const;

export const REVIEWS = [
  {
    platform: "Upwork",
    text: "Sudipta delivered a complete SaaS platform on time and beyond expectations. The architecture was clean, scalable, and well-documented. Truly a senior-level engineer who thinks like a product owner.",
    image: "/clients/Josiah Lowe-ceo-mountainy.jpeg",
    name: "Josiah Lowe",
    role: "CEO · Mountainy",
  },
  {
    platform: "Direct",
    text: "The WebRTC implementation for our music platform was flawless. Sub-100ms latency globally, zero audio artefacts. He handled the entire infrastructure from scratch. Highly recommend for real-time systems.",
    image: "/clients/james-craft-ceo-carft-music.jpeg",
    name: "James Craft",
    role: "CEO · Craft Music",
  },
  {
    platform: "LinkedIn",
    text: "Replaced our entire Excel forecasting workflow with a robust system in 8 weeks. The dashboard is intuitive and the automation saves our team 20+ hours a week. Exceptional problem-solver.",
    image: "/clients/archie-norman-mercury.jpeg",
    name: "Archie Norman",
    role: "Founder · Mercury",
  },
  {
    platform: "Upwork",
    text: "Outstanding Shopify app development. Deep API knowledge, clean code, deployed to production without a single issue. Responded quickly and adapted to our changing requirements throughout.",
    image: "/clients/eric-toz-shineon.jpeg",
    name: "Eric Toz",
    role: "Founder · ShineOn",
  },
  {
    platform: "Direct",
    text: "Sudipta rebuilt our backend from a monolith to microservices in a way that caused zero downtime. Our system now handles 10x the load with the same infrastructure costs. Remarkable engineering.",
    image: "/clients/eric-dunion-ceo-mentis.jpeg",
    name: "Eric Dunion",
    role: "CEO · Mentis",
  },
  {
    platform: "LinkedIn",
    text: "As our Fractional CTO, Sudipta helped us go from MVP to Series A in 9 months. He made smart architectural decisions early that saved us enormous refactor costs down the line. A rare find.",
    image: "/clients/kit-norman-ceo-augmentive.jpeg",
    name: "Kit Norman",
    role: "CEO · Augmentive",
  },
] as const;

export const SERVICES = [
  {
    mark: "RAG",
    name: "AI Assistants & RAG",
    desc: "Assistants that answer from your own knowledge, in web chat or Slack, with sources. Built to be operated, not only launched.",
    items: [
      "Knowledge ingestion and de-duplication",
      "Vector search with reranking (pgvector)",
      "Tool-calling agents with a fallback model",
      "Web chat and Slack delivery",
      "Alerts, backups and a runbook",
    ],
    terms: "Starts with a discovery call",
  },
  {
    mark: "Flow",
    name: "AI Workflow Automation",
    desc: "n8n pipelines with LLM steps where they help and a human approval step where it matters: content, research, outreach, operations.",
    items: [
      "n8n pipeline design and build",
      "LLM drafting with review in Slack",
      "Enrichment and verification steps",
      "Scheduling and performance sync",
      "Takeover of undocumented automations",
    ],
    terms: "Per pipeline or retainer",
  },
  {
    mark: "SaaS",
    name: "Full-Stack SaaS Build",
    desc: "End-to-end SaaS product development, from architecture to deployment. I handle every layer so you can focus on the product.",
    items: [
      "Nuxt.js / Vue.js / React frontend",
      "NestJS / Node.js backend APIs",
      "Multi-tenant database architecture",
      "Auth, billing (Stripe), notifications",
      "Shopify and payment integrations",
    ],
    terms: "Starts with a discovery call",
  },
  {
    mark: "API",
    name: "Backend & Real-Time Systems",
    desc: "Backend systems designed for throughput, reliability and maintainability, including the real-time parts.",
    items: [
      "REST / GraphQL API design and build",
      "Real-time with Socket.io and WebRTC",
      "Database design and query optimisation",
      "Redis caching, queues, pub/sub",
      "Performance audits and fixes",
    ],
    terms: "Fixed scope or retainer",
  },
  {
    mark: "Ops",
    name: "DevOps & Cloud Setup",
    desc: "Production-grade cloud infrastructure with automated deployments and observability, for teams that ship often.",
    items: [
      "AWS architecture design",
      "Docker / Kubernetes orchestration",
      "Terraform and Ansible",
      "CI/CD pipelines (GitHub Actions)",
      "Monitoring, logging, alerting",
    ],
    terms: "One-time or ongoing",
  },
  {
    mark: "PM",
    name: "Project Management",
    desc: "Hands-on delivery management for software teams. I keep scope, timelines, communication and execution aligned.",
    items: [
      "Sprint planning and backlog grooming",
      "Coordination across dev, design and QA",
      "Timeline, scope and risk management",
      "Client and stakeholder communication",
      "Delivery tracking and status reporting",
    ],
    terms: "Per sprint or retainer",
  },
] as const;

export const STACK = [
  {
    group: "AI & automation",
    items: [
      "n8n",
      "OpenAI",
      "Claude",
      "Gemini",
      "Cohere",
      "Perplexity",
      "pgvector / Supabase",
      "Slack API",
      "Airtable",
    ],
  },
  {
    group: "Frontend",
    items: ["React", "Next.js", "Vue 3", "Nuxt.js", "TypeScript"],
  },
  {
    group: "Backend & data",
    items: [
      "NestJS",
      "Node.js",
      "Python / FastAPI",
      "Go",
      "PostgreSQL",
      "MongoDB",
      "Redis",
      "ClickHouse",
      "Socket.io",
      "WebRTC",
      "GraphQL",
    ],
  },
  {
    group: "Cloud & DevOps",
    items: [
      "AWS",
      "Docker",
      "Kubernetes",
      "Terraform",
      "Ansible",
      "GitHub Actions",
      "DigitalOcean",
    ],
  },
] as const;

export const BUDGET_OPTIONS = [
  "Under $5k",
  "$5k – $15k",
  "$15k – $50k",
  "$50k+",
  "Monthly Retainer",
] as const;

/** Section headings. `accent` is the part set in italic serif. */
export const SECTIONS = {
  about: {
    eyebrow: "About",
    title: "I make AI useful, then I make it",
    accent: "reliable.",
    lead: "",
  },
  systems: {
    eyebrow: "01 — AI systems",
    title: "Built to run,",
    accent: "not to demo.",
    lead: "Three systems I run today. Each diagram shows the real steps: where automation does the work, where an LLM writes or decides, and where a person signs off.",
  },
  work: {
    eyebrow: "02 — Products",
    title: "SaaS platforms I've",
    accent: "built and led.",
    lead: "Before AI came the products. These are platforms I built across the stack, two of which I now lead. Each card opens a walkthrough video.",
  },
  experience: {
    eyebrow: "03 — Experience",
    title: "From teaching code to",
    accent: "running AI.",
    lead: "",
  },
  reviews: {
    eyebrow: "04 — Reviews",
    title: "What clients",
    accent: "say.",
    lead: "",
  },
  services: {
    eyebrow: "05 — Services",
    title: "What I can",
    accent: "take on.",
    lead: "Pick a service to start an enquiry with it already filled in.",
  },
  stack: {
    eyebrow: "06 — Stack",
    title: "Tools I",
    accent: "work in.",
    lead: "",
  },
  contact: {
    eyebrow: "07 — Contact",
    title: "Have a system that needs to",
    accent: "run?",
    lead: "Available for AI systems, SaaS builds, DevOps setups and project management engagements. Tell me what you are building and what is getting in the way.",
  },
} as const;

export const STEP_LEGEND = [
  { kind: "auto", label: "Automation step" },
  { kind: "llm", label: "LLM step" },
  { kind: "human", label: "Human step" },
  { kind: "out", label: "Output" },
] as const;

export const FOOTER = {
  tagline: "AI systems that run in production.",
  place: "Dhaka, Bangladesh",
} as const;
