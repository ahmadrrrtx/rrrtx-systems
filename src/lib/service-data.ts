export type ServiceDetail = {
  slug: string;
  title: string;
  headline: string;
  description: string;
  features: string[];
  image: string;
};

/**
 * Catalog metadata for the statically authored services.
 *
 * `serviceData` is the canonical service catalog: every slug here owns a real
 * route (`/services/<slug>` is statically generated), appears in navigation,
 * and is listed in the sitemap. The extra fields below keep the catalog
 * synchronized with the database contract (`services` table) so that:
 *
 *  - listings can supplement CMS rows that have not been created yet
 *    (e.g. services introduced by an upgrade before the dashboard data
 *    caught up) — see `getPublicServices` in `src/lib/queries.ts`;
 *  - seed and data-sync tooling can create matching rows.
 *
 * `isPrimary` mirrors the homepage "What We Build" bento design. Editorial
 * content (title/description) stays owned by the dashboard whenever a
 * database row exists.
 */
export type ServiceCatalogEntry = Omit<ServiceDetail, "slug"> & {
  iconName: string;
  isPrimary: boolean;
  sortOrder: number;
};

export const serviceData: Record<string, ServiceCatalogEntry> = {
  ecommerce: {
    title: "Custom Ecommerce",
    headline: "Stores That Sell. Not Just Look Good.",
    description:
      "We build ecommerce platforms from scratch — no generic themes or plugin stacks. Your storefront, cart logic, checkout flow, payment integrations, and operating dashboard are designed around the way your business actually sells.",
    features: [
      "Custom Next.js storefront engineered for speed",
      "Cart and checkout logic matched to your business",
      "Stripe, PayPal, and local payment integrations",
      "Inventory and order management workflows",
      "WhatsApp and messaging notifications",
      "Mobile-first Core Web Vitals optimization",
      "Search-ready product and category architecture",
    ],
    image: "/assets/abstract-commerce-grid.webp",
    iconName: "ShoppingCart",
    isPrimary: true,
    sortOrder: 1,
  },
  "ai-automation": {
    title: "AI Systems & Agents",
    headline: "Intelligence That Works While You Sleep.",
    description:
      "We engineer reliable AI-assisted workflows that monitor, classify, summarize, and act on business data. Each system is designed around measurable operations, explicit guardrails, observable failures, and infrastructure you control.",
    features: [
      "Local and hosted language-model integrations",
      "RSS, inbox, database, and API monitoring",
      "Slack, email, and CRM workflows",
      "Classification and summarization pipelines",
      "Human approval and escalation controls",
      "Monitoring, retries, and failure visibility",
      "Full code ownership and auditability",
    ],
    image: "/assets/ai-agent-network.webp",
    iconName: "Bot",
    isPrimary: true,
    sortOrder: 2,
  },
  "automation-workflow-engineering": {
    title: "Automation & Workflow Engineering",
    headline: "Your Systems, Talking To Each Other. Finally.",
    description:
      "We connect the tools your team already uses and remove the repetitive operational work between them. Make.com scenarios, n8n workflows, webhooks, API integrations, CRM workflows and scheduled syncs are engineered as one monitored pipeline — with retries, alerts and documentation, not fragile glue.",
    features: [
      "Make.com and n8n scenario design & rebuilds",
      "Webhook and API integrations between your tools",
      "CRM workflows and scheduled data syncs",
      "Error handling, retries and alerting",
      "Run logs and handover documentation",
      "Infrastructure you control and own",
    ],
    image: "/assets/service-automation-workflow.webp",
    iconName: "Workflow",
    isPrimary: true,
    sortOrder: 3,
  },
  "lead-generation": {
    title: "Lead Generation Systems",
    headline: "Capture. Qualify. Convert. Automatically.",
    description:
      "We build end-to-end lead systems that capture intent, qualify enquiries, route opportunities, and preserve source attribution. The workflow lives inside your digital platform instead of depending on a disconnected collection of widgets.",
    features: [
      "Accessible multi-step and progressive forms",
      "Transparent lead qualification rules",
      "CRM routing and team notifications",
      "Email, SMS, and WhatsApp follow-up",
      "Landing-page and CTA experimentation",
      "Funnel analytics and source attribution",
      "Privacy-conscious data collection",
    ],
    image: "/assets/service-lead-generation.webp",
    iconName: "Target",
    isPrimary: true,
    sortOrder: 4,
  },
  "graphic-design": {
    title: "Graphic & Brand Design",
    headline: "Visual Systems That Make You Look Established.",
    description:
      "Visual systems that make the business look credible and communicate clearly. Brand identity, social creatives, campaign assets and presentation design — produced with the same engineering discipline as the systems behind them, so every asset ships on brand and on time.",
    features: [
      "Brand identity systems (logo, type, color, usage)",
      "Social creatives and campaign asset kits",
      "Presentation and pitch design",
      "Figma, Canva and Adobe pipelines",
      "Templates your team can reuse",
      "Consistent handoff into the web build",
    ],
    image: "/assets/service-graphic-design.webp",
    iconName: "Palette",
    isPrimary: true,
    sortOrder: 5,
  },
  rebuilds: {
    title: "Conversion Engineering & Website Rebuilds",
    headline: "Fix What's Broken. Scale What Works.",
    description:
      "We audit underperforming journeys, preserve what already works, and improve the weakest technical and conversion layers incrementally. The result is a faster, clearer platform without an unnecessary all-at-once rewrite.",
    features: [
      "Conversion and technical baseline audit",
      "Above-the-fold messaging refinement",
      "Checkout and form friction reduction",
      "Mobile experience improvements",
      "Core Web Vitals remediation",
      "Measurement and experiment foundations",
      "SEO and structured-data remediation",
    ],
    image: "/assets/service-rebuilds.webp",
    iconName: "RefreshCw",
    isPrimary: true,
    sortOrder: 6,
  },
  chatbots: {
    title: "Chatbots & AI Assistants",
    headline: "Useful Answers. Clear Guardrails. Human Handoff.",
    description:
      "We build assistants grounded in approved business knowledge. They answer common questions, guide visitors to useful content, disclose their automated nature, and escalate when a human should take over.",
    features: [
      "Retrieval grounded in approved content",
      "Multi-turn conversation context",
      "Human handoff with conversation history",
      "Web and messaging-channel deployment",
      "Brand voice and response guardrails",
      "Resolution and escalation analytics",
      "Privacy, retention, and quality controls",
    ],
    image: "/assets/service-chatbots.webp",
    iconName: "MessageSquare",
    isPrimary: false,
    sortOrder: 7,
  },
  seo: {
    title: "SEO & AEO",
    headline: "Earn Visibility With Technical Clarity and Real Expertise.",
    description:
      "We improve the technical, semantic, and editorial foundations that help search engines and answer systems discover, understand, and cite your work. The focus is useful content, accurate entities, crawlability, and measurable business outcomes.",
    features: [
      "Technical SEO and indexation remediation",
      "Page-specific Schema.org structured data",
      "Core Web Vitals optimization",
      "Topic and internal-link architecture",
      "AI search and answer-engine discoverability",
      "Content quality and evidence workflows",
      "Search Console and conversion reporting",
    ],
    image: "/assets/service-seo.webp",
    iconName: "Search",
    isPrimary: true,
    sortOrder: 8,
  },
};

