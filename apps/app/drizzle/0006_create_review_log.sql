CREATE TABLE `review_log` (
	`id` text PRIMARY KEY NOT NULL,
	`word_id` text NOT NULL,
	`source` text NOT NULL,
	`was_correct` integer NOT NULL,
	`stage_before` integer NOT NULL,
	`stage_after` integer NOT NULL,
	`reviewed_at` text NOT NULL
);
