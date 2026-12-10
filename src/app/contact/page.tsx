import type { Metadata } from "next";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeaderDock } from "@/components/site/site-header-dock";
import { Container } from "@/components/site/container";
import { ContactForm } from "./contact-form";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Contact — Discuss Your Project",
  description:
    "Discuss your ecommerce, AI automation, lead generation, or conversion project with RRRTX Systems and receive a clear next step.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <SiteHeaderDock />
      <main id="main">
        <section className="border-b border-line pt-32 pb-24">
          <Container>
            <div className="mx-auto max-w-3xl">
              <div className="text-center">
                <p className="font-mono text-label uppercase tracking-[0.08em] text-green">
                  Start a Project
                </p>
                <h1 className="mt-4 text-display font-extrabold tracking-[-0.04em]">
                  Let&apos;s Build Something That{" "}
                  <span className="text-green">Converts.</span>
                </h1>
                <p className="mx-auto mt-5 max-w-[54ch] text-lead text-ink-2">
                  Tell us what you&apos;re building. We&apos;ll review the
                  details and respond with a clear next step.
                </p>
                <p className="mt-3 font-mono text-small text-ink-2">
                  Reply within 24 hours, Mon–Sat.
                </p>
              </div>

              <ContactForm />
            </div>
          </Container>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
