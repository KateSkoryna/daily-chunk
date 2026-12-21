ALTER TABLE `profile` ADD `daily_goal` integer DEFAULT 5 NOT NULL;--> statement-breakpoint
ALTER TABLE `profile` ADD `weak_skills` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `profile` ADD `digest_time` text DEFAULT '08:30' NOT NULL;--> statement-breakpoint
ALTER TABLE `profile` ADD `word_of_the_moment` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `profile` ADD `onboarded_at` text;