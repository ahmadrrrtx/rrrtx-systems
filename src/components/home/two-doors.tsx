import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { Reveal } from "@/components/site/reveal";
import { DoorsJunction } from "./doors-junction";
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

/** Desk has no interface to show yet, so its hero is a designed composition
 *  built from the product context alone — no mock screens, no invented UI.
 *  Custom Systems shows real client work, smaller, under the official logo. */
function DoorVisual({ kind }: { kind: "desk" | "custom" }) {
  if (kind === "desk") {
    return (
      <div className="door-visual door-visual-desk" aria-hidden="true">
        <Reveal className="door-art desk-art">
          <div className="desk-hero">
            <div className="desk-hero-top">
              <Image src="/brand/favicon.svg" width={32} height={32} alt="" className="desk-hero-mark" />
              <span className="desk-hero-status"><i /> IN DEVELOPMENT · COMING SOON</span>
            </div>
            <div className="desk-hero-name">RRRTX<span>Desk</span></div>
            <div className="desk-hero-langs" role="presentation">
              <b>EN</b><b>AR</b><b>HI</b><b>UR</b>
            </div>
            <div className="desk-hero-rail"><i /><i /><i /></div>
          </div>
        </Reveal>
      </div>
    );
  }

  return (
    <div className="door-visual door-visual-custom" aria-hidden="true">
      <div className="door-art custom-art">
        <Image className="custom-logo" src="/brand/logo-dark.svg" width={260} height={64} alt="" />
        <div className="custom-stack">
          <div className="custom-frame custom-frame-site">
            <Image src="/assets/showcase/rrrtx-site-desktop.jpg" width={1440} height={900} alt="" sizes="200px" />
          </div>
          <div className="custom-frame custom-frame-shop">
            <Image src="/assets/showcase/janjua-catalog-desktop.jpg" width={1440} height={900} alt="" sizes="180px" />
          </div>
          <div className="custom-phone">
            <Image src="/assets/showcase/lovebites-mobile.jpg" width={780} height={1688} alt="" sizes="70px" />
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
      <DoorsJunction />
      <div className="doors-content">
      <Container>
        <div className="doors-heading-block">
          <Kicker>02 — TWO WAYS WE WORK</Kicker>
          <h2 className="doors-heading">Two ways we work<span>.</span></h2>
        </div>

        <div className="doors-grid">
          {DOORS.map((door) => (
            <div className="door-card" data-door={door.id} key={door.id}>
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
      </div>
    </section>
  );
}
