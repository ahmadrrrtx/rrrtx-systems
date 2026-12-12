/**
 * The four systems — one typed source for /systems and /systems/[slug].
 *
 * Same rule as /work: nothing here is invented. Every number, language, module
 * count and cadence is already published elsewhere on this site (the home
 * tabbed chapter, the case studies, the desk subdomain). Prices are deliberately
 * absent: engagements are quoted per scope, and the CTA says so.
 */

export type SystemStage = {
  /** Two-digit step number, mono. */
  n: string;
  title: string;
  note: string;
};

export type SystemInclude = {
  title: string;
  note: string;
};

export type SystemProof = {
  href: string;
  label: string;
  note: string;
  /** Opens the desk product rather than an internal case study. */
  external?: boolean;
};

export type SystemVisualKind = "desk" | "storefront" | "agent" | "platform";

export type System = {
  slug: string;
  n: string;
  name: string;
  /** One line under the name on the card. */
  fact: string;
  /** The promise, set large on the detail page. */
  tagline: [string, string];
  /** Card summary — two sentences at most. */
  summary: string;
  /** Detail page lede. */
  lede: string;
  /** How the engagement is priced — quoted, never a number. */
  engagement: string;
  /** Colour of this system's segment in the sequence bar. */
  bar: string;
  visual: SystemVisualKind;
  includes: SystemInclude[];
  stages: SystemStage[];
  stack: string[];
  proof: SystemProof[];
  /** Honest fit / not-a-fit, in the site's own voice. */
  fit: string[];
  notFit: string[];
  faq: { q: string; a: string }[];
  cta: { href: string; label: string };
};

