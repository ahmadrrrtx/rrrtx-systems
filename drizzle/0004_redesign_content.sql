-- 0004_redesign_content.sql — P6 redesign content migration (plan §c.1–c.3)
--
-- RUN MANUALLY ON TURSO by the owner BEFORE merging the redesign to main:
--   turso db shell "$TURSO_DATABASE_URL" < drizzle/0004_redesign_content.sql
--
-- Rules (plan §c.1): NO tables are dropped — brief hard rule. This migration
-- only rewrites/Deletes ROWS so typed repo copy can never be shadowed by
-- old-IA DB content. Idempotent: safe to re-run.
--
-- Local / e2e databases do not need it (they boot from src/lib/schema.ts).

-- ── 1. Posts content fixes (DB-owned long-form) ─────────────────────────────
-- 1a. Internal links → new IA (repeated until stable; every source path
--     appears at most once per content, two passes are plenty).
UPDATE posts SET content = replace(content, '/blog/', '/insights/');
UPDATE posts SET content = replace(content, '/services/ecommerce', '/systems');
UPDATE posts SET content = replace(content, '/services/automation-workflow-engineering', '/systems');
UPDATE posts SET content = replace(content, '/services/lead-generation', '/systems');
UPDATE posts SET content = replace(content, '/services/graphic-design', '/systems');
UPDATE posts SET content = replace(content, '/services/rebuilds', '/systems');
UPDATE posts SET content = replace(content, '/services/seo', '/systems#engineering');
UPDATE posts SET content = replace(content, '/services/ai-automation', '/systems');
UPDATE posts SET content = replace(content, '/services/chatbots', '/systems');
UPDATE posts SET content = replace(content, '/services', '/systems');
UPDATE posts SET content = replace(content, '/resources/automation-readiness-check', '/audit');
UPDATE posts SET content = replace(content, '/resources/ai-opportunity-mapper', '/audit');
UPDATE posts SET content = replace(content, '/resources', '/audit');
UPDATE posts SET content = replace(content, '/process', '/systems#process');
UPDATE posts SET content = replace(content, '/stack', '/about#engineering');
UPDATE posts SET content = replace(content, '/faq', '/systems#faq');
UPDATE posts SET content = replace(content, '/locations/', '/');
UPDATE posts SET content = replace(content, '/partners/apply', '/');
UPDATE posts SET content = replace(content, '/partners', '/');

-- 1b. Price contradictions → locked P4 numbers (website-development-cost-pakistan).
UPDATE posts SET content = replace(content, '$100 – $300', '$250 (credited toward the build)');
UPDATE posts SET content = replace(content, '$100–$300', '$250 (credited toward the build)');
UPDATE posts SET content = replace(content, '$500 – $10,000', '$2,500–$8,000');
UPDATE posts SET content = replace(content, '$500–$10,000', '$2,500–$8,000');
UPDATE posts SET content = replace(content, '$500+ / month', '$300+/month');
UPDATE posts SET content = replace(content, '$500/month', '$300+/month');
UPDATE posts SET content = replace(content, '$500+ per month', '$300+/month');

-- 1c. Remove the "Building a business in Punjab?" CTA line from any post that
--     still carries it (the code copy died with /blog; sweep the DB too).
UPDATE posts SET content = replace(content, 'Building a business in Punjab?', '');

-- 1d. NOTE (manual verify): the Pakistan-cost post must carry the `Pakistan`
--     category/tag — static catalog already does; check the live row after run.

-- ── 2. site_settings keys → delete so typed defaults win (plan §c.3) ───────
DELETE FROM site_settings WHERE key IN (
  'hero_title', 'hero_subtitle', 'hero_cta_text', 'hero_cta_link',
  'problem_title', 'problem_desc', 'problem_bullets',
  'trusted_integrations', 'homepage_stats', 'homepage_stats_verified',
  'tech_stack', 'about_heading', 'about_description',
  'navbar_links', 'footer_services_links', 'footer_company_links',
  'footer_partner_links', 'social_profiles', 'contact_email',
  'chatbot_enabled', 'chatbot_name', 'chatbot_welcome',
  'chatbot_about', 'chatbot_contact_cta'
);

-- ── 3. content_pages rows → typed legal fallback is authoritative ──────────
-- (table itself is retained per §c.1; rows must not shadow typed copy.)
DELETE FROM content_pages;
