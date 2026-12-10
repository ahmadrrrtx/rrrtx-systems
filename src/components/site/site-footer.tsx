import { WHATSAPP_DISPLAY, whatsappLink, CONTACT_EMAIL, WHATSAPP_TEL } from "@/lib/site-config";
import Link from "next/link";
import { Container } from "./container";
import { Logo } from "./logo";
import { FooterWordmark } from "./footer-wordmark";
import { PlatformMarquee, type PlatformItem } from "./platform-marquee";

/** Repo-owned IA (PRIMARY_NAV stays the single source for the main six). */
const STUDIO_NAV = [
  { label: "Systems", href: "/systems" },
  { label: "Work", href: "/work" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

const TOOLS_NAV = [
  { label: "Articles", href: "/insights" },
  { label: "Free audit", href: "/audit" },
  { label: "ROI calculator", href: "/roi" },
  { label: "Open source", href: "/open-source" },
] as const;

const LEGAL_NAV = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Cookies", href: "/cookies" },
  { label: "Refunds", href: "/refunds" },
] as const;

const SOCIAL = [
  { label: "Instagram", href: "https://www.instagram.com/rrrtxsystems/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/133734086" },
] as const;

/**
 * Review platforms. Nothing is claimed until a real profile exists: the slot
 * renders as a dashed placeholder so the footer never shows an invented rating.
 */
const REVIEW_PLATFORMS = [
  { label: "Google reviews", href: "https://share.google/44YOo6znvcfNsrNoK", logo: "/brand/platforms/google.png" },
  { label: "Trustpilot", href: "https://www.trustpilot.com/review/rrrtx-systems.com", logo: "/brand/platforms/trustpilot.png" },
] as const;

/**
 * Agency directories. Same rule — a chip goes live the moment its URL exists;
 * plain links rather than badge images, which are heavy and visually noisy.
 */
const DIRECTORIES: readonly PlatformItem[] = [
  { label: "Sortlist", href: "https://www.sortlist.com/fr/agency/rrrtx-systems", logo: "/brand/platforms/sortlist.png" },
  { label: "Clutch", href: "https://clutch.co/profile/rrrtx-systems", logo: "/brand/platforms/clutch.png" },
  { label: "GoodFirms", href: "https://www.goodfirms.co/company/rrrtx-systems", logo: "/brand/platforms/goodfirms.png" },
  { label: "TechBehemoths", href: "https://techbehemoths.com/company/rrrtx-systems", logo: "/brand/platforms/techbehemoths.png" },
];

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true" className="h-[15px] w-[15px] shrink-0">
      <path d="M5 12h13m0 0-5.2-5.2M18 12l-5.2 5.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-[15px] w-[15px] shrink-0 opacity-90">
      <path d="M12.04 2C6.6 2 2.2 6.4 2.2 11.84c0 1.74.46 3.44 1.32 4.94L2 22l5.36-1.4a9.83 9.83 0 0 0 4.68 1.2h.01c5.43 0 9.84-4.4 9.84-9.84C21.89 6.4 17.47 2 12.04 2Zm5.76 14.03c-.24.68-1.4 1.3-1.93 1.35-.5.05-.96.24-3.24-.68-2.73-1.1-4.45-3.9-4.58-4.08-.14-.19-1.1-1.47-1.1-2.8 0-1.32.7-1.97.94-2.24.25-.27.54-.34.72-.34l.52.01c.17 0 .39-.06.61.46l.83 2.02c.07.15.12.32.02.5-.1.2-.15.31-.3.49l-.44.5c-.14.15-.3.31-.13.6.16.28.73 1.2 1.56 1.95 1.08.96 1.98 1.26 2.26 1.4.28.15.45.12.62-.07.17-.2.72-.84.91-1.13.2-.28.4-.23.67-.14l1.9.9c.28.14.47.2.54.32.07.11.07.66-.17 1.34Z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden="true" className="h-[15px] w-[15px] shrink-0 opacity-90">
      <rect x="2.8" y="5" width="18.4" height="14" rx="2.6" />
      <path d="m3.6 6.6 8.4 6.2 8.4-6.2" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden="true" className="h-[17px] w-[17px]">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-[17px] w-[17px]">
      <path d="M4.5 3.2a2.1 2.1 0 1 0 0 4.2 2.1 2.1 0 0 0 0-4.2ZM2.8 9.1h3.4V21H2.8V9.1Zm5.7 0h3.3v1.6h.05c.46-.83 1.6-1.7 3.3-1.7 3.5 0 4.15 2.2 4.15 5.06V21h-3.4v-5.3c0-1.27-.02-2.9-1.84-2.9-1.85 0-2.13 1.38-2.13 2.8V21H8.5V9.1Z" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4 shrink-0 opacity-85">
      <circle cx="12" cy="12" r="9" opacity=".35" />
      <path d="M12 7.5a4.5 4.5 0 1 0 4.5 4.5h-4.5V9.7h6.4c.1.5.15 1 .15 1.6A6.55 6.55 0 1 1 12 5.4c1.6 0 3 .6 4.1 1.6l-1.6 1.6A4.4 4.4 0 0 0 12 7.5Z" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4 shrink-0 opacity-85">
      <path d="m12 2.6 2.9 5.88 6.49.95-4.7 4.58 1.11 6.46L12 17.42l-5.8 3.05 1.1-6.46-4.69-4.58 6.49-.95L12 2.6Z" />
    </svg>
  );
}

