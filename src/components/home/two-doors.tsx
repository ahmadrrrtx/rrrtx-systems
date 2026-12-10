import Link from "next/link";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { Reveal } from "@/components/site/reveal";
import "./two-doors.css";

const DOORS = [
  {
    id: "desk",
    tag: "PRODUCT · GULF",
    name: "RRRTX Desk",
    description: "The AI front desk for Gulf service businesses. Every WhatsApp answered in seconds, every job booked — in English, Arabic, Hindi and Urdu. Installed in 7 days. Owned by you, run by us.",
    chips: ["WhatsApp-native", "4 languages", "daily revenue digest"],
    action: "Explore Desk",
    href: "https://desk.rrrtx-systems.com",
  },
  {
    id: "custom",
    tag: "STUDIO · WORLDWIDE",
    name: "Custom Systems",
    description: "Commerce platforms, business websites, and AI agents built around your logic — not a template with different colors. Real integrations, clean architecture, full ownership.",
    chips: ["Next.js + Turso", "real integrations", "source owned"],
    action: "Scope a build",
    href: "/contact",
  },
] as const;

/** These miniature illustrations are decorative; the real copy is in the card. */
function DoorVisual({ kind }: { kind: "desk" | "custom" }) {
  if (kind === "desk") {
    return (
      <div className="door-visual door-visual-desk" aria-hidden="true">
        <Reveal className="door-art desk-art">
          <div className="door-art-topline"><span>DESK / LIVE THREAD</span><span><i /> CONNECTED</span></div>
          <div className="desk-thread">
            <span className="desk-bubble desk-customer">AC not cooling — Business Bay</span>
            <span className="desk-exchange">
              <span className="desk-bubble desk-typing"><i /><i /><i /></span>
              <span className="desk-bubble desk-reply">Booked · Tue 10:00 ✓</span>
            </span>
            <span className="desk-response">reply in 8s · EN·AR·HI·UR</span>
          </div>
        </Reveal>
      </div>
    );
  }

  return (
    <div className="door-visual door-visual-custom" aria-hidden="true">
      <div className="door-art custom-art">
        <div className="door-art-topline"><span>BUILT FOR YOUR LOGIC</span><span>01 / 01</span></div>
        <div className="custom-workspace">
          <div className="custom-store">
            <div className="custom-store-head"><b>STORE / 01</b><span>●</span></div>
            <div className="custom-product">
              <span className="custom-product-icon">
                <svg viewBox="0 0 48 48" fill="none" focusable="false">
                  <path d="M9 15 24 7l15 8v18l-15 8-15-8V15Z" stroke="currentColor" strokeWidth="1.5" />
                  <path d="m9 15 15 8 15-8M24 23v18" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </span>
              <span><b>YOUR PRODUCT</b><small>Made to sell.</small></span>
            </div>
            <span className="custom-store-action">VIEW PRODUCT <span>↗</span></span>
          </div>
          <div className="custom-code">
            <span className="custom-code-caption">SYSTEM / TS</span>
            <span><i>01</i><code><b>const</b> system = {'{'}</code></span>
            <span><i>02</i><code>&nbsp; logic: <b>&quot;yours&quot;</b>,</code></span>
            <span><i>03</i><code>{'}'};</code></span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Two distinct ways to work together; each complete card is one link. */
export function TwoDoors() {
  return (
    <section id="doors" aria-label="Two doors" className="doors-section">
      <Container>
        <div className="doors-heading-block">
          <Kicker>02 — TWO WAYS WE WORK</Kicker>
          <h2 className="doors-heading">Two ways we work<span>.</span></h2>
        </div>

        <div className="doors-grid">
          {DOORS.map((door) => (
            <div className="door-card" key={door.id}>
              <DoorVisual kind={door.id} />
              <div className="door-body">
                <span className="door-tag">{door.tag}</span>
                {/* The visible title is inside the link, whose hit area is
                    stretched over the card. Its action is part of the name;
                    the supporting copy is an accessible description. */}
                <Link
                  className="door-card-link"
                  href={door.href}
                  aria-labelledby={`door-${door.id}-title door-${door.id}-action`}
                  aria-describedby={[
                    `door-${door.id}-description`,
                    ...door.chips.map((_, index) => `door-${door.id}-chip-${index}`),
                  ].join(" ")}
                >
                  <h3 id={`door-${door.id}-title`} className="door-title">
                    {door.name}<span aria-hidden="true">↗</span>
                  </h3>
                </Link>
                <p id={`door-${door.id}-description`} className="door-description">{door.description}</p>
                <ul id={`door-${door.id}-chips`} className="door-chips" aria-label={`${door.name} features`}>
                  {door.chips.map((chip, index) => <li id={`door-${door.id}-chip-${index}`} key={chip}>{chip}</li>)}
                </ul>
                <span id={`door-${door.id}-action`} className="door-action">
                  {door.action}<span aria-hidden="true">→</span>
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="doors-bottom">
          <p>What we don&apos;t do: template resells · logo-only projects · ad-spend management · crypto builds.</p>
          <Link href="/audit">Not sure? Start with a free audit <span aria-hidden="true">→</span></Link>
        </div>
      </Container>
    </section>
  );
}
