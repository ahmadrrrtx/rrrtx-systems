import Link from "next/link";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { CapabilitiesExperience } from "./capabilities-experience";
import { Chevron } from "./chevron";
import "./capabilities.css";

/** The evidence is server-rendered: the interactive shell never ships the
 * mock illustrations or their copy in the initial JavaScript bundle. */
const CAPABILITIES = [
  {
    name: "Storefronts",
    project: "Janjua Sports · Commerce",
    windowLabel: "janjua.pk",
    chips: ["7 category storefronts", "COD-first checkout", "15K+ orders (brand-reported)"],
    href: "/work/janjua-sports-ecommerce",
  },
  {
    name: "Websites",
    project: "Love Bites · Concept demo",
    windowLabel: "lovebites.pk",
    chips: ["3 branch pages", "56-item menu per city", "0 checkout buttons"],
    href: "/work/lovebites-restaurant-website",
  },
  {
    name: "AI agents",
    project: "Gemma RSS · Intelligence",
    windowLabel: "gemma@vps",
    chips: ["25+ feeds / 6h", "$0 API cost", "$7/mo infra"],
    href: "/work/gemma-rss-intelligence-agent",
  },
  {
    name: "Automations",
    project: "Make · Workflow",
    windowLabel: "make.scenario",
    chips: ["3-module scenario", "scheduled polling", "blueprint published"],
    href: "/work/make-automation-agent",
  },
  {
    name: "Dashboards",
    project: "RRRTX Desk · Owner digest",
    windowLabel: "desk.digest",
    chips: ["daily owner digest", "revenue captured", "human handoff log"],
    href: "https://desk.rrrtx-systems.com",
  },
] as const;

const pad = (n: number) => String(n).padStart(2, "0");

/** Pure HTML/SVG previews — no image requests and no pretending the mocks are live UIs. */
function CapabilityMock({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className="cap-mock cap-mock-shop" role="img" aria-label="Janjua storefront preview: Cricket Bat, Eng, Rs 8,500; cash on delivery; order on WhatsApp.">
        <div className="cap-mock-top"><b>JANJUA <span>/ SPORTS</span></b><span>STORE / 01</span></div>
        <div className="cap-shop-product">
          <div className="cap-bat-tile" aria-hidden="true">
            <svg viewBox="0 0 72 112" fill="none" focusable="false">
              <path d="M40 5 31 38l-7 11-7 43c-.7 4 1.7 7 5.8 8l9.1 2c4 .8 7-1.3 7.8-5l8-43-2-12 6.4-34-12-3Z" fill="#FAF9F7" stroke="#101210" strokeWidth="2" />
              <path d="m40 7 11 3-4 18-11-2 4-19ZM28 59l15 3-3 15-15-3 3-15Z" fill="#0B7A55" />
              <path d="m31 48 13 3" stroke="#101210" strokeWidth="2" />
            </svg>
          </div>
          <div className="cap-product-copy">
            <span className="cap-mock-eyebrow">FEATURED PRODUCT</span>
            <strong>Cricket Bat · Eng</strong>
            <span className="cap-product-price">— Rs 8,500</span>
          </div>
        </div>
        <div className="cap-shop-bottom"><span className="cap-mock-badge">COD AVAILABLE</span><span className="cap-mock-action">Order on WhatsApp <span aria-hidden="true">→</span></span></div>
      </div>
    );
  }

  if (index === 1) {
    return (
      <div className="cap-mock cap-mock-menu" role="img" aria-label="Love Bites website preview: branch menus for Chiniot, Sargodha and Faisalabad. In real life; no carts.">
        <div className="cap-mock-top"><b>LOVE BITES <span>/ MENU</span></b><span>LOCAL / 03</span></div>
        <div className="cap-menu-tabs"><span className="is-current">Chiniot</span><span>Sargodha</span><span>Faisalabad</span></div>
        <div className="cap-menu-row"><span>01</span><b>ROYAL CRUST</b><i /><span>—</span></div>
        <div className="cap-menu-row"><span>02</span><b>LOADED FRIES</b><i /><span>—</span></div>
        <p className="cap-menu-note">IRL. No carts.</p>
      </div>
    );
  }

  if (index === 2) {
    return (
      <div className="cap-mock cap-mock-terminal" role="img" aria-label="Agent terminal preview: feeds 25, signal 12, noise 329, delivered to Slack dev-news, API cost zero dollars.">
        <div className="cap-mock-top"><b>GEMMA RSS <span>/ AGENT</span></b><span>● RUN COMPLETE</span></div>
        <div className="cap-terminal-lines">
          <span><i>›</i> feeds: 25</span>
          <span><i>›</i> signal: 12 <em>·</em> noise: 329</span>
          <span className="cap-terminal-accent">→ slack #dev-news ✓</span>
          <span><i>›</i> api cost: $0.00</span>
        </div>
        <div className="cap-terminal-cursor" aria-hidden="true">_</div>
      </div>
    );
  }

  if (index === 3) {
    return (
      <div className="cap-mock cap-mock-blueprint" role="img" aria-label="Automation blueprint preview: scheduled trigger connecting Sheets to HTTP to Gmail.">
        <div className="cap-mock-top"><b>MAKE <span>/ BLUEPRINT</span></b><span>SCENARIO / 01</span></div>
        <span className="cap-mock-badge cap-blueprint-trigger">● &nbsp;SCHEDULED TRIGGER</span>
        <div className="cap-nodes">
          <span><i>01</i><b>Sheets</b></span><span className="cap-node-connector" aria-hidden="true">→</span>
          <span><i>02</i><b>HTTP</b></span><span className="cap-node-connector" aria-hidden="true">→</span>
          <span><i>03</i><b>Gmail</b></span>
        </div>
        <p className="cap-blueprint-note">ONE FLOW. THREE MODULES.</p>
      </div>
    );
  }

  return (
    <div className="cap-mock cap-mock-digest" role="img" aria-label="Illustrative owner digest: today, 11 inquiries, 4 booked, approximately AED 1,400 captured.">
      <div className="cap-mock-top"><b>DESK <span>/ OWNER DIGEST</span></b><span>ILLUSTRATIVE</span></div>
      <div className="cap-digest-heading"><span>TODAY</span><span>● &nbsp;DAILY SUMMARY</span></div>
      <div className="cap-digest-values"><strong>11 <small>inquiries</small></strong><strong>4 <small>booked</small></strong></div>
      <div className="cap-digest-bars" aria-hidden="true"><span /><span /></div>
      <p className="cap-digest-total">≈ AED 1,400 <span>captured</span></p>
    </div>
  );
}

