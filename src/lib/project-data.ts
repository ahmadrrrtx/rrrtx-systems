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
  /** External evidence links rendered on the case study page. */
  links?: ProjectLink[];
  /**
   * Two portrait detail crops that stack behind the card hero on `/work`
   * (358×478 webp, generated from the real product screenshots — never a
   * second project's image). Order: back print first, mid print second.
   */
  detailShots?: [string, string];
  /** The one live evidence link surfaced in the `/work` index row. */
  primaryLink?: ProjectLink;
};;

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
      links: [{ href: "https://janjua-sports.vercel.app/", label: "Visit the storefront" }],
      detailShots: ["/assets/work-janjua-categories.webp", "/assets/work-janjua-catalog.webp"],
      primaryLink: { href: "https://janjua-sports.vercel.app/", label: "Live site" },
    },
  },
  {
    slug: "lovebites-restaurant-website",
    clientName: "Concept Demo — Restaurant / Hospitality",
    industry: "Restaurant / Hospitality",
    title: "Love Bites — A Brand-First Restaurant Website",
    challenge:
      "Restaurant websites are where brand goes to die: a bought theme, a menu PDF, and a third-party ordering widget taking a cut of every order. They all look the same, say nothing, and hand the customer relationship to someone else's platform.\n\nWe wanted to prove a restaurant site could carry a real personality instead. Love Bites is a concept demo we designed and built end-to-end — a complete, live website for a three-branch pizza brand with a story, a look and an opinion, showing what a restaurant's digital home should feel like when it is owned outright rather than rented.",
    solution:
      "The demo brand got a full identity before a single component was written: a tagline (“Food Never Breaks Your Heart”), a poster-wall visual language of ten original prints, and a deliberately contrarian stance — “IRL. No carts.” — because the website's job is to make people want to come in, not to chase checkouts.\n\nThe site reads like a magazine issue about pizza. A hero run of signature dishes — Royal Crust, Fire Glaze Chicken, Loaded Fries, Squared Seasons — leads into the story, the poster wall, and reviews quoted verbatim with names and cities, because real voices outsell marketing copy.\n\nThe menu is treated as content, not a PDF: twelve sections, fifty-six items, with pricing maintained per city so each branch — Chiniot, Sargodha and Faisalabad — shows its own numbers. Every branch page carries hours (12pm–1am), a Google Maps link, phone and WhatsApp.\n\nThere is not a single checkout button on the site. Deliberately. Every action routes to a call, a message, or walking through the door.",
    results:
      "The demo is live and deployable — a real Next.js website, not a mockup — and it makes the case on its own: a restaurant site can carry a brand's personality, answer “what's near me, what does it cost here, and how do I reach them” in a single screen, and do it with zero third-party widgets and zero platform commission.\n\nFor a real restaurant, this is the blueprint. The same architecture drops onto a real brand's actual menu and branches as-is — and if the business model does want online ordering, the checkout can be added as a first-party, commission-free flow like the one we built for Janjua Sports.",
    metrics:
      "3 branch pages, one brand system · 56-item menu priced per city · 10 poster prints · 0 checkout buttons — by design",
    imageUrl: "/assets/work-lovebites.webp",
    featured: true,
    sortOrder: 2,
    status: "published",
    meta: {
      excerpt:
        "A live concept demo proving restaurant sites can carry a real personality — poster-wall identity, a 56-item menu priced per city, verbatim reviews and branch pages. Zero carts, by design.",
      tags: ["Next.js", "Brand Experience", "Menu as Content", "Multi-Branch", "Local Discovery"],
      links: [{ href: "https://lovebites-nine.vercel.app/", label: "View the demo" }],
      detailShots: ["/assets/work-lovebites-chiniot.webp", "/assets/work-lovebites-sargodha.webp"],
      primaryLink: { href: "https://lovebites-nine.vercel.app/", label: "Live demo" },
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
      detailShots: ["/assets/work-gemma-repo.webp", "/assets/work-gemma-commits.webp"],
      primaryLink: {
        href: "https://github.com/ahmadrrrtx/Gemma-4-RSS-Intelligence-Monitor",
        label: "Repo",
      },
      links: [
        {
          href: "https://github.com/ahmadrrrtx/Gemma-4-RSS-Intelligence-Monitor",
          label: "View the repository",
        },
      ],
    },
  },
  {
    slug: "make-automation-agent",
    clientName: "RRRTX Labs — Public Demo & Blueprint",
    industry: "Automation / No-Code",
    title: "Make.com Automation Agent — Forms → API → Gmail",
    challenge:
      "Every business captures enquiries through forms — and most of those submissions die in a spreadsheet nobody opens until Friday. The gap between “form submitted” and “someone actually acts on it” is where leads go cold.\n\nThe obvious fix is a Make.com scenario, but in practice these are built once, in a hurry, and never maintained: no documentation, no error handling, no blueprint for the next person. When the scenario breaks, nobody knows how it was wired.",
    solution:
      "We built and publicly demoed a compact automation agent that closes the loop. The scenario — exported as a reusable, documented blueprint — is three modules wired end-to-end:\n\nA Google Sheets trigger watches form responses as they land in the sheet, polling on a schedule so no submission waits for a human. Each new row is passed to an HTTP module that calls an external API to process the response — the pluggable brain of the agent, swappable per integration. The outcome is delivered by Gmail straight to the inbox where action actually happens.\n\nThe demo is public — introduced on LinkedIn as “I am a Make.com agent” — and the complete scenario blueprint is published in an open Drive folder, so anyone can import it into their own Make account, read exactly how it is wired, and extend it. That is the standard we hold ourselves to: automation shipped like production software, with documentation as part of the deliverable, not an afterthought.\n\nAnd when a client's volume outgrows Make's per-operation pricing, there is a migration path: the same pipeline re-implemented as a self-hosted Python automation — fixed monthly server cost instead of a metered bill, on infrastructure the client owns.",
    results:
      "A working, publicly demoed Make.com agent with a published, importable blueprint — the loop from form submission to API processing to email notification runs with no one checking a spreadsheet, and the wiring is documented for the next person to run and extend.\n\nThe blueprint is the deliverable we hand to every automation client: import it, read it, own it. No black boxes.\n\nFor teams that outgrow per-operation pricing, the migration path to self-hosted Python turns a growing variable cost into a small fixed one — the same shift from rental to ownership we apply across every system we build.",
    metrics:
      "3-module scenario: Sheets → HTTP → Gmail · Scheduled polling trigger · Public LinkedIn demo · Blueprint published for reuse",
    imageUrl: "/assets/work-make-agent.webp",
    featured: false,
    sortOrder: 4,
    status: "published",
    meta: {
      excerpt:
        "A compact Make.com automation agent — Google Form responses watched in Sheets, processed through an HTTP API call, delivered by Gmail. Publicly demoed on LinkedIn; the scenario blueprint is published for reuse.",
      tags: ["Make.com", "Google Sheets", "HTTP API", "Gmail", "Blueprints"],
      detailShots: ["/assets/work-make-scenario.webp", "/assets/work-make-deliver.webp"],
      primaryLink: {
        href: "https://drive.google.com/drive/folders/13xzS_Tvys9mkjags0zsacJMAmpgrub_C?usp=sharing",
        label: "Blueprint",
      },
      links: [
        {
          href: "https://www.instagram.com/out_of_mind_323/",
          label: "Client on Instagram",
        },
        {
          href: "https://drive.google.com/drive/folders/13xzS_Tvys9mkjags0zsacJMAmpgrub_C?usp=sharing",
          label: "View the scenario blueprint",
        },
      ],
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
