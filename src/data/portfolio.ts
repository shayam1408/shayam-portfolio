export interface ArchitectureNode {
  id: string;
  label: string;
  system: string;
  constraint: string;
  choice: string;
  tradeoff: string;
}

export interface Project {
  slug: 'doshe' | 'snake-3d-app' | 'navami-veg';
  index: string;
  audience: 'systems' | 'commercial';
  audienceLabel: string;
  title: string;
  subtitle: string;
  category: string;
  status: string;
  hostKind: 'render' | 'cloudflare';
  liveUrl: string;
  repoUrl?: string;
  summary: string;
  architectureThesis: string;
  stack: string[];
  guarantees: { label: string; detail: string }[];
  modules: { name: string; role: string }[];
  nodes: ArchitectureNode[];
}

export interface ExperienceItem {
  index: string;
  role: string;
  organization: string;
  type: string;
  location: string;
  summary: string;
  highlights: string[];
}

export interface SkillGroup {
  index: string;
  domain: string;
  thesis: string;
  items: { name: string; role: string }[];
}

export const SITE = {
  name: 'Shayam Satish Shetty',
  shortName: 'Shayam Shetty',
  title: 'Shayam Satish Shetty — AI & Full-Stack Systems Portfolio',
  description:
    'Portfolio of Shayam Satish Shetty, final-year AI & ML engineering student at SMVITM (VTU) and full-stack builder specializing in resilient Node.js, Express, and SQLite architectures, bounded AI contracts, and fast static web delivery.',
  url: 'https://shayam-portfolio.pages.dev',
  role: 'AI & ML Engineering Student · Full-Stack Systems Builder',
  institution: 'SMVITM — Visvesvaraya Technological University (VTU)',
  degree: 'B.E. in Artificial Intelligence & Machine Learning (Final Year)',
  location: 'Karnataka, India · Global Remote',
  coordinates: '13.21° N, 74.75° E',
  email: 'shayamshett290@gmail.com',
  github: 'https://github.com/shayam1408',
  githubHandle: 'shayam1408',
  linkedin: 'https://www.linkedin.com/in/shayam-shetty-13208728b/',
  availability: 'Open to Software Engineering & AI Systems Roles / Internships',
};

export const NAV_LINKS = [
  { href: '/', label: 'Index', code: '00' },
  { href: '/projects/', label: 'Projects', code: '01' },
  { href: '/skills/', label: 'Skills', code: '02' },
  { href: '/experience/', label: 'Experience', code: '03' },
  { href: '/about/', label: 'About', code: '04' },
  { href: '/contact/', label: 'Contact', code: '05' },
];

