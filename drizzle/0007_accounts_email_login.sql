ALTER TABLE accounts ADD COLUMN email TEXT;
--> statement-breakpoint
ALTER TABLE accounts ADD COLUMN email_norm TEXT;
--> statement-breakpoint
CREATE UNIQUE INDEX accounts_email_norm_unique ON accounts (email_norm);
