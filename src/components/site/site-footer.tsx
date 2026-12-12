import { SocialButtons } from "./social-buttons";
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

            {/* The four contact buttons. The pill row that used to live here
                (WhatsApp, Email, Instagram, LinkedIn) is now one glass card of
                icon buttons — each still its own real link, with its own
                accessible name, and now with the network's own glyph. */}
            <div className="mt-6">
              <SocialButtons />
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
