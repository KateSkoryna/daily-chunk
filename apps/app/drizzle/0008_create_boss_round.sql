CREATE TABLE `boss_round` (
	`id` text PRIMARY KEY NOT NULL,
	`lesson_ids` text NOT NULL,
	`passed` integer NOT NULL,
	`xp_earned` integer NOT NULL,
	`finished_at` text NOT NULL
);
