/**
 * Statically authored case studies.
 *
 * Why this file exists
 * --------------------
 * The `projects` table in Turso is the system of record for portfolio case
 * studies, but a fresh database ships empty — which used to mean the /work
 * listing fell back to hardcoded demo cards until an admin typed every case
 * study into the dashboard. Static authorship (the same pattern as
 * `service-data.ts`) gives every deployment a complete, real portfolio on
 * first boot while keeping the database authoritative:
 *
 *   • No database row for a slug → the static case study below is rendered.
 *   • A database row for a slug   → the database content wins entirely.
 *   • A draft database row        → the case study is suppressed (real 404),
 *                                   so unpublishing from the dashboard works.
 *   • Database unavailable        → static case studies still render.
 *
 * `WORK_PROJECTS.sql` (delivered alongside the repo) inserts these exact
 * values into `projects` so the database can take ownership of the content
 * without any visible change. The SQL is generated from this file — keep
 * them in sync by regenerating, not by hand-editing the SQL.
 */

import type { DbProject } from "./queries";

export type ProjectLink = {
  href: string;
  label: string;
};

export type ProjectMeta = {
  /** Short card copy for the /work grid (full copy lives on the case study page). */
  excerpt: string;
  /** Capability tags rendered on work cards. */
  tags: string[];
  /** External evidence link rendered on the case study page. */
  liveUrl?: ProjectLink;
};

type StaticProject = Omit<DbProject, "id" | "createdAt"> & { meta: ProjectMeta };

/**
 * Publication date for the statically authored case studies. Fixed (not
 * build-time) so the rendered Article JSON-LD is deterministic, and shared
 * with WORK_PROJECTS.sql so database-owned rows report the same date.
 */
export const PROJECT_CATALOG_PUBLISHED_AT = new Date("2026-10-05T00:00:00Z");