export const PROJECTS: Project[] = [
  {
    slug: 'doshe',
    index: 'SYS—01',
    audience: 'systems',
    audienceLabel: 'AI & Systems',
    title: 'DOSHE',
    subtitle: 'Intent-Based Focus OS & FocusTube Study Workspace',
    category: 'Productivity Architecture · Full-Stack Web OS',
    status: 'Render Cloud Service',
    hostKind: 'render',
    liveUrl: 'https://doshe.onrender.com',
    repoUrl: 'https://github.com/shayam1408/DOSHE',
    summary:
      'An intent-based productivity operating system built with Node.js, Express, and SQLite that replaces open-ended feed browsing with explicit session contracts, Top-3 priority locking, and a distraction-free FocusTube study environment.',
    architectureThesis:
      'Attention breaks down at transition boundaries. DOSHE enforces an explicit Focus Gate before unlocking study media, pairs persistent SQLite state with an Active Urge Shield, and synthesizes native Web Audio soundscapes locally with zero external audio streaming overhead.',
    stack: ['Node.js', 'Express.js', 'SQLite', 'HTML5 / CSS3', 'JavaScript (ES6+)', 'Web Audio API', 'Render Cloud'],
    guarantees: [
      { label: 'Focus Gate', detail: 'Requires deliberate intent declaration and duration lock before entering a study session.' },
      { label: 'FocusTube', detail: 'Strips algorithmic recommendations, comments, and autoplay traps into a single-purpose study player.' },
      { label: 'Active Urge Shield', detail: 'Friction-layered interruption protocol that intercepts context switches mid-session.' },
      { label: 'Top-3 Prioritization', detail: 'Hard cap of three active tasks per cycle to prevent backlog sprawl.' },
      { label: 'Web Audio Soundscapes', detail: 'Synthesized brown/pink/ambient audio generated natively in-browser via AudioContext.' },
    ],
    modules: [
      { name: 'Express Control Plane', role: 'RESTful session lifecycle, task state mutations, and Focus Gate validation.' },
      { name: 'SQLite Persistence Layer', role: 'Single-file relational ledger tracking streaks, urge logs, and Top-3 commitments.' },
      { name: 'Web Audio Synthesizer', role: 'Procedural noise & harmonic drones running off lightweight native audio nodes.' },
    ],
    nodes: [
      {
        id: 'doshe-gate',
        label: 'Focus Gate',
        system: 'DOSHE Focus OS',
        constraint: 'Unstructured study sessions degrade quickly into passive feed browsing.',
        choice: 'Explicit session intent + Top-3 task cap validated by Express before unlocking FocusTube.',
        tradeoff: 'Adds a deliberate 5-second commitment friction at start in exchange for higher session completion.',
      },
      {
        id: 'doshe-sqlite',
        label: 'SQLite Persistence',
        system: 'DOSHE Focus OS',
        constraint: 'Session streaks, urge logs, and Top-3 tasks must survive reloads without external DB ops.',
        choice: 'Embedded single-file SQLite ledger co-located with the Node.js process.',
        tradeoff: 'Single-writer concurrency fits personal/focused OS scale cleanly without Postgres provisioning overhead.',
      },
      {
        id: 'doshe-audio',
        label: 'Web Audio Synth',
        system: 'DOSHE Focus OS',
        constraint: 'Streaming external ambient MP3 tracks wastes bandwidth and stalls offline.',
        choice: 'Procedural brown/pink noise synthesized directly via native browser AudioContext nodes.',
        tradeoff: 'Zero audio network payload at the cost of synthesized rather than recorded acoustic textures.',
      },
    ],
  },
  {
    slug: 'snake-3d-app',
    index: 'SYS—02',
    audience: 'systems',
    audienceLabel: 'AI & Systems',
    title: 'Snake-3d-app',
    subtitle: 'Deterministic Three.js 3D Engine & 120ms Timeout AI Coach',
    category: 'Real-Time 3D Engine · Bounded AI Systems',
    status: 'Render Cloud Service',
    hostKind: 'render',
    liveUrl: 'https://snake-3d-app.onrender.com',
    repoUrl: 'https://github.com/shayam1408/Snake-3d-app',
    summary:
      'A deterministic Three.js 3D arcade engine coupled to an Express and SQLite backend, featuring versioned JSON API contracts and an AI round coach bounded by a strict 120ms timeout with an instant local fallback.',
    architectureThesis:
      'External model inference latency cannot dictate a real-time loop. Snake-3d-app isolates AI coaching behind a versioned JSON contract with a hard 120ms AbortController deadline: if inference stalls or fails, a deterministic local heuristic resolves round feedback at zero frame cost.',
    stack: ['Three.js', 'Node.js', 'Express.js', 'SQLite', 'Versioned JSON Contracts', 'Prompt Engineering', 'Render Cloud'],
    guarantees: [
      { label: '120ms AI Budget', detail: 'Hard circuit-breaker timeout prevents slow model responses from blocking round transitions.' },
      { label: 'Deterministic Fallback', detail: 'Zero-latency local tactical analyzer computes pathing & hazard feedback if AI times out.' },
      { label: 'Versioned Contracts', detail: 'Strict JSON schema boundaries validate round telemetry and coaching payloads.' },
      { label: 'SQLite Telemetry', detail: 'Persists run histories, scores, and coaching diagnostics across sessions.' },
    ],
    modules: [
      { name: 'Three.js Tick Engine', role: 'Deterministic grid-step simulation decoupled from variable display refresh rates.' },
      { name: '120ms AI Coach Gateway', role: 'Express endpoint racing external prompt inference against a strict 120ms deadline.' },
      { name: 'Local Heuristic Fallback', role: 'Rule-based spatial evaluator delivering guaranteed structured coaching under any network state.' },
    ],
    nodes: [
      {
        id: 'snake-schema',
        label: 'Schema Gate',
        system: 'Snake-3d-app',
        constraint: 'Unvalidated round telemetry or malformed LLM JSON breaks client rendering.',
        choice: 'Versioned JSON contract (v1.2) checked at the Express boundary before coaching dispatch.',
        tradeoff: 'Requires explicit schema bump for new telemetry fields, preventing silent runtime mismatches.',
      },
      {
        id: 'snake-breaker',
        label: '120ms AI Breaker',
        system: 'Snake-3d-app',
        constraint: 'External LLM endpoints routinely spike past 400–2000ms and freeze post-round UX.',
        choice: 'AbortController 120ms hard deadline racing upstream inference against a 0.4ms local spatial heuristic.',
        tradeoff: 'Fallback tips are rule-based rather than generative during spikes, guaranteeing zero frame or flow stalls.',
      },
      {
        id: 'snake-sqlite',
        label: 'SQLite Persistence',
        system: 'Snake-3d-app',
        constraint: 'Leaderboards, round diagnostics, and fallback hit rates need durable cross-session storage.',
        choice: 'Lightweight SQLite telemetry table queried synchronously from Express.',
        tradeoff: 'Simple backup and zero network DB latency, scoped to single-instance Render Cloud hosting.',
      },
    ],
  },
  {
    slug: 'navami-veg',
    index: 'SYS—03',
    audience: 'commercial',
    audienceLabel: 'Commercial Web',
    title: 'Navami Veg Restaurant',
    subtitle: 'Nerul West, Navi Mumbai — Zero-Commission Ordering & Banquet Web Platform',
    category: 'Commercial Web · Static Astro + Edge Delivery',
    status: 'Cloudflare Pages Edge',
    hostKind: 'cloudflare',
    liveUrl: 'https://8942a90b.navami-veg-nerul.pages.dev',
    repoUrl: 'https://github.com/shayam1408/navami-veg-nerul',
    summary:
      'A high-craft static commercial web platform for Navami Veg Restaurant in Nerul West, Navi Mumbai—built with Astro and TypeScript for zero-commission direct ordering, Thermal KOT & Razorpay demo checkout, IST time-gated thali rules, and AC banquet hall inquiries.',
    architectureThesis:
      'Hospitality sites fail customers when slow aggregators or 30% delivery commissions sit between kitchen and guest. Built as a pure static Astro edge site on Cloudflare Pages, every menu rule—including the 4:00 PM IST thali cutoff and thermal Kitchen Order Ticket preview—executes deterministically in the browser with zero server overhead.',
    stack: ['Astro', 'TypeScript', 'HTML5 / CSS3', 'IST Time-Gated Rules', 'Thermal KOT + Razorpay Demo', 'Cloudflare Pages'],
    guarantees: [
      { label: 'Zero-Commission Ordering', detail: 'Direct cart and checkout flow bypassing third-party delivery aggregator markups.' },
      { label: '4:00 PM IST Thali Cutoff', detail: 'Deterministic Asia/Kolkata clock check enforces lunch thali availability windows automatically.' },
      { label: 'Thermal KOT + Razorpay', detail: 'Generates structured Kitchen Order Ticket receipts alongside a clean Razorpay demo payment flow.' },
      { label: 'AC Banquet Promotion', detail: 'Dedicated inquiry showcase for private family events and group dining bookings in Nerul West.' },
    ],
    modules: [
      { name: 'Static Astro Menu Catalog', role: 'Pre-rendered category views and fast mobile-first ordering flow deployed to Cloudflare edge.' },
      { name: 'IST Time-Gate Engine', role: 'Timezone-accurate rule guard enforcing the 4:00 PM IST thali cutoff regardless of client locale.' },
      { name: 'Thermal KOT & Checkout Preview', role: 'Structured 80mm receipt formatting paired with Razorpay demo order confirmation states.' },
    ],
    nodes: [
      {
        id: 'navami-thali',
        label: '4:00 PM IST Thali Cutoff',
        system: 'Navami Veg Restaurant',
        constraint: 'Lunch thalis cannot be ordered after 4:00 PM IST even if a visitor browses from another timezone or cached page.',
        choice: 'Deterministic Intl.DateTimeFormat Asia/Kolkata clock evaluation gating thali add-to-cart controls.',
        tradeoff: 'Client-side cutoff requires server re-check once live payment webhooks are added, while giving instant UX clarity today.',
      },
      {
        id: 'navami-kot',
        label: 'Thermal KOT + Razorpay',
        system: 'Navami Veg Restaurant',
        constraint: 'Direct restaurant ordering needs kitchen-ready ticket structure plus familiar Indian UPI/card checkout UX.',
        choice: 'Zero-commission order builder generating formatted Thermal KOT output with Razorpay demo checkout integration.',
        tradeoff: 'Demo-mode checkout avoids backend PCI scope on static hosting while proving end-to-end kitchen ticket parity.',
      },
      {
        id: 'navami-edge',
        label: 'Cloudflare Static Edge',
        system: 'Navami Veg Restaurant',
        constraint: 'Local diners on mobile 4G bounce quickly on heavy restaurant apps or PDF menus.',
        choice: 'Pure static Astro + TypeScript bundle served directly from Cloudflare Pages CDN.',
        tradeoff: 'Menu updates require a fast static rebuild rather than a CMS query, yielding sub-second mobile loads and zero hosting cost.',
      },
    ],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    index: 'CAT—01',
    domain: 'Languages & Core Foundations',
    thesis: 'Systems literacy spanning memory-conscious C/C++, Python ML tooling, TypeScript, and modern browser ES6+.',
    items: [
      { name: 'JavaScript (ES6+) & TypeScript', role: 'Async orchestration, AbortController deadlines, DOM & state machines' },
      { name: 'Python', role: 'AI/ML coursework, scripting, algorithmic problem solving, structured data pipelines' },
      { name: 'C / C++', role: 'Data structures, deterministic algorithms, and foundational systems engineering' },
      { name: 'HTML5 / CSS3', role: 'Semantic document architecture, custom properties, responsive grid craft' },
    ],
  },
  {
    index: 'CAT—02',
    domain: 'Backend, Persistence & APIs',
    thesis: 'Small-footprint, observable Node.js services backed by reliable relational SQLite storage.',
    items: [
      { name: 'Node.js', role: 'Event-driven backend runtimes and low-latency HTTP service orchestration' },
      { name: 'Express.js', role: 'RESTful routing, validation middleware, and bounded timeout gateways' },
      { name: 'RESTful APIs', role: 'Versioned JSON contracts, predictable error envelopes, and status discipline' },
      { name: 'SQLite', role: 'Zero-ops relational persistence for fast, portable production deployments' },
    ],
  },
  {
    index: 'CAT—03',
    domain: 'Bounded AI & Browser APIs',
    thesis: 'Treating AI as an unreliable external dependency wrapped in strict schemas and native web capabilities.',
    items: [
      { name: 'AI Contracts & Deterministic Fallbacks', role: 'Strict latency budgets (120ms), schema validation, and local heuristic safety nets' },
      { name: 'Prompt Engineering', role: 'Structured JSON output design, constrained persona & coaching telemetry prompts' },
      { name: 'Web Audio API', role: 'Zero-asset procedural soundscapes and UI feedback synthesized via native browser nodes' },
    ],
  },
  {
    index: 'CAT—04',
    domain: 'Infrastructure & Delivery',
    thesis: 'Reproducible static and containerized builds shipped cleanly to Cloudflare Pages and Render Cloud.',
    items: [
      { name: 'Cloudflare Pages & Astro', role: 'Zero-SSR static edge delivery with strict caching and security headers' },
      { name: 'Docker', role: 'Containerized runtime parity across local development and cloud hosts' },
      { name: 'Git & GitHub', role: 'Branch discipline, clean commit histories, and open-source project maintenance' },
      { name: 'Render Cloud', role: 'Production Node/Express web service deployment for live full-stack systems' },
    ],
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    index: 'EXP—01',
    role: 'Web & Software Development Intern',
    organization: 'Infotact Solutions',
    type: 'Industry Internship',
    location: 'Remote / India',
    summary:
      'Engineered production-oriented web components and full-stack workflows, turning product specifications into clean JavaScript, structured REST endpoints, and responsive browser interfaces.',
    highlights: [
      'Implemented and refined full-stack features with predictable API contracts and relational state handling.',
      'Applied modular folder organization, Git branching workflows, and cross-viewport responsive verification.',
      'Shipped iterative deliverables prioritized for reliability, low friction, and clear user flows.',
    ],
  },
  {
    index: 'EXP—02',
    role: 'Hackathon Builder & Workshop Participant',
    organization: 'DevHost Hackathon & UniCourt Web Development Workshops · SMVITM',
    type: 'Engineering Community & Hackathons',
    location: 'SMVITM, Karnataka',
    summary:
      'Built working prototypes under sprint deadlines at DevHost Hackathon and completed intensive full-stack engineering workshops alongside UniCourt engineers at SMVITM.',
    highlights: [
      'Scoped and shipped live hackathon web demos within strict timeboxes without sacrificing core stability.',
      'Practiced REST API debugging, request-lifecycle hygiene, and deployment workflows during UniCourt workshops.',
      'Applied academic AI & ML theory directly into deployed production web tools.',
    ],
  },
];

