CREATE INDEX `idx_commercial_records_updated_at` ON `commercial_records` (`updated_at`);
--> statement-breakpoint
PRAGMA optimize;
