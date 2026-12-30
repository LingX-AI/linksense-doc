CREATE TABLE `daily` (
	`day` text PRIMARY KEY NOT NULL,
	`new_count` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `downloads` (
	`day` text NOT NULL,
	`platform` text NOT NULL,
	`requests` integer NOT NULL,
	`updated_at` integer NOT NULL,
	PRIMARY KEY(`day`, `platform`)
);
--> statement-breakpoint
CREATE TABLE `installations` (
	`id` text PRIMARY KEY NOT NULL,
	`edition` text NOT NULL,
	`version` text NOT NULL,
	`arch` text NOT NULL,
	`os` text NOT NULL,
	`first_seen` integer NOT NULL,
	`last_seen` integer NOT NULL,
	`credential` text NOT NULL,
	`permit` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `last_contact` ON `installations` (`last_seen`);--> statement-breakpoint
CREATE TABLE `limits` (
	`bucket` text PRIMARY KEY NOT NULL,
	`requests` integer NOT NULL,
	`expires` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `limit_expiry` ON `limits` (`expires`);--> statement-breakpoint
CREATE TABLE `permits` (
	`permit` text PRIMARY KEY NOT NULL,
	`id` text NOT NULL,
	`credential` text NOT NULL,
	`expires` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `pending` ON `permits` (`id`);--> statement-breakpoint
CREATE INDEX `permit_expiry` ON `permits` (`expires`);--> statement-breakpoint
CREATE TABLE `samples` (
	`day` text PRIMARY KEY NOT NULL,
	`sampled_at` integer NOT NULL,
	`running_7d` integer NOT NULL,
	`running_30d` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `snapshot` (
	`id` integer PRIMARY KEY NOT NULL,
	`as_of` integer NOT NULL,
	`data` text NOT NULL
);
