import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { BuildTabs, type BuildTab } from "./build-tabs";
import { ReactiveHeadline } from "./reactive-headline";
import { SectionLight } from "./section-light";
import "./build-tabs.css";

/**
 * "01 — WHAT WE BUILD": the Engineering Index — a vertical four-discipline
 * selector beside a large project showcase, sitting inside the emerald
 * light that flows down from the hero.
 *
 * Server component: every discipline name, note, chip and link is in the
 * HTML. The client islands add the tablist keys, the showcase transitions
 * and the light, so a slow phone still gets the full section, and with
 * JavaScript off the first discipline is presented exactly as designed.
 *
 * The discipline copy is fixed and evidence-backed — counts and timings here
 * are the same ones quoted on the case studies. Nothing is invented, and
 * every project preview below is a genuine screenshot of deployed work:
 * live captures of the two deployed sites, the real RRRTX assistant running
 * on this page, and the case-study shots generated from real product
 * screenshots. No mockups, no invented dashboards.
 */
const TABS: BuildTab[] = [
  {
    n: "01",
    name: "Storefronts & Websites",
    line: "Modern websites and online stores.",
    title: "Storefronts that sell.\nWebsites that speak.",
    note: "Cash-on-delivery flows, WhatsApp ordering and a brand system that survives a print run — not a template with the colours swapped.",
    eyebrow: "COMMERCE & WEB / COD-FIRST",
    chips: ["7 category storefronts", "COD checkouts", "15K+ orders (brand-reported)"],
    href: "/work/janjua-sports-ecommerce",
    action: "View the case studies",
    project: {
      name: "Janjua Sports",
      blurb:
        "A full-stack eCommerce platform for a Sialkot sports brand — built from scratch and owned end-to-end.",
      facts: ["7 category storefronts", "COD-first checkout", "WhatsApp ordering built-in"],
      url: "https://janjua-sports.vercel.app/",
      urlLabel: "janjua-sports.vercel.app",
      caseHref: "/work/janjua-sports-ecommerce",
      caseLabel: "Read the case study",
      desktop: {
        src: "/assets/showcase/janjua-desktop.jpg",
        width: 1440,
        height: 900,
        alt: "The Janjua Sports storefront live in a browser — pro-grade cricket gear, cash on delivery and WhatsApp ordering.",
      },
      mobile: {
        src: "/assets/showcase/janjua-mobile.jpg",
        width: 780,
        height: 1688,
        alt: "The same Janjua Sports store on a phone — the live mobile layout.",
      },
    },
    also: {
      name: "Love Bites",
      caption: "Love Bites · 3 branches, one brand system",
      href: "/work/lovebites-restaurant-website",
      thumb: {
        src: "/assets/work-lovebites.webp",
        width: 1672,
        height: 941,
        alt: "The Love Bites restaurant website — a poster-wall brand with zero checkout buttons.",
      },
    },
  },
  {
    n: "02",
    name: "AI Agents & Automations",
    line: "Automate workflows with AI agents.",
    title: "Agents that read.\nWorkflows that run.",
    note: "Scheduled agents that gather and summarise, and workflows that move a form to an inbox without anyone watching the queue.",
    eyebrow: "AGENTS & AUTOMATION / SCHEDULED",
    chips: ["25+ feeds / 6h", "$0 API cost", "$7/mo infra"],
    href: "/work/gemma-rss-intelligence-agent",
    action: "View the case studies",
    project: {
      name: "Gemma 4 RSS Intelligence Agent",
      blurb:
        "A self-hosted agent that reads 25+ developer feeds every six hours and posts clean Slack digests — $0 in API costs.",
      facts: ["25+ feeds every 6 hours", "$0 monthly AI cost", "$7/month total infra"],
      url: "https://github.com/ahmadrrrtx/Gemma-4-RSS-Intelligence-Monitor",
      urlLabel: "github.com/ahmadrrrtx",
      caseHref: "/work/gemma-rss-intelligence-agent",
      caseLabel: "Read the case study",
      desktop: {
        src: "/assets/work-gemma-agent.webp",
        width: 1672,
        height: 941,
        alt: "The Gemma RSS agent at work — scheduled polling and the digest it writes.",
      },
      mobile: {
        src: "/assets/work-gemma-repo.webp",
        width: 360,
        height: 480,
        alt: "The open-source repository — monitor.py, config.yaml and the install script.",
      },
    },
    also: {
      name: "Make.com Automation Agent",
      caption: "Make.com agent · Sheets → HTTP → Gmail",
      href: "/work/make-automation-agent",
      thumb: {
        src: "/assets/work-make-agent.webp",
        width: 1672,
        height: 941,
        alt: "The Make.com automation scenario — three modules, documented and published.",
      },
    },
  },
  {
    n: "03",
    name: "Dashboards & Chatbots",
    line: "Turn data into action.",
    title: "Numbers where\nthe owner looks.",
    note: "An owner digest that arrives before the shop opens, and a front desk that answers WhatsApp in four languages — with a human handoff when it should.",
    eyebrow: "DESK & REPORTING / WHATSAPP-FIRST",
    chips: ["daily owner digest", "4 languages", "human handoff log"],
    href: "https://desk.rrrtx-systems.com",
    action: "Explore RRRTX Desk",
    project: {
      name: "RRRTX Assistant",
      blurb:
        "The front desk running live on this very page — it answers only from our own pages: systems, pricing, work, insights and process.",
      facts: ["Answers from site content", "No personal data", "Running on this page"],
      url: "/",
      urlLabel: "rrrtx-systems.com — this site",
      tryIt: true,
      caseHref: "https://desk.rrrtx-systems.com",
      caseLabel: "Explore RRRTX Desk",
      desktop: {
        src: "/assets/showcase/askrtx-desktop.jpg",
        width: 1120,
        height: 1400,
        alt: "The RRRTX assistant open on the desktop site — greeting, suggested questions and the answer field.",
      },
      mobile: {
        src: "/assets/showcase/askrtx-mobile.jpg",
        width: 780,
        height: 1688,
        alt: "The same assistant on a phone — the live mobile layout.",
      },
    },
  },
  {
    n: "04",
    name: "Full-Stack Systems",
    line: "End-to-end solutions at scale.",
    title: "One codebase.\nOne owner.",
    note: "Next.js, Turso and real integrations, built around your logic and handed over with the source. No rented page builder in the middle.",
    eyebrow: "PLATFORM / OWNED END-TO-END",
    chips: ["Next.js + Turso", "real integrations", "source owned"],
    href: "/systems/full-stack",
    action: "See how a build runs",
    project: {
      name: "Janjua Sports, end-to-end",
      blurb:
        "The same storefront, seen as a system: every component, page and integration built from scratch and handed over with the source.",
      facts: ["Next.js storefront, no theme rental", "Source owned end-to-end", "Deploys as routine, not requests"],
      url: "https://janjua-sports.vercel.app/",
      urlLabel: "janjua-sports.vercel.app",
      caseHref: "/work/janjua-sports-ecommerce",
      caseLabel: "Read the case study",
      desktop: {
        src: "/assets/showcase/janjua-catalog-desktop.jpg",
        width: 1440,
        height: 900,
        alt: "The Janjua Sports catalogue — category storefronts and product grid, live and owned end-to-end.",
      },
      mobile: {
        src: "/assets/work-janjua-catalog.webp",
        width: 360,
        height: 480,
        alt: "The catalogue on a phone — the genuine product grid from the case study.",
      },
    },
    also: {
      name: "Integrations",
      caption: "Integrations · form to inbox, documented",
      href: "/work/make-automation-agent",
      thumb: {
        src: "/assets/work-make-deliver.webp",
        width: 330,
        height: 440,
        alt: "The Gmail delivery step of the published Make.com blueprint.",
      },
    },
  },
];

