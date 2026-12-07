import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import sanitizeHtml from "sanitize-html";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Container } from "@/components/site/container";

/**
 * Shared shell for legal pages.
 *
 * Reskinned onto brand primitives (plan P5). Sanitization and the
 * CMS-override-with-typed-fallback content model are unchanged: content may
 * come from the CMS, falling back to the maintained copy in
 * src/lib/legal-content.ts when no row exists.
 */
export function LegalPage({
  title,
  cmsContent,
  fallbackContent,
}: {
  title: string;
  cmsContent?: string | null;
  fallbackContent: string;
}) {
  const safeContent = sanitizeHtml(cmsContent || fallbackContent, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(["h2", "h3"]),
    allowedAttributes: { a: ["href", "target", "rel"] },
    allowedSchemes: ["http", "https", "mailto"],
    // merge=true keeps the existing href and adds a safe rel to every anchor,
    // so CMS-authored links cannot introduce a reverse-tabnabbing vector.
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }, true),
    },
  });

  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="border-b border-line pt-32 pb-24">
          <Container>
            <div className="max-w-3xl">
              <Link
                href="/"
                className="inline-flex items-center gap-2 font-mono text-small text-ink-2 hover:text-green"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to Home
              </Link>
              <h1 className="mt-8 mb-8 text-h1 font-extrabold tracking-[-0.03em]">
                {title}
              </h1>
              <div
                className="legal-content text-body leading-8 text-ink-2"
                dangerouslySetInnerHTML={{ __html: safeContent }}
              />
            </div>
          </Container>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