/**
 * Legacy seed values for services created before the 2.0 catalog existed.
 * Used only by data-sync tooling to detect untouched legacy rows (safe to
 * refresh) versus dashboard-edited rows (must be preserved).
 */
export const legacySeedTitles: Record<string, string> = {
  ecommerce: "Custom Ecommerce",
  "ai-automation": "AI Automations & Agents",
  "lead-generation": "Lead Generation Systems",
  rebuilds: "Website Rebuilds & Conversion Upgrades",
  chatbots: "Chatbots & AI Assistants",
  seo: "SEO & AEO",
};


export function mergeServiceDetail(
  slug: string,
  dbService?: {
    title: string;
    shortDescription: string | null;
    fullDescription: string | null;
  } | null
): ServiceDetail | null {
  const fallback = serviceData[slug];
  if (!fallback && !dbService) return null;

  const usefulFullDescription =
    dbService?.fullDescription &&
    dbService.fullDescription.trim().length > 40 &&
    dbService.fullDescription.trim() !== "..."
      ? dbService.fullDescription.trim()
      : null;

  return {
    slug,
    title: dbService?.title || fallback?.title || slug,
    headline:
      dbService?.shortDescription ||
      fallback?.headline ||
      "A custom system designed around your business goals.",
    description:
      usefulFullDescription ||
      fallback?.description ||
      dbService?.shortDescription ||
      "We scope, design, engineer, deploy, and improve a production system around your requirements.",
    features:
      fallback?.features || [
        "Discovery and requirements mapping",
        "Architecture and implementation",
        "Testing and production deployment",
        "Documentation and full ownership",
        "Post-launch measurement and support",
      ],
    image: fallback?.image || "/assets/hero-core-visual.webp",
  };
}
