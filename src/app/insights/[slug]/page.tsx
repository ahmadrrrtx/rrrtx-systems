import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";
import { Reveal } from "@/components/site/reveal";
import { SmartImage } from "@/components/SmartImage";
import { JsonLd } from "@/components/JsonLd";
import { getPostBySlug, getPublicPosts } from "@/lib/queries";
import { isLocalEditorialPreview } from "@/lib/polish-insight-posts";
import { createMetadata, absoluteUrl } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-config";

export const dynamic = "force-dynamic";

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) {
    return createMetadata({
      title: "Article Not Found",
      description: "The requested article is not available.",
      path: `/insights/${slug}`,
      noIndex: true,
    });
  }
  const rawTitle = post.metaTitle || post.title;
  const cleanTitle = rawTitle
    .replace(/\s*[|—-]\s*RRRTX(?:\s+SYSTEMS)?\s*$/i, "")
    .trim();
  return createMetadata({
    title: cleanTitle,
    description: post.metaDescription || post.excerpt || post.title,
    path: `/insights/${slug}`,
    image: post.coverImageUrl,
    type: "article",
    noIndex: isLocalEditorialPreview(post),
  });
}

/**
 * PostPage (plan P5): the old /blog/[slug] article rebuilt on brand
 * primitives — react-markdown + gfm, mono dates, TOC, related posts.
 * Posts remain DB-owned; slugs are unchanged.
 */