const staticProjects: StaticProject[] = [
  {
    slug: "janjua-sports-ecommerce",
    clientName: "Janjua Sports — Sialkot",
    industry: "Ecommerce / DTC",
    title: "Janjua Sports — Full-Stack Ecommerce Platform",
    challenge:
      "Janjua Sports is a sports-goods retailer from Sialkot — the city that manufactures cricket gear for the world — selling genuine, pro-grade equipment across Pakistan. The business ran on marketplace listings and one-to-one WhatsApp conversations, which capped discovery at whatever platform traffic allowed and left the brand with no storefront of its own.\n\nSelling sports gear in Pakistan has hard requirements that generic storefront templates do not solve: cash-on-delivery as the default payment method, seven distinct product categories with different browsing behaviour, constant pre-sale questions best answered inside WhatsApp, and a separate wholesale lane for clubs, academies and resellers buying in volume.",
    solution:
      "We designed and built a full-stack storefront from scratch on Next.js rather than renting a one-size-fits-all theme.\n\nThe store ships with seven category storefronts — Cricket, Football, Badminton, Gym, Shoes, Teamwear and Accessories — each with its own best-sellers and merchandising. Product pages carry customer ratings, regular and sale pricing, and a per-product “Ask on WhatsApp” deep link that opens a conversation pre-filled with the exact product, so the sales conversation starts where the customer already is.\n\nCheckout is built around how Pakistan actually pays: cash-on-delivery, a 7-day return policy and free delivery above Rs 5,000 — surfaced as a trust band throughout the funnel. A dedicated bulk-orders lane routes wholesale enquiries with volume requirements instead of forcing resellers through a retail cart.\n\nEvery component, page and integration is owned outright. No theme rental, no plugin licences, no platform lock-in — the brand's digital storefront is an asset, not a subscription.",
    results:
      "The storefront is live in production and carries the brand's full catalogue: seven categories, best-sellers rated 4.6–4.9 by customers, and a checkout built for COD-first commerce.\n\nJanjua Sports reports 15,000+ orders delivered on the strength of direct-from-Sialkot authenticity — “Pro-Grade Gear. Built Different.” The wholesale lane and WhatsApp ordering give the team a second growth channel that marketplace listings never offered.\n\nAnd because the codebase is owned end-to-end, new categories, campaigns and pricing experiments ship as routine deployments — not feature requests to a platform vendor.",
    metrics:
      "7 category storefronts · COD-first checkout · WhatsApp ordering built-in · 15K+ orders delivered (brand-reported)",
    imageUrl: "/assets/work-janjua-sports.webp",
    featured: true,
    sortOrder: 1,
    status: "published",
    meta: {
      excerpt:
        "A full-stack Next.js storefront for a Sialkot sports brand — seven category stores, COD-first checkout, per-product WhatsApp ordering and a wholesale lane, built and owned end-to-end.",
      tags: ["Next.js", "Custom Cart", "COD Checkout", "WhatsApp Ordering", "Wholesale Lane"],
      liveUrl: { href: "https://janjua-sports.vercel.app/", label: "Visit the storefront" },
    },
  },
  {
    slug: "lovebites-restaurant-website",
    clientName: "Love Bites Pizza Co. — Chiniot · Sargodha · Faisalabad",
    industry: "Restaurant / Hospitality",
    title: "Love Bites — A Brand-First Restaurant Website",
    challenge:
      "Love Bites is a pizza company with three branches — Chiniot (est. 2018), Sargodha and Faisalabad — and a personality most restaurant chains would pay for: “Food Never Breaks Your Heart”, a poster-wall brand identity, and 1,700+ public reviews across Google and foodpanda.\n\nTheir problem was that every restaurant website template looks the same and funnels straight into a third-party ordering widget. Love Bites deliberately runs the opposite model — no online carts, ever — so the website's job was never to chase checkouts. It had to make people want to come in: communicate the brand, the menu and the three locations, and route every action to a phone call, a WhatsApp message or Google Maps.",
    solution:
      "We built an editorial, brand-first website that reads like a magazine issue about pizza instead of a template with a menu plugin bolted on.\n\nThe story is told in acts: a hero run of signature dishes — Royal Crust, Fire Glaze Chicken, Loaded Fries, Squared Seasons — the brand's poster wall reproduced as ten original prints, and a story page that carries the “IRL. No carts.” philosophy in the brand's own voice.\n\nThe menu is treated as content, not a PDF: twelve sections, fifty-six items, with pricing maintained per city so each branch shows its own numbers. Reviews are quoted verbatim — names, cities and all — because 1,700+ public reviews speak louder than any marketing copy.\n\nEvery branch page carries hours (12pm–1am), a Google Maps link, phone and WhatsApp. There is not a single checkout button on the site — deliberately.",
    results:
      "A production website that unifies three branches under one brand system: one narrative, one poster wall, one menu with per-city pricing, and clear routing to each physical location.\n\nThe site gives Love Bites a digital home that matches the personality of the brand — and gives each branch a page that answers “what's near me, what does it cost here, and how do I reach them” in a single screen.\n\nZero carts, zero third-party widgets, zero commission — every order still arrives the way the brand prefers: by phone, by WhatsApp, or by walking through the door.",
    metrics:
      "3 branches, one brand system · 56-item menu priced per city · 1,700+ public reviews quoted · 0 checkout buttons — by design",
    imageUrl: "/assets/work-lovebites.webp",
    featured: true,
    sortOrder: 2,
    status: "published",
    meta: {
      excerpt:
        "An editorial, brand-first website for a three-city pizza company — poster-wall identity, a 56-item menu priced per city, verbatim reviews and branch pages. Zero carts, by design.",
      tags: ["Next.js", "Brand Experience", "Menu as Content", "Multi-Branch", "Local Discovery"],
      liveUrl: { href: "https://lovebites-nine.vercel.app/", label: "Visit the website" },
    },
  },
  {
    slug: "gemma-rss-intelligence-agent",
    clientName: "RRRTX Systems — Open Source",
    industry: "AI / Automation",
    title: "Gemma 4 RSS Intelligence Agent",
    challenge:
      "Staying current in software means watching two dozen or more sources — engineering blogs, release notes, industry news — and most of what they publish is noise: reposts, listicles, tutorial filler. Reading it all costs hours a week; skimming it means missing real signal.\n\nThe obvious fix — piping every headline through a cloud LLM API — has two problems: at 25+ feeds checked continuously, classification runs $15–20 per month in API spend, and every headline leaves your infrastructure on someone else's.",
    solution:
      "We built a self-hosted intelligence agent instead: a Python service that polls 25+ developer RSS feeds every six hours, feeds each batch to Gemma 4 E4B running locally through Ollama, and asks the model to do what a good research assistant does — separate the signal from the noise and summarize what actually matters.\n\nGemma 4's 128K context window lets entire batches be classified in a handful of calls rather than one call per headline, which keeps a full batch down to seconds on modest hardware. Clean, summarized digests land in Slack; everything else is discarded.\n\nThe whole system runs on a $7/month VPS with 3GB of RAM. Feeds, keywords and Slack routing are configured in a single config.yaml, deployment is a one-line install script, and the project is open-sourced under Apache-2.0.",
    results:
      "Monthly AI cost: $0 — the model runs on hardware we already pay for. Total infrastructure spend is $7/month, versus $15–20/month for the equivalent OpenAI-powered pipeline, with no per-request billing and no data leaving the VPS.\n\nThe agent classifies a full batch in roughly 4–8 seconds, posts clean Slack digests on a six-hour cadence, and has replaced manual feed reading entirely.\n\nThe code is public — monitor.py, config.yaml and install.sh — Apache-2.0 licensed and reusable by anyone with a small VPS and the same noise problem.",
    metrics: "25+ feeds every 6 hours · $0 monthly AI cost · $7/month total infra · 128K-context local model",
    imageUrl: "/assets/work-gemma-agent.webp",
    featured: true,
    sortOrder: 3,
    status: "published",
    meta: {
      excerpt:
        "A self-hosted Python agent that reads 25+ developer feeds every six hours, uses Gemma 4 E4B (128K context, via Ollama) to separate signal from noise, and posts clean Slack digests — $0 in API costs.",
      tags: ["Python", "Gemma 4", "Ollama", "Slack Digests", "Open Source"],
      liveUrl: {
        href: "https://github.com/ahmadrrrtx/Gemma-4-RSS-Intelligence-Monitor",
        label: "View the repository",
      },
    },
  },
  {
    slug: "make-automation-agent",
    clientName: "RRRTX Labs + Client Engagements",
    industry: "Automation / No-Code",
    title: "Make.com Automation Agent & Scenario Blueprints",
    challenge:
      "Small operators and freelancers lose hours every week to operational glue: capturing leads, qualifying them, updating the CRM, chasing follow-ups. The work is repetitive, invisible and easy to forget — and it is exactly the kind of work automation should own.\n\nBut in practice, Make.com systems are usually built once, in a hurry, and never maintained: chained scenarios with no error handling, no retries, no alerts and no documentation. When one module changes its API, the whole chain fails silently. And per-operation pricing means the better the business does, the more the automation costs.",
    solution:
      "We design and engineer Make.com automation systems end-to-end, treating scenarios as production software rather than drag-and-drop sketches.\n\nThe flagship demo is a Make.com automation agent for freelancers — a scenario system that captures new leads, qualifies them, routes notifications, and runs follow-up sequences on schedule. It is demoed publicly on LinkedIn, and the complete scenario blueprint is documented for handover so a client's operations team can read, run and extend it — not just watch it work.\n\nEvery system ships with the same engineering standard: webhook and API integrations built against the tools the client already uses, CRM sync with deduplicated records, structured error handling with retries and alerts so failures are loud instead of silent, and run documentation for handover.\n\nAnd when a client outgrows per-operation pricing, there is a migration path: scenarios are re-implemented as self-hosted Python pipelines — lead scoring, CRM sync, follow-up sequences — on infrastructure the client controls, with per-operation cost replaced by a fixed monthly server.",
    results:
      "A working, publicly demoed automation agent with a reusable, documented scenario blueprint — plus monitored Make.com systems running real client operations with retries, alerting and clean handover docs.\n\nClients get automation that behaves like software: observable when it fails, recoverable without a developer, and owned by the client rather than rented from a platform.\n\nFor teams that outgrow the platform, the migration path to self-hosted pipelines turns a growing variable cost into a small fixed one — the same shift from rental to ownership we apply across every system we build.",
    metrics:
      "Public working demo on LinkedIn · Documented scenario blueprint · Monitored retries & alerts · Migration path to owned infra",
    imageUrl: "/assets/work-make-agent.webp",
    featured: false,
    sortOrder: 4,
    status: "published",
    meta: {
      excerpt:
        "Make.com systems engineered like production software: a publicly demoed freelancer-tools automation agent, reusable scenario blueprints, CRM sync, monitored retries — and a migration path off per-operation pricing.",
      tags: ["Make.com", "Webhooks", "CRM Sync", "Scenario Blueprints", "Python Fallback"],
      liveUrl: {
        href: "https://www.linkedin.com/feed/update/urn:li:activity:7441495653597224960/",
        label: "Watch the demo on LinkedIn",
      },
    },
  },
];

/** Static case studies keyed by slug. */
export const projectCatalog: Record<string, StaticProject> = Object.fromEntries(
  staticProjects.map((project) => [project.slug, project])
);

/** Presentation-only metadata (tags, card copy, evidence links) for a project slug. */
export function getProjectMeta(slug: string): ProjectMeta | undefined {
  return projectCatalog[slug]?.meta;
}

/** Static case studies shaped as database rows so callers need no special casing. */
export function catalogProjectRows(): DbProject[] {
  return staticProjects.map((project, index) => ({
    ...project,
    id: -1000 - index,
    createdAt: PROJECT_CATALOG_PUBLISHED_AT,
  }));
}

/**
 * The static rows that have no database counterpart, for supplementing a live
 * `projects` table (mirrors `supplementalServiceRows` for services).
 */
export function supplementalProjectRows(existingSlugs: Set<string>): DbProject[] {
  return catalogProjectRows().filter((project) => !existingSlugs.has(project.slug));
}
