import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Button } from "@/components/site/button";
import { Container } from "@/components/site/container";
import { HalftoneNumber } from "@/components/not-found/halftone-number";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This address never shipped. Head home, or start with the work.",
  robots: { index: false, follow: false },
};

/**
 * Custom 404 — a halftone number that reacts to the cursor, then the honest
 * copy underneath. Brand tokens only, no legacy theme.
 */
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="overflow-x-clip">
        <div className="pt-[72px]">
          <HalftoneNumber />
        </div>

        <Container>
          <div className="mx-auto max-w-[640px] pb-24 pt-10 text-center sm:pt-12">
            <h1 className="text-h2 font-bold tracking-[-0.02em] sm:text-h1">
              This route has not shipped.
            </h1>
            <p className="mx-auto mt-4 max-w-[46ch] text-body text-ink-2">
              No branch, no build, no commit behind this address. The page may have moved, or the
              link was mistyped.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button href="/" className="group">
                Return home
                <svg
                  className="size-4 transition-transform duration-300 ease-[var(--ease-brand)] group-hover:translate-x-0.5"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 8h10M9 4l4 4-4 4"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Button>
              <Button href="/work" variant="ghost">
                See the work
              </Button>
            </div>

            <p className="mt-10 font-mono text-label uppercase tracking-[0.12em] text-ink-2/70">
              Or cut straight to{" "}
              {/* Underlined by default: colour alone is not a distinguishing
                  cue (axe link-in-text-block), and it reads better on paper. */}
              <Link
                className="text-green underline decoration-green/40 underline-offset-4 hover:decoration-green"
                href="/contact"
              >
                talking to us
              </Link>
            </p>
          </div>
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
