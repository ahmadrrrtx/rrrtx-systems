import Link from "next/link";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { Reveal } from "@/components/site/reveal";
import type { WorkSummary } from "@/lib/work";

/**
 * WorkIndex — the detailed list under the pinned gallery on `/work`.
 * Every string is typed catalog copy (labels locked, plan §e.2).
 */
export function WorkIndexList({ items }: { items: WorkSummary[] }) {
  return (
    <section aria-label="Case study index" className="border-b border-line py-24">
      <Container>
        <Reveal>
          <Kicker className="mb-8">Index</Kicker>
        </Reveal>
        <ol className="flex flex-col">
          {items.map((item, index) => (
            <li key={item.slug} className="border-t border-line">
              <Reveal delay={index * 0.06}>
                <Link
                  href={item.href}
                  className="group grid gap-4 py-8 md:grid-cols-[140px_1fr_auto] md:items-baseline md:gap-8"
                >
                  <span className="font-mono text-label uppercase tracking-[0.08em] text-green">
                    {item.label}
                  </span>
                  <span className="block">
                    <span className="block text-h3 font-bold tracking-tight text-ink transition-colors duration-200 group-hover:text-green">
                      {item.title}
                    </span>
                    <span className="mt-2 block max-w-[62ch] text-small text-ink-2">
                      {item.excerpt}
                    </span>
                    {item.tags.length > 0 ? (
                      <span className="mt-3 flex flex-wrap gap-2">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-line px-2.5 py-0.5 font-mono text-label text-ink-2"
                          >
                            {tag}
                          </span>
                        ))}
                      </span>
                    ) : null}
                  </span>
                  <span className="font-mono text-small text-ink-2 md:text-right">
                    {item.facts}
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
