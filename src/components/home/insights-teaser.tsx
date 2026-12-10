"use client";

import { useRef } from "react";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { LinkUnderline } from "@/components/site/link-underline";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { usePrefersReducedMotion } from "@/components/motion/use-media";
import { Chevron } from "./chevron";

export type InsightCard = {
  slug: string;
  title: string;
  excerpt: string;
  tags: string[];
  date: string | null;
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

/**
 * 8 · INSIGHTS (plan §3 / M8): 2–4 post cards from the posts table (static
 * catalog supplements), desktop carousel arrows, keyboard-operable region,
 * staggered reveal. Renders nothing when there is no published post.
 */
export function InsightsTeaser({ posts }: { posts: InsightCard[] }) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  if (posts.length === 0) return null;

  const scrollByCard = (direction: 1 | -1) => {
    const viewport = viewportRef.current;
    const card = viewport?.querySelector("article");
    if (!viewport || !card) return;
    viewport.scrollBy({
      left: direction * (card.getBoundingClientRect().width + 24),
      behavior: reduced ? "auto" : "smooth",
    });
  };

  return (
    <section aria-label="Insights" className="border-b border-line py-24">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Kicker className="mb-3">05 — INSIGHTS</Kicker>
            <SectionHeading>Insights</SectionHeading>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Previous articles"
              onClick={() => scrollByCard(-1)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-line transition-colors duration-200 hover:border-ink"
            >
              <Chevron direction="left" />
            </button>
            <button
              type="button"
              aria-label="Next articles"
              onClick={() => scrollByCard(1)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-line transition-colors duration-200 hover:border-ink"
            >
              <Chevron direction="right" />
            </button>
          </div>
        </div>

        <div
          ref={viewportRef}
          tabIndex={0}
          role="region"
          aria-label="Articles — use left and right arrow keys to move"
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") {
              event.preventDefault();
              scrollByCard(1);
            } else if (event.key === "ArrowLeft") {
              event.preventDefault();
              scrollByCard(-1);
            }
          }}
          className="mt-8 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-green -mx-6 overflow-x-auto px-6 pb-2 snap-x snap-mandatory"
        >
          <ul className="flex gap-6">
            {posts.map((post, index) => (
              <li
                key={post.slug}
                className="w-[85vw] max-w-[420px] shrink-0 snap-start"
              >
                <Reveal delay={index * 0.07}>
                  <article className="flex h-full flex-col gap-4 rounded-md border border-line bg-paper p-6 transition-colors duration-200 hover:border-ink">
                    <div className="flex flex-wrap gap-2">
                      {post.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-line px-2.5 py-0.5 font-mono text-label text-ink-2"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <h3 className="text-h3 font-bold leading-snug tracking-tight">
                      {post.title}
                    </h3>
                    <p className="line-clamp-3 text-small text-ink-2">
                      {post.excerpt}
                    </p>
                    <div className="mt-auto flex items-center justify-between gap-4 pt-2">
                      {post.date ? (
                        <time
                          dateTime={post.date}
                          className="font-mono text-label text-ink-2"
                        >
                          {formatDate(post.date)}
                        </time>
                      ) : (
                        <span />
                      )}
                      <LinkUnderline
                        href={`/insights/${post.slug}`}
                        className="text-small"
                      >
                        Read article
                      </LinkUnderline>
                    </div>
                  </article>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
