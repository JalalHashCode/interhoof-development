CREATE TABLE `commercial_records` (
	`ref` text PRIMARY KEY NOT NULL,
	`buyer` text NOT NULL,
	`seller` text NOT NULL,
	`role` text NOT NULL,
	`payload` text NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