export function CapabilitiesStage() {
  return (
    <CapabilitiesExperience>
      <Container className="capabilities-layout">
        <div className="capabilities-intro">
          <Kicker>01 — WHAT WE BUILD</Kicker>
          <h2 className="capabilities-heading">We build<span>.</span></h2>
          <p className="capabilities-description">Five capabilities. Real systems built to do the work.</p>

          <nav className="capabilities-nav" aria-label="Choose a capability">
            <ol>
              {CAPABILITIES.map((item, index) => (
                <li key={item.name}>
                  <button type="button" data-cap-go={index} aria-current={index === 0 ? "step" : undefined} className={index === 0 ? "is-active" : undefined}>
                    <span className="cap-option-number" aria-hidden="true">{pad(index + 1)}</span>
                    <span className="cap-option-label">{item.name}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          <div className="capabilities-controls">
            <div className="cap-counter-group">
              <span className="cap-controls-label">EXPLORE THE WORK</span>
              <span className="cap-counter" data-cap-counter aria-hidden="true">01 / 05</span>
              <span className="sr-only" data-cap-live aria-live="polite" aria-atomic="true">Storefronts, 01 of 05</span>
            </div>
            <div className="cap-arrows">
              <button type="button" data-cap-prev aria-label="Previous capability" disabled><Chevron /></button>
              <button type="button" data-cap-next aria-label="Next capability"><Chevron direction="right" /></button>
            </div>
          </div>
        </div>

        <div className="capabilities-evidence">
          <div className="cap-stage-caption" aria-hidden="true"><span>BUILT, NOT JUST PROMISED</span><span>SELECTED SYSTEMS / 01—05</span></div>
          <div className="cap-stage-layout">
            <nav className="capabilities-rail" aria-label="Capability progress">
              {CAPABILITIES.map((item, index) => (
                <button key={item.name} type="button" data-cap-go={index} aria-label={`Go to ${item.name}`} aria-current={index === 0 ? "step" : undefined} className={index === 0 ? "is-active" : undefined}><span /></button>
              ))}
            </nav>
            <div className="capabilities-deck" data-cap-deck role="region" aria-label="Capability evidence cards" tabIndex={0}>
              {CAPABILITIES.map((item, index) => (
                <article className="capability-card" data-cap-card data-cap-name={item.name} key={item.name} id={`capability-${index + 1}`} aria-labelledby={`capability-title-${index + 1}`}>
                  <span className="cap-card-numeral" aria-hidden="true">{pad(index + 1)}</span>
                  <header className="cap-card-header">
                    <div className="cap-card-eyebrow"><span>FIELD NOTE / {pad(index + 1)}</span><span><i /> IN PRACTICE</span></div>
                    <h3 id={`capability-title-${index + 1}`}>{item.name}</h3>
                    <p>{item.project}</p>
                  </header>
                  <div className={`cap-window ${index === 2 ? "is-terminal" : ""}`}>
                    <div className="cap-window-chrome" aria-hidden="true">
                      <span className="cap-window-dots"><i /><i /><i /></span><span>{item.windowLabel}</span>
                    </div>
                    <CapabilityMock index={index} />
                  </div>
                  <div className="cap-card-footer">
                    <ul className="cap-card-chips" aria-label={`${item.name} evidence`}>
                      {item.chips.map((chip) => <li key={chip}>{chip}</li>)}
                    </ul>
                    <Link className="cap-card-link" href={item.href}>
                      <span className="cap-link-label">{index === 4 ? "Explore RRRTX Desk" : "View the case study"}</span><span className="cap-link-arrow" aria-hidden="true">↗</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
          <p className="cap-swipe-hint" aria-hidden="true">SWIPE TO EXPLORE <span>← &nbsp; →</span></p>
        </div>
      </Container>
      <noscript><style>{`.capabilities-nav,.capabilities-controls,.capabilities-rail{display:none!important}`}</style></noscript>
    </CapabilitiesExperience>
  );
}
