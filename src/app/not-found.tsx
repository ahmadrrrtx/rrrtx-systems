import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Button } from "@/components/site/button";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";

/** Custom 404 (plan P4) — brand tokens only, no legacy theme. */
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex min-h-[70vh] items-center pt-24 pb-24">
        <Container>
          <Kicker>404</Kicker>
          <h1 className="mt-4 max-w-[16ch] text-display font-extrabold tracking-[-0.04em]">
            This route has not shipped.
          </h1>
          <p className="mt-5 max-w-[52ch] text-lead text-ink-2">
            The page may have moved, or the address may be incorrect.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button href="/">Return home</Button>
            <Button href="/systems" variant="ghost">
              Explore systems
            </Button>
          </div>
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