export function BuildStage() {
  return (
    <section aria-label="What we build" className="capabilities-section">
      {/* the light descending from the hero crosses the card's edge here */}
      <div className="seam-threads" aria-hidden="true">
        <svg viewBox="0 0 1200 260" preserveAspectRatio="none" focusable="false">
          <path className="seam-thread seam-thread-1" d="M600 0 C 600 70, 560 96, 420 150 C 330 184, 300 220, 288 260" />
          <path className="seam-thread seam-thread-2" d="M600 0 C 600 80, 640 104, 780 158 C 872 194, 902 226, 914 260" />
          <path className="seam-thread seam-thread-3" d="M600 0 C 600 90, 596 130, 600 260" />
        </svg>
      </div>
      <SectionLight />
      <Container>
        <div className="ei-layout">
          <div className="ei-intro">
            <Kicker>01 — WHAT WE BUILD</Kicker>
            {/* The heading is solid, real type; the dot field around it is
                decorative and answers the cursor and the scroll. */}
            <ReactiveHeadline
              lines={["Built, not just", "promised."]}
              label="Built, not just promised."
            />
            <p className="build-lede">
              Four disciplines. Real systems built to do the work.
            </p>
          </div>

          <BuildTabs tabs={TABS} />
        </div>
      </Container>
    </section>
  );
}
