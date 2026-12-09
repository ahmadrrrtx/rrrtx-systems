CREATE TABLE `audit_submissions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`website_url` text NOT NULL,
	`business_type` text,
	`help_with` text,
	`scores` text,
	`recommendations` text,
	`created_at` integer
);
--> statement-breakpoint
CREATE TABLE `calculator_submissions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text,
	`email` text,
	`monthly_leads` integer,
	`conversion_rate` real,
	`average_value` real,
	`current_revenue` real,
	`time_spent_manual` real,
	`cost_manual` real,
	`expected_improvement` real,
	`results` text,
	`created_at` integer
);
--> statement-breakpoint
CREATE TABLE `client_agreements` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`document_no` text NOT NULL,
	`doc_type` text NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`share_token` text NOT NULL,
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
--> statement-breakpoint
CREATE UNIQUE INDEX `client_agreements_document_no_unique` ON `client_agreements` (`document_no`);--> statement-breakpoint
CREATE UNIQUE INDEX `client_agreements_share_token_unique` ON `client_agreements` (`share_token`);--> statement-breakpoint
CREATE TABLE `content_pages` (
	`slug` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`content` text NOT NULL,
	`meta_description` text,
	`updated_at` integer
);
--> statement-breakpoint
CREATE TABLE `gated_leads` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`resource_id` integer NOT NULL,
	`created_at` integer
);
--> statement-breakpoint
CREATE TABLE `lead_notes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`lead_id` integer NOT NULL,
	`note` text NOT NULL,
	`follow_up_date` integer,
	`created_at` integer
);
--> statement-breakpoint
CREATE TABLE `leads` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`company` text,
	`service` text,
	`budget` text,
	`message` text,
	`status` text DEFAULT 'new',
	`source` text DEFAULT 'website',
	`created_at` integer,
	`updated_at` integer
);
--> statement-breakpoint
CREATE TABLE `partner_agreement_versions` (
	`version` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`content` text NOT NULL,
	`content_hash` text NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`effective_at` integer
);
--> statement-breakpoint
CREATE TABLE `partner_agreements` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`partner_id` integer NOT NULL,
	`version` text NOT NULL,
	`acceptance_record_id` text NOT NULL,
	`signed_name` text NOT NULL,
	`signature_data` text,
	`document_hash` text NOT NULL,
	`ip_address` text,
	`user_agent` text,
	`accepted_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `partner_agreements_acceptance_record_id_unique` ON `partner_agreements` (`acceptance_record_id`);--> statement-breakpoint
CREATE TABLE `partner_applications` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`application_id` text NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`phone` text,
	`country` text,
	`role` text,
	`company` text,
	`website` text,
	`linkedin` text,
	`experience` text,
	`referral_background` text,
	`why_partner` text,
	`how_refer` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`notes` text,
	`created_at` integer,
	`updated_at` integer,
	`reviewed_at` integer,
	`reviewed_by` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `partner_applications_application_id_unique` ON `partner_applications` (`application_id`);--> statement-breakpoint
CREATE TABLE `partner_audit_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`actor_type` text NOT NULL,
	`actor_id` text,
	`action` text NOT NULL,
	`entity_type` text,
	`entity_id` text,
	`meta` text,
	`ip_address` text,
	`created_at` integer
);
--> statement-breakpoint
CREATE TABLE `partner_commissions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`partner_id` integer NOT NULL,
	`referral_id` integer,
	`project_name` text NOT NULL,
	`project_value` real DEFAULT 0 NOT NULL,
	`amount_received` real DEFAULT 0 NOT NULL,
	`commission_rate` real DEFAULT 0.1 NOT NULL,
	`commission_amount` real DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`payable_date` integer,
	`paid_date` integer,
	`payment_reference` text,
	`created_at` integer,
	`updated_at` integer
);
--> statement-breakpoint
CREATE TABLE `partner_documents` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`document_id` text NOT NULL,
	`partner_id` integer NOT NULL,
	`type` text NOT NULL,
	`rank` text,
	`issue_date` integer,
	`snapshot` text,
	`status` text DEFAULT 'valid' NOT NULL,
	`created_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `partner_documents_document_id_unique` ON `partner_documents` (`document_id`);--> statement-breakpoint
CREATE TABLE `partner_rank_history` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`partner_id` integer NOT NULL,
	`previous_rank` text NOT NULL,
	`new_rank` text NOT NULL,
	`reason` text,
	`actor` text DEFAULT 'system' NOT NULL,
	`created_at` integer
);
--> statement-breakpoint
CREATE TABLE `partner_rank_tiers` (
	`key` text PRIMARY KEY NOT NULL,
	`label` text NOT NULL,
	`min_projects` integer DEFAULT 0 NOT NULL,
	`min_revenue` real DEFAULT 0 NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`is_automatic` integer DEFAULT true NOT NULL,
	`updated_at` integer
);
--> statement-breakpoint
CREATE TABLE `partner_referrals` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`referral_id` text NOT NULL,
	`partner_id` integer NOT NULL,
	`business_name` text NOT NULL,
	`contact_name` text,
	`contact_email` text,
	`contact_phone` text,
	`website` text,
	`industry` text,
	`service` text,
	`budget` text,
	`relationship` text,
	`notes` text,
	`attribution` text,
	`lead_id` integer,
	`status` text DEFAULT 'submitted' NOT NULL,
	`created_at` integer,
	`updated_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `partner_referrals_referral_id_unique` ON `partner_referrals` (`referral_id`);--> statement-breakpoint
