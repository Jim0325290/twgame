// Contribution store: one JSON document per row (the exact record the
// player submitted), plus small indexed columns so listing/review reads
// only one page at a time instead of loading every contribution into RAM.
// Append-only: submissions insert a new row; review only flips status and
// rewrites that single row's JSON status field.

import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const contributions = sqliteTable("contributions", {
  rowId: integer("row_id").primaryKey({ autoIncrement: true }),
  contribId: text("contrib_id").notNull().unique(),
  placeId: text("place_id").notNull(),
  areaId: text("area_id").notNull(),
  levelId: text("level_id").notNull(),
  unitId: text("unit_id").notNull(),
  floor: text("floor").notNull(),
  type: text("type").notNull(),
  name: text("name").notNull(),
  nameNorm: text("name_norm").notNull(),
  contributorNorm: text("contributor_norm").notNull(),
  status: text("status", { enum: ["pending", "approved", "rejected"] })
    .notNull()
    .default("pending"),
  json: text("json").notNull(),
  createdAt: integer("created_at").notNull(),
  reviewedAt: integer("reviewed_at"),
});

// Player accounts. password_hash is a salted PBKDF2-HMAC-SHA256 digest
// (never plaintext, never returned to clients). Sessions store only the
// SHA-256 hash of the bearer token. role is server-side only; the first
// admin is claimed by the verified Space owner, never auto-granted.
export const accounts = sqliteTable("accounts", {
  id: text("id").primaryKey(),
  username: text("username").notNull(),
  usernameNorm: text("username_norm").notNull().unique(),
  // Optional self-registered email; login accepts username OR email.
  // No account is ever pre-created or hard-coded.
  email: text("email"),
  emailNorm: text("email_norm").unique(),
  displayName: text("display_name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ["player", "admin"] }).notNull().default("player"),
  disabled: integer("disabled").notNull().default(0),
  createdAt: integer("created_at").notNull(),
  lastLoginAt: integer("last_login_at"),
});

export const sessions = sqliteTable("sessions", {
  tokenHash: text("token_hash").primaryKey(),
  accountId: text("account_id").notNull(),
  createdAt: integer("created_at").notNull(),
  expiresAt: integer("expires_at").notNull(),
});

export const playerProgress = sqliteTable("player_progress", {
  accountId: text("account_id").primaryKey(),
  json: text("json").notNull(),
  jobsTotal: integer("jobs_total").notNull().default(0),
  txnTotal: integer("txn_total").notNull().default(0),
  updatedAt: integer("updated_at").notNull(),
});

export const loginAttempts = sqliteTable("login_attempts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  usernameNorm: text("username_norm").notNull(),
  ok: integer("ok").notNull().default(0),
  createdAt: integer("created_at").notNull(),
});

// Multiplayer is host-local (listen server on the host's device).
// These tables are ONLY room-code pairing + WebRTC signaling
// (offer/answer/ICE relay during connect); realtime positions flow
// peer-to-peer over the data channel and are never stored here.
export const mpRooms = sqliteTable("mp_rooms", {
  code: text("code").primaryKey(),
  hostPeerId: text("host_peer_id").notNull(),
  hostName: text("host_name").notNull(),
  createdAt: integer("created_at").notNull(),
  expiresAt: integer("expires_at").notNull(),
  closed: integer("closed").notNull().default(0),
});

export const mpPeers = sqliteTable("mp_peers", {
  roomCode: text("room_code").notNull(),
  peerId: text("peer_id").notNull(),
  name: text("name").notNull(),
  role: text("role", { enum: ["host", "guest"] }).notNull().default("guest"),
  secretHash: text("secret_hash").notNull().default(""),
  joinedAt: integer("joined_at").notNull(),
  lastSeen: integer("last_seen").notNull(),
});

export const mpSignals = sqliteTable("mp_signals", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  roomCode: text("room_code").notNull(),
  fromPeer: text("from_peer").notNull(),
  toPeer: text("to_peer").notNull(),
  kind: text("kind", { enum: ["offer", "answer", "ice"] }).notNull(),
  payload: text("payload").notNull(),
  createdAt: integer("created_at").notNull(),
});

// Server-side settings (e.g. docker_pack_public). Default absent =
// not public; only an admin session can change a value.
export const appSettings = sqliteTable("app_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: integer("updated_at").notNull(),
  updatedBy: text("updated_by").notNull().default(""),
});

// Player-bought virtual domains (e.g. myshop.capy). These exist only
// inside the game browser; they never register a real domain and must
// not impersonate real brands/government/banks. New/edited sites are
// pending until an admin approves them in the backend.
export const playerSites = sqliteTable("player_sites", {
  domain: text("domain").primaryKey(),
  ownerAccountId: text("owner_account_id").notNull(),
  ownerName: text("owner_name").notNull(),
  title: text("title").notNull(),
  kind: text("kind", { enum: ["shop", "realestate", "furniture", "personal"] })
    .notNull()
    .default("personal"),
  description: text("description").notNull(),
  content: text("content").notNull(),
  pricePaid: integer("price_paid").notNull(),
  status: text("status", { enum: ["pending", "approved", "rejected"] })
    .notNull()
    .default("pending"),
  createdAt: integer("created_at").notNull(),
  reviewedAt: integer("reviewed_at"),
  // Registration term: bought for one year, renewable by the owner.
  expiresAt: integer("expires_at"),
});