export const SYSTEMS: System[] = [
  {
    slug: "front-desk",
    n: "01",
    name: "Front Desk",
    fact: "desk.rrrtx-systems.com",
    tagline: ["The front desk", "that never sleeps."],
    summary:
      "Every WhatsApp answered in seconds, every job booked — in English, Arabic, Hindi and Urdu — with a human handoff the moment it matters.",
    lede:
      "RRRTX Desk is our own product: an AI front desk for service businesses. It takes the enquiry at the hour it arrives, qualifies it, books the job, and writes the owner a digest before the shop opens. Installed in seven days. Owned by you, run by us.",
    engagement: "Quoted per desk",
    bar: "#5fe3a8",
    visual: "desk",
    includes: [
      {
        title: "WhatsApp-first intake",
        note: "The channel your customers already use, wired to a real conversation rather than a form with a phone field.",
      },
      {
        title: "Four languages, one desk",
        note: "English, Arabic, Hindi and Urdu on the same number — no separate queues, no translation vendor in the middle.",
      },
      {
        title: "Booking, not just replying",
        note: "It qualifies the job, offers real slots and confirms them, so the enquiry ends as a booking instead of a read receipt.",
      },
      {
        title: "Owner digest at 07:00",
        note: "A short morning summary: jobs booked, revenue captured, what the desk declined and why.",
      },
      {
        title: "Human handoff log",
        note: "Every conversation the desk escalated, with the reason, so nothing quietly disappears overnight.",
      },
      {
        title: "Installed in seven days",
        note: "Scoped, configured and handed over in a week — the desk runs on your number, your hours, your rules.",
      },
    ],
    stages: [
      { n: "01", title: "Enquiry", note: "A customer messages the number. The desk answers in seconds, at any hour." },
      { n: "02", title: "Qualify", note: "It asks what the job actually is, where, and when — in the customer's own language." },
      { n: "03", title: "Book", note: "Real slots are offered and confirmed; the appointment lands in the owner's day." },
      { n: "04", title: "Digest", note: "At 07:00 the owner reads jobs booked, revenue captured and anything still open." },
      { n: "05", title: "Handoff", note: "Anything outside the rules goes to a human, with the whole conversation attached." },
    ],
    stack: ["Next.js", "Turso", "WhatsApp Cloud API", "LLM tool-calling"],
    proof: [
      {
        href: "https://desk.rrrtx-systems.com",
        label: "desk.rrrtx-systems.com",
        note: "The live product — pricing, install and the same four-language desk we deploy.",
        external: true,
      },
    ],
    fit: [
      "You lose bookings because replies arrive hours late.",
      "Enquiries arrive in more than one language.",
      "The owner is the only person who answers the phone.",
    ],
    notFit: [
      "You need a call centre with fifty seats.",
      "Your enquiries are already handled inside a CRM you intend to keep.",
    ],
    faq: [
      {
        q: "Is this a chatbot on the website?",
        a: "No. It runs on your WhatsApp number — the channel customers actually message — and the same desk can answer a website form.",
      },
      {
        q: "Who owns the conversations?",
        a: "You do. The desk runs on your number and your data; we run and maintain it under the engagement.",
      },
      {
        q: "What happens when it does not know?",
        a: "It hands the conversation to a human with the full thread attached, and the handoff is logged in the morning digest.",
      },
    ],
    cta: { href: "https://desk.rrrtx-systems.com", label: "Visit the Desk site" },
  },
  {
    slug: "commerce-web",
    n: "02",
    name: "Commerce & Web Systems",
    fact: "Custom storefronts & websites",
    tagline: ["Storefronts that sell.", "Websites that speak."],
    summary:
      "Built-from-scratch stores with real cart logic, cash-on-delivery flows and conversion architecture — not a template with the colours swapped.",
    lede:
      "A storefront is a payments problem, a courier problem and a trust problem wearing a design. We build the whole thing: catalogue and cart, COD and online payment, order states, and a brand system that survives a print run.",
    engagement: "Quoted per build",
    bar: "#34d399",
    visual: "storefront",
    includes: [
      {
        title: "Custom frontend & backend",
        note: "Next.js and a real database schema — catalogue, variants, wholesale and retail pricing, written for how you actually sell.",
      },
      {
        title: "COD-first checkout",
        note: "Cash-on-delivery is the default in this market. Order states, courier handoff and confirmation calls are part of the build.",
      },
      {
        title: "WhatsApp ordering",
        note: "For customers who will not fill a cart: a WhatsApp path that still produces a real order, not a message someone retypes.",
      },
      {
        title: "Payment & integration setup",
        note: "Card and wallet flows wired and tested end to end, with the failure paths handled rather than discovered.",
      },
      {
        title: "Conversion architecture",
        note: "Category structure, product hierarchy and the enquiry path are decided before a single pixel is styled.",
      },
      {
        title: "QA, testing & launch",
        note: "Real orders placed on real devices before launch, plus a handover pass so your team can run it.",
      },
    ],
    stages: [
      { n: "01", title: "Scope", note: "What sells, to whom, at what price — and which of those facts the current site gets wrong." },
      { n: "02", title: "Structure", note: "Catalogue, categories and order states on paper before any styling." },
      { n: "03", title: "Build", note: "Frontend, database and integrations in milestones you can click through." },
      { n: "04", title: "Test", note: "COD and online orders placed on real phones, then the edge cases." },
      { n: "05", title: "Launch", note: "Handover, source, deployment config — and thirty days of post-launch fixes." },
    ],
    stack: ["Next.js", "Turso", "Tailwind", "Vercel"],
    proof: [
      {
        href: "/work/janjua-sports-ecommerce",
        label: "Janjua Sports",
        note: "COD-first storefront, seven category stores, 15K+ orders (brand-reported).",
      },
      {
        href: "/work/lovebites-restaurant-website",
        label: "Love Bites",
        note: "Three branch menus, zero carts — ordering by WhatsApp and phone by design.",
      },
    ],
    fit: [
      "You sell physical stock and take cash on delivery.",
      "Your current store loses orders somewhere between cart and courier.",
      "You want the catalogue, the brand and the checkout to agree with each other.",
    ],
    notFit: [
      "You need a one-page brochure site this week.",
      "You want us to resell and restyle someone else's theme.",
    ],
    faq: [
      {
        q: "Can it handle cash on delivery properly?",
        a: "Yes — COD is the default path, including order states, confirmation and courier handoff rather than a checkbox at checkout.",
      },
      {
        q: "Do you migrate an existing store?",
        a: "Products, categories and order history move across where the platform exposes them; the migration is scoped in discovery.",
      },
      {
        q: "Who owns the store afterwards?",
        a: "You do — source, database and deployment configuration are handed over.",
      },
    ],
    cta: { href: "/contact", label: "Discuss your store" },
  },
  {
    slug: "ai-agents",
    n: "03",
    name: "AI Agents & Automation",
    fact: "Python · Make.com · n8n",
    tagline: ["Agents that read.", "Workflows that run."],
    summary:
      "Scheduled agents that gather and summarise, and workflows that move a form to an inbox without anyone watching the queue.",
    lede:
      "Most automation fails quietly: a webhook stops firing and nobody notices for a month. We build the agent or scenario, then the retries, alerts and documentation that keep it running — on infrastructure you control.",
    engagement: "Quoted per pipeline",
    bar: "#0b7a55",
    visual: "agent",
    includes: [
      {
        title: "Agent or automation logic",
        note: "Classification, summarising, routing — written as a pipeline with a clear input and a checkable output.",
      },
      {
        title: "Make.com, n8n, webhooks, APIs",
        note: "Whichever fits the job, wired as one monitored pipeline rather than three tools that each think they are in charge.",
      },
      {
        title: "Retries & alerts",
        note: "Failures retry, then escalate to a human. Silence is treated as a bug, not a success.",
      },
      {
        title: "Scheduled runs",
        note: "Polling on a cadence that suits the data — the published RSS agent reads 25+ feeds every six hours.",
      },
      {
        title: "Cost discipline",
        note: "The RSS intelligence agent runs at $0 API cost on $7/mo of infrastructure. Cheap is a design decision, not luck.",
      },
      {
        title: "Documentation & handover",
        note: "The blueprint is published, so the pipeline can be read, audited and rebuilt by someone else.",
      },
    ],
    stages: [
      { n: "01", title: "Find the labour", note: "The repetitive task that eats hours, and what a correct output looks like." },
      { n: "02", title: "Blueprint", note: "Trigger, steps and output drawn as a scenario before anything is connected." },
      { n: "03", title: "Build", note: "Modules, prompts and API calls, with the failure path written first." },
      { n: "04", title: "Observe", note: "Retries, alerts and a log you can actually read when it misfires." },
      { n: "05", title: "Hand over", note: "Documented and published — including the credentials plan." },
    ],
    stack: ["Python", "Make.com", "n8n", "LLM APIs", "Turso"],
    proof: [
      {
        href: "/work/make-automation-agent",
        label: "Make · forms to inbox in 90 seconds",
        note: "Client work: a three-module scenario, Sheets → HTTP → Gmail, scheduled, blueprint published.",
      },
      {
        href: "/work/gemma-rss-intelligence-agent",
        label: "Gemma RSS intelligence agent",
        note: "Open source: 25+ feeds every six hours at $0 API cost on $7/mo infrastructure.",
      },
    ],
    fit: [
      "The same copy-paste task happens every morning.",
      "Data arrives from feeds, forms or inboxes and needs sorting.",
      "You want the pipeline documented, not a mystery in someone's account.",
    ],
    notFit: [
      "The process has never been done correctly by a human once.",
      "You need a model trained on your own proprietary corpus.",
    ],
    faq: [
      {
        q: "Do I need paid AI credits?",
        a: "Not always. The published RSS agent runs at zero API cost; where a hosted model is the right call, the running cost is quoted up front.",
      },
      {
        q: "What happens when a step fails?",
        a: "It retries, then alerts a human. Every pipeline ships with the failure path, not just the happy one.",
      },
      {
        q: "Can my team maintain it?",
        a: "That is the point of the documentation and the published blueprint — it is meant to be readable by whoever comes next.",
      },
    ],
    cta: { href: "/contact", label: "Discuss an automation" },
  },
  {
    slug: "full-stack",
    n: "04",
    name: "Full-Stack Systems",
    fact: "Next.js · Turso · owned end-to-end",
    tagline: ["One codebase.", "One owner."],
    summary:
      "Dashboards and internal tools built around your logic and handed over with the source. No rented page builder in the middle.",
    lede:
      "When the business runs on a screen — stock, jobs, leads, reporting — the screen has to match how you work, not how a template assumes you work. We build it, hand over the source, and stay for the part where reality disagrees with the spec.",
    engagement: "Quoted per system",
    bar: "#101210",
    visual: "platform",
    includes: [
      {
        title: "Next.js + Turso, end to end",
        note: "One codebase for the interface, the API and the data layer — no glued-together stack to debug later.",
      },
      {
        title: "Dashboards & owner reporting",
        note: "The numbers the owner actually checks, on the schedule they check them.",
      },
      {
        title: "Real integrations",
        note: "Forms, inboxes, spreadsheets, WhatsApp — connected as real integrations rather than a nightly CSV export.",
      },
      {
        title: "Your logic, not a template's",
        note: "Pricing rules, approval steps and edge cases are modelled from your process.",
      },
      {
        title: "Source handed over",
        note: "Repository, database schema and deployment configuration are yours at handover.",
      },
      {
        title: "No vendor lock-in",
        note: "Nothing is rented from us. If you leave, the system leaves with you.",
      },
    ],
    stages: [
      { n: "01", title: "Map", note: "How the work flows today, including the spreadsheet everyone pretends is temporary." },
      { n: "02", title: "Model", note: "Data, roles and states agreed before interface work begins." },
      { n: "03", title: "Build", note: "In milestones, on a real database, deployable from the first week." },
      { n: "04", title: "Harden", note: "Permissions, empty states and the failures that only show up in production." },
      { n: "05", title: "Own", note: "Handover with the source, then support on your terms." },
    ],
    stack: ["Next.js", "Turso", "TypeScript", "Vercel"],
    proof: [
      {
        href: "/work/janjua-sports-ecommerce",
        label: "Janjua Sports",
        note: "A commerce platform built as one system — catalogue, COD orders and admin, source handed over.",
      },
      {
        href: "/open-source",
        label: "Public repositories",
        note: "The work we can show in full: agents and tooling, published and readable.",
      },
    ],
    fit: [
      "Your team runs on spreadsheets that have outgrown themselves.",
      "The tool you bought almost fits, and the gap costs hours a week.",
      "You want to own the code at the end.",
    ],
    notFit: [
      "An off-the-shelf SaaS already does 95% of this cheaply.",
      "You need a native mobile app first.",
    ],
    faq: [
      {
        q: "Do we really get the source?",
        a: "Yes. Repository, schema and deployment configuration are handed over; there is no rented builder in the middle.",
      },
      {
        q: "How long does a system take?",
        a: "Discovery is commonly one to two weeks; the build is planned in milestones against the scope agreed there.",
      },
      {
        q: "What happens after launch?",
        a: "Thirty days of post-launch work is included, and ongoing support is available on your terms rather than a lock-in.",
      },
    ],
    cta: { href: "/contact", label: "Scope a system" },
  },
];

export function getSystem(slug: string): System | undefined {
  return SYSTEMS.find((system) => system.slug === slug);
}

export function getSystemSlugs(): string[] {
  return SYSTEMS.map((system) => system.slug);
}

/** Previous / next in the published order, for the foot of each detail page. */
export function getSystemNeighbours(slug: string) {
  const index = SYSTEMS.findIndex((system) => system.slug === slug);
  if (index < 0) return { previous: null, next: null };
  return {
    previous: index > 0 ? SYSTEMS[index - 1] : null,
    next: index < SYSTEMS.length - 1 ? SYSTEMS[index + 1] : null,
  };
}
