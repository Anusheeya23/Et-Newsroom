ALTER TABLE `articles` MODIFY COLUMN `tags` json NOT NULL;--> statement-breakpoint
ALTER TABLE `articles` MODIFY COLUMN `profileTypes` json NOT NULL;--> statement-breakpoint
ALTER TABLE `briefings` MODIFY COLUMN `sourceArticleIds` json NOT NULL;--> statement-breakpoint
ALTER TABLE `briefings` MODIFY COLUMN `keyInsights` json NOT NULL;--> statement-breakpoint
ALTER TABLE `userProfiles` MODIFY COLUMN `interests` json NOT NULL;