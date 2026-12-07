-- ⚠️ LEGACY — DO NOT RUN (moved in P6).
-- This script re-pins pre-redesign copy into site_settings and would
-- override the typed, locked content of the new site. Kept for history
-- only. The authoritative cleanup is drizzle/0004_redesign_content.sql.

-- HERO_SETTINGS_FIX.sql — align the homepage hero (and people-section
-- heading) with the new clarity upgrade.
--
-- WHY: the hero headline, subtitle, CTA label and people-section heading are
-- CMS-owned values in the site_settings table. The code defaults were updated
-- in commit 02b99db, but database values override them — so the live homepage
-- still shows the old headline. Run ONE of the two options below.
--
-- Option A (recommended — no SQL): Dashboard → Settings → set
--   Hero title:       Websites & Ecommerce, AI Automations, Built Around Your Business
--   Hero subtitle:    (paste the subtitle from Option B)
--   Hero CTA text:    Discuss Your Project
--   About heading:    We Build Systems. Not Just Websites.
-- Saving from the dashboard revalidates the homepage immediately.
--
-- Option B (Turso shell):
--   turso db shell <database> < HERO_SETTINGS_FIX.sql
-- After running SQL directly, the homepage refreshes on its own within
-- 5 minutes (ISR revalidate = 300).
--
-- Idempotent: safe to run twice. Hero title is comma-separated; the Hero
-- component splits it into stacked lines.

INSERT INTO site_settings (key, value, updated_at) VALUES
  ('hero_title', 'Websites & Ecommerce, AI Automations, Built Around Your Business', unixepoch()),
  ('hero_subtitle', 'Custom websites and online stores, AI assistants, and workflow automations — built for businesses that want to sell more online and stop doing repetitive work by hand.', unixepoch()),
  ('hero_cta_text', 'Discuss Your Project', unixepoch()),
  ('about_heading', 'We Build Systems. Not Just Websites.', unixepoch())
ON CONFLICT(key) DO UPDATE SET
  value = excluded.value,
  updated_at = excluded.updated_at
WHERE site_settings.key IN ('hero_title','hero_subtitle','hero_cta_text','about_heading');

-- Optional cleanup: if hero_cta_link was ever set, keep it pointing at the
-- enquiry form (it already does; included only for completeness).
-- INSERT INTO site_settings (key, value, updated_at) VALUES
--   ('hero_cta_link', '/contact', unixepoch())
-- ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at;
