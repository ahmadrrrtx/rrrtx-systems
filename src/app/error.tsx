"use client";

import { useEffect } from "react";
import Link from "next/link";

/**
 * Global error boundary — brand tokens only (plan P6 loading/error sweep).
 * Markup is self-contained (no Button/Container/Kicker imports) so the
 * root-error chunk stays minimal in the initial route graph (CHAPTERS-PLAN
 * §L); its container, kicker and buttons retain the shared component styles.
 */
const BTN_BASE =
  "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-[transform,filter,border-color] duration-200 ease-[var(--ease-brand)] hover:-translate-y-0.5 active:translate-y-0 disabled:pointer-events-none disabled:opacity-50 h-11 px-6 text-[0.9375rem]";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Page error", error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center bg-paper pt-24 pb-24">
      <div className="mx-auto w-full max-w-[1160px] px-6">
        <div className="max-w-lg rounded-lg border border-line bg-paper-2 p-8">
          <span className="block font-mono text-label uppercase tracking-[0.08em] text-green">
            Error
          </span>
          <h1 className="mt-4 text-h2 font-extrabold tracking-[-0.03em]">
            This page could not be loaded
          </h1>
          <p className="mt-3 text-body text-ink-2">
            Your data is safe. Try the request again or return to the homepage.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={reset}
              className={`${BTN_BASE} bg-green text-paper hover:bg-green-deep hover:shadow-[0_0_0_1px_rgb(52_211_153_/_0.28),0_4px_14px_-4px_rgb(11_122_85_/_0.55),0_0_22px_-4px_rgb(52_211_153_/_0.40)] active:bg-green-deep`}
            >
              {/* Inline refresh glyph keeps lucide out of the initial graph. */}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                <path d="M21 3v6h-6" />
              </svg>
              Try again
            </button>
            <Link
              href="/"
              className={`${BTN_BASE} border border-line bg-transparent text-ink hover:border-ink`}
            >
              Back home
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
