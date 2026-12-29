DROP TABLE IF EXISTS entry_details;
--> statement-breakpoint
DROP TABLE IF EXISTS entries;
--> statement-breakpoint
CREATE TABLE contributions (
  row_id INTEGER PRIMARY KEY AUTOINCREMENT,
  contrib_id TEXT NOT NULL UNIQUE,
  place_id TEXT NOT NULL,
  area_id TEXT NOT NULL,
  level_id TEXT NOT NULL,
  unit_id TEXT NOT NULL,
  floor TEXT NOT NULL,
  type TEXT NOT NULL,
  name TEXT NOT NULL,
  name_norm TEXT NOT NULL,
  contributor_norm TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  reviewed_at INTEGER
);
--> statement-breakpoint
CREATE INDEX contributions_status_created_idx ON contributions (status, created_at DESC, row_id DESC);
--> statement-breakpoint
CREATE INDEX contributions_place_floor_idx ON contributions (place_id, floor, status);
