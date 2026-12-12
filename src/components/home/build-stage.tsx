import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { BuildTabs, type BuildTab } from "./build-tabs";
import { PixelHeadline } from "./pixel-headline";
import "./build-tabs.css";

/**
 * "01 — WHAT WE BUILD": four disciplines over a tabbed panel.
 *
 * Server component: every panel, chip and link is in the HTML. The client
 * island only adds the tablist keys, the six-second progress and the deck swap,
 * so a slow phone still gets the full section, and with JavaScript off the
 * first panel is presented exactly as designed.
 *
 * The discipline copy is fixed and evidence-backed — counts and timings here
 * are the same ones quoted on the case studies. Nothing is invented.
 */
const TABS: BuildTab[] = [
  {
    n: "01",
    name: "Storefronts & Websites",
    title: "Storefronts that sell.\nWebsites that speak.",
    note: "Cash-on-delivery flows, WhatsApp ordering and a brand system that survives a print run — not a template with the colours swapped.",
    eyebrow: "COMMERCE & WEB / COD-FIRST",
    chips: ["7 category storefronts", "COD checkouts", "15K+ orders (brand-reported)"],
    href: "/work/janjua-sports-ecommerce",
    action: "View the case studies",
    cards: [
      {
        href: "/work/janjua-sports-ecommerce",
        window: "janjua.pk",
        caption: "Janjua Sports · 15K+ orders",
        stamp: "COD ✓",
        mock: "storefront",
      },
      {
        href: "/work/lovebites-restaurant-website",
        window: "lovebites.pk",
        caption: "Love Bites · 3 branches",
        stamp: "0 CARTS",
        mock: "site",
      },
    ],
  },
  {
    n: "02",
    name: "AI Agents & Automations",
    title: "Agents that read.\nWorkflows that run.",
    note: "Scheduled agents that gather and summarise, and workflows that move a form to an inbox without anyone watching the queue.",
    eyebrow: "AGENTS & AUTOMATION / SCHEDULED",
    chips: ["25+ feeds / 6h", "$0 API cost", "$7/mo infra"],
    href: "/work/gemma-rss-intelligence-agent",
    action: "View the case studies",
    cards: [
      {
        href: "/work/gemma-rss-intelligence-agent",
        window: "gemma@vps",
        caption: "Gemma RSS · 25+ feeds",
        stamp: "25+ FEEDS",
        mock: "agent",
      },
      {
        href: "/work/make-automation-agent",
        window: "make.scenario",
        caption: "Make · 3 modules",
        stamp: "90S",
        mock: "automation",
      },
    ],
  },
  {
    n: "03",
    name: "Dashboards & Chatbots",
    title: "Numbers where\nthe owner looks.",
    note: "An owner digest that arrives before the shop opens, and a front desk that answers WhatsApp in four languages — with a human handoff when it should.",
    eyebrow: "DESK & REPORTING / WHATSAPP-FIRST",
    chips: ["daily owner digest", "4 languages", "human handoff log"],
    href: "https://desk.rrrtx-systems.com",
    action: "Explore RRRTX Desk",
    cards: [
      {
        href: "https://desk.rrrtx-systems.com",
        window: "desk.digest",
        caption: "RRRTX Desk · daily digest",
        stamp: "07:00",
        mock: "dashboard",
      },
      {
        href: "/work/gemma-rss-intelligence-agent",
        window: "desk.handoff",
        caption: "Desk · handoff log",
        stamp: "LIVE",
        mock: "agent",
      },
    ],
  },
  {
    n: "04",
    name: "Full-Stack Systems",
    title: "One codebase.\nOne owner.",
    note: "Next.js, Turso and real integrations, built around your logic and handed over with the source. No rented page builder in the middle.",
    eyebrow: "PLATFORM / OWNED END-TO-END",
    chips: ["Next.js + Turso", "real integrations", "source owned"],
    href: "/systems/full-stack",
    action: "See how a build runs",
    cards: [
      {
        href: "/systems/full-stack",
        window: "rrrtx/systems",
        caption: "Custom Systems · scoped build",
        stamp: "OWNED",
        mock: "automation",
      },
      {
        href: "/work/make-automation-agent",
        window: "integration.map",
        caption: "Integrations · form to inbox",
        stamp: "3 MOD",
        mock: "dashboard",
      },
    ],
  },
];

export function BuildStage() {
  return (
    <section aria-label="What we build" className="capabilities-section">
      <Container>
        <div className="build-intro">
          <Kicker>01 — WHAT WE BUILD</Kicker>
          {/* The headline is drawn as pixels that swell and turn green under
              the cursor; the real text stays in the DOM for search and readers. */}
          <PixelHeadline lines={["Built, not just", "promised."]} label="Built, not just promised." />
          <p className="build-lede">
            Four disciplines. Real systems built to do the work.
          </p>
        </div>

        <BuildTabs tabs={TABS} />
      </Container>
    </section>
  );
}
