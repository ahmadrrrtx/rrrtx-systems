# Agreement & Invoice Studio — Deploy Steps

## 1. Push (blocked — token revoked)

Commit ready locally: `50e8ec4` (16 files, +2536 lines). Paste a fresh GitHub
token (Settings → Developer settings → Personal access tokens → Generate)
and the push + Vercel deploy will complete.

## 2. Turso SQL — REQUIRED before the new dashboard page works

The new table must be created in production Turso. Run ONE of these from
your machine (file is in the repo at `drizzle/0003_client_agreements.sql`):

    turso db shell <your-database-name> < drizzle/0003_client_agreements.sql

Or copy-paste this into `turso db shell <your-database-name>`:

```sql
CREATE TABLE IF NOT EXISTS `client_agreements` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `document_no` text NOT NULL UNIQUE,
  `doc_type` text NOT NULL,
  `status` text DEFAULT 'draft' NOT NULL,
  `share_token` text NOT NULL UNIQUE,
  `payload` text NOT NULL,
  `content_hash` text NOT NULL,
  `client_email` text,
  `sent_at` integer,
  `viewed_at` integer,
  `view_count` integer DEFAULT 0 NOT NULL,
  `signed_name` text,
  `signature_kind` text,
  `signature_data` text,
  `signer_consent` text,
  `signed_at` integer,
  `signer_ip` text,
  `signer_user_agent` text,
  `created_at` integer,
  `updated_at` integer
);
CREATE INDEX IF NOT EXISTS `idx_client_agreements_status` ON `client_agreements` (`status`);
CREATE INDEX IF NOT EXISTS `idx_client_agreements_created_at` ON `client_agreements` (`created_at`);
```

Idempotent — safe to run twice. Until this runs, the rest of the site works
normally; only the new Agreements dashboard page returns an error.

## 3. Optional: email delivery of signing links

Works without any setup (link + WhatsApp/email draft fallback). To let the
site email clients directly, set these in Vercel env vars (same Resend
account as lead notifications):
- `RESEND_API_KEY` (already used by lead notifications)
- `RESEND_FROM_EMAIL` (already used by lead notifications)

If both exist, "Get link & send" also emails the client automatically.
