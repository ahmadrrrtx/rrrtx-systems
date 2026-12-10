import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { Reveal } from "@/components/site/reveal";
import { SmartImage } from "@/components/SmartImage";
import { JsonLd } from "@/components/JsonLd";
import { getPublicPosts } from "@/lib/queries";
import { isLocalEditorialPreview } from "@/lib/polish-insight-posts";
import { createMetadata, absoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createMetadata({
  title: "Engineering Insights & Strategy",
  description:
    "Practical engineering guides on custom ecommerce, AI automation, conversion systems, SEO, and scalable digital platforms.",
  path: "/insights",
});

function tagsFor(value: string | null) {
  return value
    ? value
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
    : [];
}

function readingTime(content: string) {
  return Math.max(2, Math.ceil(content.trim().split(/\s+/).length / 230));
}

/**
 * InsightsIndex (plan P5): the old /blog index rebuilt on brand primitives.
 * Posts stay DB-owned (rows win, static catalog supplements) — this page only
 * changes the surface. Mono dates, category filter, Pakistan tag styling.
 */
export default async function InsightsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const posts = await getPublicPosts();
  const requestedCategory = (await searchParams).category?.trim() || "";
  const categories = Array.from(
    new Set(posts.flatMap((post) => tagsFor(post.tags))),
  ).sort();
  const visiblePosts = requestedCategory
    ? posts.filter((post) =>
        tagsFor(post.tags).some(
          (tag) => tag.toLowerCase() === requestedCategory.toLowerCase(),
        ),
      )
    : posts;

  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "RRRTX Systems engineering insights",
    url: absoluteUrl("/insights"),
    mainEntity: {
      "@type": "ItemList",
      itemListElement: posts.filter((post) => !isLocalEditorialPreview(post)).map((post, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absoluteUrl(`/insights/${post.slug}`),
        name: post.title,
      })),
    },
  };

  return (
    <>
      <JsonLd id="schema-insights-collection" data={schema} />
      <SiteHeader />
      <main id="main">
        <section className="border-b border-line pt-32 pb-24">
          <Container>
            <Reveal>
              <Kicker>Insights &amp; Engineering</Kicker>
              <h1 className="mt-4 max-w-[16ch] text-display font-extrabold tracking-[-0.04em]">
                Systems &amp; <span className="text-green">Insights.</span>
              </h1>
              <p className="mt-5 max-w-[58ch] text-lead text-ink-2">
                Practical engineering notes from building ecommerce platforms,
                AI workflows, and conversion systems.
              </p>
            </Reveal>

            {categories.length > 0 ? (
              <Reveal delay={0.08} className="mt-10">
                <nav
                  aria-label="Article categories"
                  className="flex flex-wrap gap-2"
                >
                <Link
                  href="/insights"
                  aria-current={!requestedCategory ? "page" : undefined}
                  className={`rounded-full border px-3.5 py-1.5 font-mono text-label transition-colors duration-200 ${
                    !requestedCategory
                      ? "border-green bg-green text-paper"
                      : "border-line text-ink-2 hover:border-ink"
                  }`}
                >
                  All insights
                </Link>
                {categories.map((category) => (
                  <Link
                    key={category}
                    href={`/insights?category=${encodeURIComponent(category)}`}
                    aria-current={
                      requestedCategory.toLowerCase() === category.toLowerCase()
                        ? "page"
                        : undefined
                    }
                    className={`rounded-full border px-3.5 py-1.5 font-mono text-label transition-colors duration-200 ${
                      requestedCategory.toLowerCase() === category.toLowerCase()
                        ? "border-green bg-green text-paper"
                        : "border-line text-ink-2 hover:border-ink"
                    }`}
                  >
                    {category}
                  </Link>
                ))}
                </nav>
              </Reveal>
            ) : null}
          </Container>
        </section>

        <section aria-label="Articles" className="border-b border-line py-24">
          <Container>
            {visiblePosts.length === 0 ? (
              <div className="mx-auto max-w-xl rounded-lg border border-line bg-paper-2 px-8 py-14 text-center">
                <h2 className="text-h3 font-bold tracking-tight">
                  No articles in this category
                </h2>
                <p className="mt-2 text-body text-ink-2">
                  Explore all insights or choose another topic.
                </p>
                <Link
                  href="/insights"
                  className="mt-5 inline-block border-b border-line font-mono text-small text-green hover:border-green"
                >
                  View all insights
                </Link>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {visiblePosts.map((post, index) => {
                  const tagList = tagsFor(post.tags);
                  const published = isLocalEditorialPreview(post)
                    ? null : post.publishedAt || post.createdAt || new Date();
                  return (
                    <Reveal
                      key={post.id}
                      delay={Math.min(index, 5) * 0.06}
                      className={
                        index === 0 ? "md:col-span-2 lg:row-span-2" : undefined
                      }
                    >
                      <article className="flex h-full flex-col overflow-hidden rounded-lg border border-line bg-paper-2">
                        <Link
                          href={`/insights/${post.slug}`}
                          aria-label={`Read ${post.title}`}
                          className="relative block aspect-[16/9] w-full overflow-hidden border-b border-line"
                        >
                          {post.coverImageUrl ? (
                            <SmartImage
                              src={post.coverImageUrl}
                              alt={post.title}
                              sizes={
                                index === 0
                                  ? "(min-width: 1024px) 66vw, 100vw"
                                  : "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                              }
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span
                              aria-hidden="true"
                              className="absolute inset-0 bg-paper"
                            />
                          )}
                        </Link>
                        <div className="flex flex-1 flex-col p-6">
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-label text-ink-2">
                            {published ? (
                              <time dateTime={published.toISOString()}>
                                {published.toLocaleDateString("en-GB", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </time>
                            ) : (
                              <span>Editorial preview</span>
                            )}
                            <span>{readingTime(post.content)} min</span>
                          </div>
                          {tagList.length > 0 ? (
                            <ul className="mt-3 flex flex-wrap gap-2">
                              {tagList.map((tag) => (
                                <li
                                  key={tag}
                                  className={
                                    tag.toLowerCase() === "pakistan"
                                      ? "rounded-full bg-green px-2.5 py-0.5 font-mono text-label text-paper"
                                      : "rounded-full border border-line px-2.5 py-0.5 font-mono text-label text-ink-2"
                                  }
                                >
                                  {tag}
                                </li>
                              ))}
                            </ul>
                          ) : null}
                          <h2
                            className={`mt-4 font-bold tracking-tight text-ink ${
                              index === 0 ? "text-h2" : "text-h3"
                            }`}
                          >
                            <Link
                              href={`/insights/${post.slug}`}
                              className="hover:text-green"
                            >
                              {post.title}
                            </Link>
                          </h2>
                          {post.excerpt ? (
                            <p className="mt-2 line-clamp-3 flex-1 text-small text-ink-2">
                              {post.excerpt}
                            </p>
                          ) : null}
                          <Link
                            href={`/insights/${post.slug}`}
                            className="mt-5 inline-block border-b border-line font-mono text-small text-ink hover:border-green hover:text-green"
                          >
                            Read article →
                          </Link>
                        </div>
                      </article>
                    </Reveal>
                  );
                })}
              </div>
            )}
          </Container>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