/** Shared chip: live link when a URL exists, dashed placeholder until then. */
function Chip({
  label,
  href,
  icon,
  logo,
  size = "md",
}: {
  label: string;
  href: string | null;
  icon?: React.ReactNode;
  logo?: string;
  size?: "sm" | "md";
}) {
  const base =
    size === "sm"
      ? "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-[12.5px]"
      : "inline-flex min-h-11 items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-[13px]";

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`${base} border border-line-ink text-paper/85 transition-colors duration-200 hover:border-green hover:text-paper`}
      >
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element -- brand mark, static asset
          <img src={logo} alt="" width={20} height={20} />
        ) : (
          icon
        )}
        {label}
      </a>
    );
  }

  return (
    <span className={`${base} border border-dashed border-paper/20 text-paper/65`}>
      {icon}
      {label}
      <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-paper/60">soon</span>
    </span>
  );
}

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer aria-label="Footer" className="on-ink relative isolate overflow-hidden">
      <Container>
        {/* ── brand + columns ── */}
        <div className="grid gap-10 pt-14 pb-2 md:grid-cols-[1.45fr_0.7fr_0.7fr] md:gap-11">
          <div>
            <Link href="/" aria-label="RRRTX Systems — home" className="flex items-center gap-3">
              <Logo variant="dark" className="h-9 w-auto" />
            </Link>
            <p className="mt-4 max-w-[36ch] text-[14.5px] leading-relaxed text-paper/70">
              We engineer with AI tools. Humans own the architecture, the review, and the outcome.
            </p>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                href="/contact"
                className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-green-dark/35 bg-green-dark/10 px-4 text-[13.5px] text-green-dark transition-colors duration-200 hover:bg-green-dark/20"
              >
                <ArrowIcon />
                Start a project
              </Link>
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Message RRRTX Systems on WhatsApp at ${WHATSAPP_DISPLAY}`}
                className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-line-ink px-4 text-[13.5px] text-paper/85 transition-colors duration-200 hover:border-green hover:text-green-dark"
              >
                <WhatsAppIcon />
                WhatsApp
              </a>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                aria-label={`Email RRRTX Systems at ${CONTACT_EMAIL}`}
                className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-line-ink px-4 text-[13.5px] text-paper/85 transition-colors duration-200 hover:border-green hover:text-green-dark"
              >
                <MailIcon />
                Email
              </a>
            </div>

            <div className="mt-4 flex gap-2">
              <a
                href={SOCIAL[0].href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="RRRTX Systems on Instagram"
                className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-[9px] border border-line-ink text-paper/85 transition-colors duration-200 hover:border-green hover:bg-green-dark/10 hover:text-green-dark"
              >
                <InstagramIcon />
              </a>
              <a
                href={SOCIAL[1].href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="RRRTX Systems on LinkedIn"
                className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-[9px] border border-line-ink text-paper/85 transition-colors duration-200 hover:border-green hover:bg-green-dark/10 hover:text-green-dark"
              >
                <LinkedInIcon />
              </a>
              {/* Unused contact channel stays available for the tel: link build. */}
              <a href={`tel:+${WHATSAPP_TEL.replace(/\D/g, "")}`} className="sr-only">
                Call RRRTX Systems at {WHATSAPP_DISPLAY}
              </a>
            </div>
          </div>

          <nav aria-label="Studio">
            <h3 className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-green-soft">
              Studio
            </h3>
            <ul className="mt-3.5">
              {STUDIO_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-[34px] items-center text-[14.5px] text-paper/70 transition-colors duration-200 hover:text-green-dark"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Insights and tools">
            <h3 className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-green-soft">
              Insights &amp; tools
            </h3>
            <ul className="mt-3.5">
              {TOOLS_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-[34px] items-center text-[14.5px] text-paper/70 transition-colors duration-200 hover:text-green-dark"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* ── reviews: reserved for Google / Trustpilot ── */}
        <div
          aria-label="Reviews"
          className="mt-9 flex flex-wrap items-center justify-between gap-x-7 gap-y-4 border-y border-line-ink py-5"
        >
          <p className="flex items-center gap-3 font-mono text-[10.5px] font-semibold uppercase tracking-[0.15em] text-green-soft">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-green-dark shadow-[0_0_10px_rgb(52_211_153_/_0.6)]" />
            Reviews
          </p>
          <div className="flex flex-wrap gap-2.5">
            <Chip label="Google reviews" href={REVIEW_PLATFORMS[0].href} logo={REVIEW_PLATFORMS[0].logo} icon={<GoogleIcon />} />
            <Chip label="Trustpilot" href={REVIEW_PLATFORMS[1].href} logo={REVIEW_PLATFORMS[1].logo} icon={<StarIcon />} />
          </div>
        </div>

        {/* ── agency directories: auto-scrolling logo strip ── */}
        <PlatformMarquee items={DIRECTORIES} />

        <FooterWordmark className="pt-6" />

        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line-ink py-4">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.09em] text-paper/55">
            © {year} RRRTX Systems
          </p>
          <nav aria-label="Legal">
            <ul className="flex flex-wrap gap-x-5 gap-y-1">
              {LEGAL_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-[30px] items-center text-[12.5px] text-paper/70 transition-colors duration-200 hover:text-green-dark"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </Container>
    </footer>
  );
}
