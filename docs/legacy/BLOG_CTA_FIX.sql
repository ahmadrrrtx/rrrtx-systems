-- ⚠️ LEGACY — DO NOT RUN (moved in P6).
-- This script re-pins pre-redesign copy into site_settings and would
-- override the typed, locked content of the new site. Kept for history
-- only. The authoritative cleanup is drizzle/0004_redesign_content.sql.

-- Optional: align live blog-article CTAs with the site-wide
-- "Discuss Your Project" wording (article bodies live in the posts table,
-- so code changes cannot edit them). Run in Turso shell if desired:
--   turso db shell <database> < BLOG_CTA_FIX.sql
-- Idempotent: safe to run twice.

UPDATE posts
SET content = REPLACE(content,
  '[Book a Free Strategy Consultation Session](/contact) with RRRTX SYSTEMS today to explore how we can engineer a custom, high-speed website designed strictly to convert your traffic into leads.',
  '[Discuss your project with RRRTX SYSTEMS](/contact) if a conversion-focused website is what your business needs.');

UPDATE posts
SET content = REPLACE(content,
  '[Book a Free Automation Consultation Session](/contact) with us today to discuss how we can streamline your back-office and reclaim hours of free operational time.',
  '[Discuss your automation project with us](/contact) if this is the kind of back-office work your team is still doing by hand.');

UPDATE posts
SET content = REPLACE(content,
  '[Book a Free Strategy Consultation Session](/contact) with us today to discuss how we can transform your website into an automated lead machine.',
  '[Discuss your project with us](/contact) if this sounds like the system your website needs.');
