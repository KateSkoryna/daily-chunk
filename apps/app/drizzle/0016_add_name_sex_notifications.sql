ALTER TABLE `profile` ADD `name` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `profile` ADD `sex` text DEFAULT 'unspecified' NOT NULL;--> statement-breakpoint
ALTER TABLE `profile` ADD `notifications_enabled` integer DEFAULT true NOT NULL;