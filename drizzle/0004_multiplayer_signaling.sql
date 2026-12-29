CREATE TABLE mp_rooms (
  code TEXT PRIMARY KEY,
  host_peer_id TEXT NOT NULL,
  host_name TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  closed INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE mp_peers (
  room_code TEXT NOT NULL,
  peer_id TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'guest',
  joined_at INTEGER NOT NULL,
  last_seen INTEGER NOT NULL,
  PRIMARY KEY (room_code, peer_id)
);
--> statement-breakpoint
CREATE TABLE mp_signals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  room_code TEXT NOT NULL,
  from_peer TEXT NOT NULL,
  to_peer TEXT NOT NULL,
  kind TEXT NOT NULL,
  payload TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX mp_signals_room_idx ON mp_signals (room_code, to_peer, id);
