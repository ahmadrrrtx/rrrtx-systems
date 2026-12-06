import Link from "next/link";
import { Container } from "./container";
import { Logo } from "./logo";
import { PRIMARY_NAV } from "./nav";

const LEGAL_NAV = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Cookies", href: "/cookies" },
  { label: "Refunds", href: "/refunds" },
] as const;

/**
 * Dark ink footer: big lockup, locked footer line, mono legal row.
 * Copy is locked (plan §e.2) — no invented text.
 */
export function SiteFooter() {
  return (
    <footer aria-label="Footer" className="on-ink">
      <Container className="py-16 md:py-20">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xl">
            <Logo variant="dark" className="h-10 w-auto md:h-12" />
            <p className="mt-6 text-lead text-paper/70">
              We engineer with AI tools. Humans own the architecture, the review,
              and the outcome.
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-col gap-3">
            <ul className="flex flex-wrap gap-x-6 gap-y-3">
              {PRIMARY_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-small text-paper/70 transition-colors duration-200 hover:text-paper"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="flex flex-wrap gap-x-6 gap-y-3">
              {LEGAL_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-small text-paper/70 transition-colors duration-200 hover:text-paper"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="flex flex-wrap gap-x-6 gap-y-3">
              <li>
                <a
                  href="https://wa.me/923137781543"
                  className="text-small text-paper/70 transition-colors duration-200 hover:text-green-dark"
                >
                  +92 313 778 1543
                </a>
              </li>
              <li>
                <a
                  href="mailto:hello@rrrtx-systems.com"
                  className="text-small text-paper/70 transition-colors duration-200 hover:text-green-dark"
                >
                  hello@rrrtx-systems.com
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-line-ink pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-label uppercase tracking-[0.08em] text-paper/60">
            © {new Date().getFullYear()} RRRTX Systems
          </p>
          <p className="font-mono text-label uppercase tracking-[0.08em] text-paper/60">
            All rights reserved
          </p>
        </div>
      </Container>
    </footer>
  );
}
