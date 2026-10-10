-- Migration: Agreement & Invoice Studio — client-facing documents with
-- electronic-signature audit records (issue → send → view → sign).
-- Additive and idempotent (CREATE TABLE IF NOT EXISTS). No destructive statements.
-- Apply order: drizzle-kit push (schema-driven) OR this SQL against Turso.
--
--   turso db shell <database> < drizzle/0003_client_agreements.sql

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