export default async function InsightPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, allPosts] = await Promise.all([
    getPostBySlug(slug),
    getPublicPosts(),
  ]);
  if (!post) notFound();

  const tagList = tagsFor(post.tags);
  const related = allPosts
    .filter((candidate) => candidate.id !== post.id)
    .map((candidate) => ({
      post: candidate,
      score: tagsFor(candidate.tags).filter((tag) => tagList.includes(tag))
        .length,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ post: candidate }) => candidate);
  const preview = isLocalEditorialPreview(post);
  const published = preview ? null : post.publishedAt || post.createdAt || new Date();
  const updated = preview ? null : post.updatedAt || published;
  const articleUrl = absoluteUrl(`/insights/${slug}`);
  const toc = post.content
    .split("\n")
    .filter((line) => /^##\s+/.test(line.trim()))
    .map((line) => line.trim().replace(/^##\s+/, ""))
    .map((title) => ({ title, id: slugify(title) }));

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${articleUrl}#article`,
        headline: post.title,
        description: post.metaDescription || post.excerpt || post.title,
        image: post.coverImageUrl
          ? [absoluteUrl(post.coverImageUrl)]
          : [`${SITE_URL}/brand/og-default.png`],
        ...(published ? { datePublished: published.toISOString() } : {}),
        ...(updated ? { dateModified: updated.toISOString() } : {}),
        mainEntityOfPage: articleUrl,
        author: {
          "@type": "Organization",
          "@id": `${SITE_URL}/#organization`,
          name: "RRRTX Engineering",
        },
        publisher: { "@id": `${SITE_URL}/#organization` },
        keywords: tagList.join(", "),
        inLanguage: "en",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: "Insights",
            item: `${SITE_URL}/insights`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: post.title,
            item: articleUrl,
          },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd id={`schema-article-${slug}`} data={schema} />
      <SiteHeader />
      <main id="main">
        <article className="border-b border-line pt-32 pb-24">
          <Container>
            <Reveal>
              <Link
                href="/insights"
                className="inline-flex items-center gap-2 font-mono text-small text-ink-2 hover:text-green"
              >
                ← Back to insights
              </Link>
              <header className="mt-10 max-w-[64ch]">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-label text-ink-2">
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
                  <span>{readingTime(post.content)} min read</span>
                  <span>RRRTX Engineering</span>
                </div>
                <h1 className="mt-5 text-display font-extrabold tracking-[-0.04em]">
                  {post.title}
                </h1>
                {post.excerpt ? (
                  <p className="mt-5 text-lead text-ink-2">{post.excerpt}</p>
                ) : null}
                {tagList.length > 0 ? (
                  <ul className="mt-6 flex flex-wrap gap-2" aria-label="Tags">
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
              </header>
            </Reveal>

            {post.coverImageUrl ? (
              <Reveal className="mt-12">
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg border border-line bg-paper-2">
                  <SmartImage
                    src={post.coverImageUrl}
                    alt={post.title}
                    priority
                    sizes="(min-width: 1160px) 1112px, 100vw"
                    className="h-full w-full object-cover"
                  />
                </div>
              </Reveal>
            ) : null}

            <div className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,1fr)_240px]">
              <Reveal className="min-w-0">
                <div className="max-w-[72ch]">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      h1: ({ children }) => (
                        <h2
                          id={slugify(String(children))}
                          className="mt-12 mb-5 scroll-mt-28 text-h2 font-extrabold tracking-[-0.03em]"
                        >
                          {children}
                        </h2>
                      ),
                      h2: ({ children }) => (
                        <h2
                          id={slugify(String(children))}
                          className="mt-12 mb-5 scroll-mt-28 text-h2 font-extrabold tracking-[-0.03em]"
                        >
                          {children}
                        </h2>
                      ),
                      h3: ({ children }) => (
                        <h3
                          id={slugify(String(children))}
                          className="mt-9 mb-4 scroll-mt-28 text-h3 font-bold tracking-tight"
                        >
                          {children}
                        </h3>
                      ),
                      p: ({ children }) => (
                        <p className="mb-5 text-body leading-8 text-ink-2">
                          {children}
                        </p>
                      ),
                      ul: ({ children }) => (
                        <ul className="mb-6 list-disc space-y-2 pl-6 text-body text-ink-2">
                          {children}
                        </ul>
                      ),
                      ol: ({ children }) => (
                        <ol className="mb-6 list-decimal space-y-2 pl-6 text-body text-ink-2">
                          {children}
                        </ol>
                      ),
                      li: ({ children }) => (
                        <li className="pl-1 leading-7">{children}</li>
                      ),
                      strong: ({ children }) => (
                        <strong className="font-semibold text-ink">
                          {children}
                        </strong>
                      ),
                      blockquote: ({ children }) => (
                        <blockquote className="my-7 rounded-r-lg border-l-2 border-green bg-paper-2 px-5 py-3 text-body text-ink-2">
                          {children}
                        </blockquote>
                      ),
                      code: ({ children }) => (
                        <code className="rounded border border-line bg-paper-2 px-1.5 py-0.5 font-mono text-small text-green">
                          {children}
                        </code>
                      ),
                      table: ({ children }) => (
                        <div className="my-7 overflow-x-auto rounded-lg border border-line">
                          <table className="w-full border-collapse text-small text-ink">
                            {children}
                          </table>
                        </div>
                      ),
                      th: ({ children }) => (
                        <th className="border-b border-line bg-paper-2 px-4 py-2.5 text-left font-mono font-medium text-ink-2">
                          {children}
                        </th>
                      ),
                      td: ({ children }) => (
                        <td className="border-b border-line px-4 py-2.5">
                          {children}
                        </td>
                      ),
                      a: ({ href = "", children }) =>
                        href.startsWith("/") ? (
                          <Link
                            href={href}
                            className="border-b border-line text-ink underline-offset-4 hover:border-green hover:text-green"
                          >
                            {children}
                          </Link>
                        ) : (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="border-b border-line text-ink underline-offset-4 hover:border-green hover:text-green"
                          >
                            {children}
                          </a>
                        ),
                    }}
                  >
                    {post.content}
                  </ReactMarkdown>
                </div>
              </Reveal>

              {toc.length > 1 ? (
                <aside
                  aria-label="Table of contents"
                  className="hidden lg:block lg:sticky lg:top-28 lg:self-start"
                >
                  <div className="rounded-lg border border-line bg-paper-2 p-5">
                    <p className="font-mono text-label uppercase tracking-[0.08em] text-ink-2">
                      In this article
                    </p>
                    <ol className="mt-4 flex flex-col gap-3">
                      {toc.map((entry) => (
                        <li key={entry.id}>
                          <a
                            href={`#${entry.id}`}
                            className="text-small text-ink-2 hover:text-green"
                          >
                            {entry.title}
                          </a>
                        </li>
                      ))}
                    </ol>
                  </div>
                </aside>
              ) : null}
            </div>

            {related.length > 0 ? (
              <Reveal className="mt-20 border-t border-line pt-12">
                <Kicker>Keep reading</Kicker>
                <div className="mt-6 grid gap-6 md:grid-cols-3">
                  {related.map((item) => (
                    <Link
                      key={item.id}
                      href={`/insights/${item.slug}`}
                      className="group rounded-lg border border-line bg-paper-2 p-6 transition-colors duration-200 hover:border-green"
                    >
                      <span className="font-mono text-label text-ink-2">
                        {isLocalEditorialPreview(item)
                          ? "Editorial preview"
                          : (item.publishedAt || item.createdAt || new Date()).toLocaleDateString(
                              "en-GB",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                      </span>
                      <span className="mt-2 block text-body font-bold text-ink group-hover:text-green">
                        {item.title}
                      </span>
                    </Link>
                  ))}
                </div>
              </Reveal>
            ) : null}
          </Container>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
