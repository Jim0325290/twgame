CREATE TABLE player_sites (
  domain TEXT PRIMARY KEY,
  owner_account_id TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  title TEXT NOT NULL,
  kind TEXT NOT NULL,
  description TEXT NOT NULL,
  content TEXT NOT NULL,
  price_paid INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at INTEGER NOT NULL,
  reviewed_at INTEGER
);
--> statement-breakpoint
CREATE INDEX player_sites_status_idx ON player_sites (status, created_at);
