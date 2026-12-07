"use client";

import { useEffect } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/site/button";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";

/** Global error boundary — brand tokens only (plan P6 loading/error sweep). */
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
      <Container>
        <div className="max-w-lg rounded-lg border border-line bg-paper-2 p-8">
          <Kicker>Error</Kicker>
          <h1 className="mt-4 text-h2 font-extrabold tracking-[-0.03em]">
            This page could not be loaded
          </h1>
          <p className="mt-3 text-body text-ink-2">
            Your data is safe. Try the request again or return to the homepage.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button onClick={reset}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" /> Try again
            </Button>
            <Button href="/" variant="ghost">
              Back home
            </Button>
          </div>
        </div>
      </Container>
    </main>
  );
}