export const EDUCATION = {
  degree: 'Bachelor of Engineering (B.E.) — Artificial Intelligence & Machine Learning',
  status: 'Final Year Undergraduate',
  institution: 'Shri Madhwa Vadiraja Institute of Technology and Management (SMVITM)',
  university: 'Visvesvaraya Technological University (VTU)',
  location: 'Bantakal, Udupi, Karnataka, India',
  focus: [
    'Artificial Intelligence, Machine Learning, and Structured Prompt Systems',
    'Data Structures, Algorithms, Database Management Systems, and Operating Systems',
    'Full-Stack & Edge Web Engineering with Node.js, Express, SQLite, Astro, and Docker',
  ],
};

export const ASK_TOPICS = [
  {
    id: 'snake-ai',
    chip: '120ms AI fallback?',
    keywords: ['120', '120ms', 'snake', 'ai', 'fallback', 'timeout', 'coach', 'three', '3d', 'contract'],
    title: 'Bounded 120ms AI Contract (Snake-3d-app)',
    answer:
      'In Snake-3d-app, AI coaching runs behind a versioned v1.2 JSON contract with a strict 120ms AbortController deadline. If external inference exceeds 120ms, a local spatial heuristic engine resolves tactical feedback in ~0.4ms—keeping the Three.js loop at zero frame drops.',
    link: { label: 'Inspect Snake-3d-app Dossier', href: '/projects/#snake-3d-app' },
  },
  {
    id: 'doshe',
    chip: 'DOSHE Focus OS?',
    keywords: ['doshe', 'focus', 'focustube', 'urge', 'shield', 'audio', 'sqlite', 'productivity'],
    title: 'DOSHE Focus OS & FocusTube',
    answer:
      'DOSHE is an intent-based productivity OS built with Node.js, Express, and SQLite. It enforces a Focus Gate and Top-3 task cap before unlocking FocusTube (a distraction-stripped YouTube study player), guards sessions with an Active Urge Shield, and synthesizes native Web Audio soundscapes.',
    link: { label: 'Inspect DOSHE Dossier', href: '/projects/#doshe' },
  },
  {
    id: 'navami',
    chip: 'Navami Veg checkout?',
    keywords: ['navami', 'veg', 'restaurant', 'nerul', 'thali', 'kot', 'razorpay', 'banquet', 'commercial', 'astro'],
    title: 'Navami Veg Restaurant — Commercial Edge Platform',
    answer:
      'Built with Astro and TypeScript on Cloudflare Pages for Navami Veg Restaurant (Nerul West, Navi Mumbai), it delivers zero-commission direct ordering, a deterministic 4:00 PM IST thali cutoff, Thermal KOT + Razorpay demo checkout, and AC banquet hall promotion.',
    link: { label: 'Inspect Navami Veg Dossier', href: '/projects/#navami-veg' },
  },
  {
    id: 'infotact',
    chip: 'Infotact internship?',
    keywords: ['infotact', 'intern', 'internship', 'experience', 'work', 'devhost', 'unicourt', 'hackathon'],
    title: 'Infotact Solutions & SMVITM Workshops',
    answer:
      'Shayam interned as a Web & Software Development Intern at Infotact Solutions—building modular full-stack web features, REST integrations, and responsive UI—and built prototypes at DevHost Hackathon & UniCourt Web Development Workshops at SMVITM.',
    link: { label: 'View Experience Log', href: '/experience/' },
  },
  {
    id: 'education',
    chip: 'SMVITM & core stack?',
    keywords: ['smvitm', 'vtu', 'education', 'college', 'degree', 'stack', 'skills', 'python', 'node', 'docker'],
    title: 'B.E. AI & ML (SMVITM, VTU) & Core Stack',
    answer:
      'Final-year B.E. Artificial Intelligence & Machine Learning student at SMVITM (Visvesvaraya Technological University), Karnataka. Core stack: Python, C/C++, JavaScript (ES6+), TypeScript, Node.js, Express.js, SQLite, Astro, Docker, Web Audio API, and bounded AI contracts.',
    link: { label: 'Explore Skills & About', href: '/skills/' },
  },
  {
    id: 'contact',
    chip: 'Contact & availability?',
    keywords: ['contact', 'email', 'hire', 'role', 'job', 'remote', 'github', 'linkedin', 'resume', 'pdf'],
    title: 'Availability & Direct Contact',
    answer:
      'Based in Karnataka, India and open to global remote software engineering, full-stack, and AI systems roles or internships. Reach Shayam directly at shayamshett290@gmail.com, GitHub (@shayam1408), or export a PDF resume from the About page.',
    link: { label: 'Open Contact Page', href: '/contact/' },
  },
];