CREATE TABLE `partners` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`partner_id` text NOT NULL,
	`referral_code` text NOT NULL,
	`application_id` integer,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`phone` text,
	`country` text,
	`company` text,
	`website` text,
	`linkedin` text,
	`role` text,
	`password_hash` text,
	`setup_token_hash` text,
	`setup_token_expires_at` integer,
	`rank` text DEFAULT 'starter' NOT NULL,
	`commission_rate` real DEFAULT 0.1 NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`join_date` integer,
	`created_at` integer,
	`updated_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `partners_partner_id_unique` ON `partners` (`partner_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `partners_referral_code_unique` ON `partners` (`referral_code`);--> statement-breakpoint
CREATE UNIQUE INDEX `partners_email_unique` ON `partners` (`email`);--> statement-breakpoint
CREATE TABLE `posts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`excerpt` text,
	`content` text NOT NULL,
	`cover_image_url` text,
	`tags` text,
	`meta_title` text,
	`meta_description` text,
	`status` text DEFAULT 'draft',
	`published_at` integer,
	`created_at` integer,
	`updated_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `posts_slug_unique` ON `posts` (`slug`);--> statement-breakpoint
CREATE TABLE `pricing_tiers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`subtitle` text,
	`starting_price` text,
	`description` text,
	`features` text,
	`is_active` integer DEFAULT true,
	`sort_order` integer DEFAULT 0,
	`created_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `pricing_tiers_slug_unique` ON `pricing_tiers` (`slug`);--> statement-breakpoint
CREATE TABLE `projects` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`client_name` text,
	`industry` text,
	`title` text NOT NULL,
	`challenge` text,
	`solution` text,
	`results` text,
	`metrics` text,
	`image_url` text,
	`featured` integer DEFAULT false,
	`sort_order` integer DEFAULT 0,
	`status` text DEFAULT 'draft',
	`created_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `projects_slug_unique` ON `projects` (`slug`);--> statement-breakpoint
CREATE TABLE `prompt_bundles` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`category` text,
	`github_url` text,
	`price` integer,
	`is_active` integer DEFAULT true,
	`created_at` integer
);
--> statement-breakpoint
CREATE TABLE `resources` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`cover_image_url` text,
	`category` text,
	`file_type` text,
	`download_url` text NOT NULL,
	`is_gated` integer DEFAULT true,
	`is_active` integer DEFAULT true,
	`sort_order` integer DEFAULT 0,
	`created_at` integer
);
--> statement-breakpoint
CREATE TABLE `services` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`short_description` text,
	`full_description` text,
	`icon_name` text,
	`is_primary` integer DEFAULT false,
	`is_addon` integer DEFAULT false,
	`sort_order` integer DEFAULT 0,
	`is_active` integer DEFAULT true,
	`created_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `services_slug_unique` ON `services` (`slug`);--> statement-breakpoint
CREATE TABLE `site_settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text,
	`updated_at` integer
);
--> statement-breakpoint
CREATE TABLE `team_members` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`role` text NOT NULL,
	`bio` text,
	`image_url` text,
	`linkedin_url` text,
	`twitter_url` text,
	`sort_order` integer DEFAULT 0,
	`is_active` integer DEFAULT true,
	`created_at` integer
);
--> statement-breakpoint
CREATE TABLE `testimonials` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`role` text,
	`company` text,
	`quote` text NOT NULL,
	`rating` integer DEFAULT 5,
	`image_url` text,
	`featured` integer DEFAULT false,
	`sort_order` integer DEFAULT 0,
	`is_active` integer DEFAULT true,
	`created_at` integer
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`email` text NOT NULL,
	`password_hash` text NOT NULL,
	`role` text DEFAULT 'admin',
	`created_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);