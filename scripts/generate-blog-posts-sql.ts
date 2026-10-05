/**
 * One-off generator: emits BLOG_POSTS.sql from src/lib/post-data.ts so the
 * SQL insert values match the statically authored posts exactly (escaping
 * included). Not part of the build.
 *
 * Run: npx tsx scripts/generate-blog-posts-sql.ts > /home/user/BLOG_POSTS.sql
 */
import { catalogPostRows } from "../src/lib/post-data";

const sqlStr = (value: string | null | undefined): string => {
  if (value === null || value === undefined) return "NULL";
  return `'${value.replace(/'/g, "''")}'`;
};

const sqlInt = (value: number | Date | null | undefined): string => {
  if (value === null || value === undefined) return "NULL";
  const date = value instanceof Date ? value : new Date(value);
  return String(Math.floor(date.getTime() / 1000));
};

const statements = catalogPostRows().map(
  (post) =>
    `INSERT INTO posts (slug, title, excerpt, content, cover_image_url, tags, meta_title, meta_description, status, published_at, created_at, updated_at)\nSELECT ${sqlStr(post.slug)}, ${sqlStr(post.title)}, ${sqlStr(post.excerpt)}, ${sqlStr(post.content)}, ${sqlStr(post.coverImageUrl)}, ${sqlStr(post.tags)}, ${sqlStr(post.metaTitle)}, ${sqlStr(post.metaDescription)}, 'published', ${sqlInt(post.publishedAt)}, ${sqlInt(post.createdAt)}, ${sqlInt(post.updatedAt)}\nWHERE NOT EXISTS (SELECT 1 FROM posts WHERE slug = ${sqlStr(post.slug)});`
);

console.log(statements.join("\n\n"));
