// Taipei 101 walkable game + storable contributions.
//
// Storage: each contribution is one JSON document (fields below) kept in
// its own row — the durable, low-memory equivalent of append-only JSON
// Lines on this platform. Writes append one record; reads are paged with
// LIMIT/OFFSET so the full collection is never loaded into RAM; export is
// fetched page by page and assembled into a JSON array only at download.
//
// Geo hierarchy is reserved for expansion beyond Taipei:
// country_id -> region_id/county_id -> city_id -> district_id/township_id
// -> place_id -> area_id -> level_id -> unit_id. Only taipei101 (tw /
// taipei-city / taipei / xinyi) is built; taipei-main-station is a
// reserved place_id. Other countries/counties/townships register the same
// way later and stream in per country/city/area chunk, so only nearby
// content is loaded and RAM stays bounded.

import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { and, desc, eq, gt, gte, lt, or, sql } from "drizzle-orm";
import * as schema from "./schema";
import { DOCKER_PACK_FILES } from "./dockerPackData";

const PLACES = [
  "taipei101", "taipei-main-station", "thsr-taichung-station",
  "thsr-changhua-station", "changhua-station", "huatan-station",
  "huatan-township", "changhua-city",
] as const;
// country/region/city/district/township hierarchy per place (server-derived)
const PLACE_GEO: Record<string, { region_id: string; city_id: string; district_id: string; township_id: string }> = {
  "taipei101": { region_id: "taipei-city", city_id: "taipei", district_id: "xinyi", township_id: "" },
  "taipei-main-station": { region_id: "taipei-city", city_id: "taipei", district_id: "zhongzheng", township_id: "" },
  "thsr-taichung-station": { region_id: "taichung-city", city_id: "taichung", district_id: "wuri", township_id: "" },
  "thsr-changhua-station": { region_id: "changhua-county", city_id: "changhua", district_id: "", township_id: "tianzhong" },
  "changhua-station": { region_id: "changhua-county", city_id: "changhua", district_id: "changhua-city", township_id: "" },
  "huatan-station": { region_id: "changhua-county", city_id: "changhua", district_id: "", township_id: "huatan" },
  "huatan-township": { region_id: "changhua-county", city_id: "changhua", district_id: "", township_id: "huatan" },
  "changhua-city": { region_id: "changhua-county", city_id: "changhua", district_id: "changhua-city", township_id: "" },
};
const TYPES = ["office", "shop", "restaurant", "facility", "other"] as const;
const STATUSES = ["pending", "approved", "rejected"] as const;

const contributionSchema = z.object({
  id: z.string(),
  country_id: z.string().default("tw"),
  region_id: z.string().default("taipei-city"),
  city_id: z.string().default("taipei"),
  district_id: z.string().default("xinyi"),
  township_id: z.string().default(""),
  place_id: z.string(),
  area_id: z.string(),
  level_id: z.string(),
  unit_id: z.string(),
  floor: z.string(),
  type: z.string(),
  name: z.string(),
  position: z.string(),
  products_or_services: z.string(),
  source_url: z.string(),
  notes: z.string(),
  contributor: z.string(),
  status: z.enum(STATUSES),
  created_at: z.string(),
});
type Contribution = z.infer<typeof contributionSchema>;

function isOwner(ctx: Ctx): boolean {
  return ctx.viewer?.isOwner === true;
}

function norm(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}

function parseRow(json: string): Contribution | null {
  try {
    const parsed = contributionSchema.safeParse(JSON.parse(json));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

const pageRequest = {
  status: z.enum([...STATUSES, "all"]).default("pending"),
  place_id: z.enum([...PLACES, "all"]).default("all"),
  page: z.number().int().min(0).max(100000).default(0),
  pageSize: z.number().int().min(1).max(100).default(20),
  token: z.string().max(200).default(""),
};

async function listPage(
  ctx: Ctx,
  args: { status: (typeof STATUSES)[number] | "all"; page: number; pageSize: number; place_id?: string },
  canReview: boolean = isOwner(ctx),
) {
  const db = ctx.db<typeof schema>();
  const conds = [];
  if (args.status !== "all") conds.push(eq(schema.contributions.status, args.status));
  if (args.place_id && args.place_id !== "all")
    conds.push(eq(schema.contributions.placeId, args.place_id));
  const where = conds.length ? and(...conds) : undefined;
  const rows = await db
    .select({ json: schema.contributions.json })
    .from(schema.contributions)
    .where(where)
    .orderBy(desc(schema.contributions.createdAt), desc(schema.contributions.rowId))
    .limit(args.pageSize)
    .offset(args.page * args.pageSize);
  const countRows = await db
    .select({ n: sql<number>`count(*)` })
    .from(schema.contributions)
    .where(where);
  const total = countRows[0]?.n ?? 0;
  const items = rows
    .map((r) => parseRow(r.json))
    .filter((r): r is Contribution => r !== null);
  return {
    items,
    total,
    page: args.page,
    pageSize: args.pageSize,
    hasMore: (args.page + 1) * args.pageSize < total,
    isOwner: canReview,
  };
}

const listResponse = z.object({
  items: z.array(contributionSchema),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
  hasMore: z.boolean(),
  isOwner: z.boolean(),
});

/* ================= accounts =================
   Passwords are stored only as salted PBKDF2-HMAC-SHA256 digests;
   sessions store only the SHA-256 hash of the bearer token. Identity
   and admin role are always re-checked server-side from the token
   (and, for claiming admin, from the verified Space-owner viewer).
   No claim button/action exists: admin is granted server-side only
   when the verified Space owner logs into their own account. */
const PBKDF2_ITER = 120_000;
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;

function b64(bytes: Uint8Array): string {
  let s = "";
  bytes.forEach((b) => { s += String.fromCharCode(b); });
  return btoa(s);
}
function unb64(s: string): Uint8Array {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function pbkdf2(password: string, salt: Uint8Array, iter: number) {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: salt.buffer as ArrayBuffer, iterations: iter },
    key, 256,
  );
  return new Uint8Array(bits);
}
async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await pbkdf2(password, salt, PBKDF2_ITER);
  return `pbkdf2$${PBKDF2_ITER}$${b64(salt)}$${b64(hash)}`;
}
async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2") return false;
  const iter = Number(parts[1]);
  if (!Number.isFinite(iter) || iter < 10_000 || iter > 2_000_000) return false;
  let expected: Uint8Array;
  try { expected = unb64(parts[3] ?? ""); } catch { return false; }
  const actual = await pbkdf2(password, unb64(parts[2] ?? ""), iter);
  if (actual.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < actual.length; i++) diff |= (actual[i] ?? 0) ^ (expected[i] ?? 0);
  return diff === 0;
}
async function sha256Hex(s: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function randomToken(): string {
  return b64(crypto.getRandomValues(new Uint8Array(32)))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function randomId(prefix: string): string {
  return prefix + b64(crypto.getRandomValues(new Uint8Array(12)))
    .replace(/[^a-zA-Z0-9]/g, "").slice(0, 16);
}

type AccountRow = typeof schema.accounts.$inferSelect;
const accountSchema = z.object({
  id: z.string(),
  username: z.string(),
  email: z.string().nullable(),
  displayName: z.string(),
  role: z.enum(["player", "admin"]),
  disabled: z.boolean(),
  createdAt: z.number(),
  lastLoginAt: z.number().nullable(),
});
function publicAccount(a: AccountRow) {
  return {
    id: a.id, username: a.username, email: a.email ?? null,
    displayName: a.displayName,
    role: a.role, disabled: a.disabled === 1,
    createdAt: a.createdAt, lastLoginAt: a.lastLoginAt,
  };
}
const authResponse = z.object({
  ok: z.boolean(),
  error: z.string().nullable(),
  token: z.string().nullable(),
  account: accountSchema.nullable(),
  isSpaceOwner: z.boolean(),
  hasProgress: z.boolean(),
});
async function authResult(
  ctx: Ctx, account: AccountRow | null, token: string | null,
  error: string | null = null,
): Promise<z.infer<typeof authResponse>> {
  let hasProgress = false;
  if (account) {
    const db = ctx.db<typeof schema>();
    const rows = await db.select({ accountId: schema.playerProgress.accountId })
      .from(schema.playerProgress)
      .where(eq(schema.playerProgress.accountId, account.id)).limit(1);
    hasProgress = rows.length > 0;
  }
  return {
    ok: !error && !!account, error, token,
    account: account ? publicAccount(account) : null,
    isSpaceOwner: isOwner(ctx), hasProgress,
  };
}
async function accountFromToken(ctx: Ctx, token: string): Promise<AccountRow | null> {
  if (!token) return null;
  const db = ctx.db<typeof schema>();
  const tokenHash = await sha256Hex(token);
  const sessions = await db.select().from(schema.sessions)
    .where(eq(schema.sessions.tokenHash, tokenHash)).limit(1);
  const session = sessions[0];
  if (!session) return null;
  if (session.expiresAt < Date.now()) {
    await db.delete(schema.sessions)
      .where(eq(schema.sessions.tokenHash, tokenHash));
    return null;
  }
  const rows = await db.select().from(schema.accounts)
    .where(eq(schema.accounts.id, session.accountId)).limit(1);
  const account = rows[0];
  if (!account || account.disabled === 1) return null;
  return account;
}
async function adminFromToken(ctx: Ctx, token: string): Promise<AccountRow | null> {
  const account = await accountFromToken(ctx, token);
  return account && account.role === "admin" ? account : null;
}
// Admin is granted ONLY server-side: when the platform verifies the
// viewer is the Space owner (ctx.viewer.isOwner) and that owner is
// logged into their own self-registered account, the account becomes
// admin automatically. There is no claim button or claim action, and
// no player/guest can trigger this. If owner identity cannot be
// verified, admin stays disabled (self-hosted Docker uses .env).
async function promoteOwnerAccount(
  ctx: Ctx, account: AccountRow | null,
): Promise<AccountRow | null> {
  if (!account || account.role === "admin" || !isOwner(ctx)) return account;
  const db = ctx.db<typeof schema>();
  await db.update(schema.accounts).set({ role: "admin" })
    .where(eq(schema.accounts.id, account.id));
  account.role = "admin";
  ctx.invalidateQueries();
  return account;
}
async function canReview(ctx: Ctx, token: string): Promise<boolean> {
  return isOwner(ctx) || (await adminFromToken(ctx, token)) !== null;
}

/* ===== progress JSON helpers (admin editing / financial reset) ===== */
const STAMP_IDS = [
  "love", "atrium", "b1", "mrt", "obs", "damper", "xiang", "night",
] as const;
const HOUSE_IDS = [
  "huatan-townhouse", "huatan-oldhouse", "huatan-dongzhang",
  "changhua-apartment", "changhua-studio", "changhua-guashan",
] as const;
type JsonRecord = Record<string, unknown>;
function asRecord(v: unknown): JsonRecord {
  return v && typeof v === "object" && !Array.isArray(v)
    ? (v as JsonRecord) : {};
}
function clampMoney(v: unknown): number {
  const n = Math.floor(Number(v) || 0);
  return Math.max(-999_999_999, Math.min(999_999_999, n));
}
function grantEvidence(phone: JsonRecord): boolean {
  if (phone.grant10k === true) return true;
  const txns = Array.isArray(phone.txns) ? phone.txns : [];
  return txns.some((t) => {
    const r = asRecord(t);
    return r.type === "grant" && Number(r.amount) >= 10000;
  });
}
function setGrantClaimed(phone: JsonRecord, claimed: boolean): void {
  phone.grant10k = claimed;
  if (!claimed && Array.isArray(phone.txns)) {
    // remove grant evidence so the player can claim again exactly once
    phone.txns = phone.txns.filter((t) => {
      const r = asRecord(t);
      return !(r.type === "grant" && Number(r.amount) >= 10000);
    });
  }
}
function normalizeProgressMoney(root: JsonRecord): void {
  root.cash = clampMoney(root.cash);
  const phone = asRecord(root.phone);
  root.phone = phone;
  phone.bank = clampMoney(phone.bank);
  phone.post = clampMoney(phone.post);
  phone.capycash = clampMoney(phone.capycash);
  phone.debt = Math.max(0, clampMoney(phone.debt));
}
/* ===== security: grant marker + progress-save sanity =====
   The one-time grant is recorded server-side in app_settings, so
   editing the progress JSON (grant10k flag / txns) can never make
   claimGrant pay twice. Progress saves from non-admin accounts are
   sanity-checked against the previous server copy: net liquid
   (cash+bank+post+Capycash-debt-loan balances) may only grow by a
   generous earnings allowance, and a newly owned house/car must
   come with a matching net drop (down payment / purchase), so a
   forged save cannot mint money or assets. Admins are exempt from
   the delta check because adminEditAccountData already lets them
   set balances deliberately. */
const HOUSE_PRICES: Record<string, number> = {
  "huatan-townhouse": 8_800_000, "huatan-oldhouse": 4_600_000,
  "huatan-dongzhang": 12_800_000, "changhua-apartment": 6_800_000,
  "changhua-studio": 2_980_000, "changhua-guashan": 11_600_000,
};
const VEHICLE_PRICES: Record<string, number> = {
  bike: 12_800, scooter: 88_000, car: 850_000,
};
function grantMarkerKey(accountId: string): string {
  return `grant_claimed:${accountId}`;
}
async function setGrantMarker(
  ctx: Ctx, accountId: string, claimed: boolean,
): Promise<void> {
  const db = ctx.db<typeof schema>();
  if (claimed) {
    await db.insert(schema.appSettings).values({
      key: grantMarkerKey(accountId), value: "1",
      updatedAt: Date.now(), updatedBy: "system",
    }).onConflictDoNothing();
  } else {
    await db.delete(schema.appSettings)
      .where(eq(schema.appSettings.key, grantMarkerKey(accountId)));
  }
}
async function grantAlreadyClaimed(
  ctx: Ctx, accountId: string, phone: JsonRecord,
): Promise<boolean> {
  const db = ctx.db<typeof schema>();
  const rows = await db.select({ key: schema.appSettings.key })
    .from(schema.appSettings)
    .where(eq(schema.appSettings.key, grantMarkerKey(accountId))).limit(1);
  if (rows.length > 0) return true;
  if (grantEvidence(phone)) {
    // Backfill the server marker for claims made before it existed.
    await setGrantMarker(ctx, accountId, true);
    return true;
  }
  return false;
}
function clampBalance(v: unknown): number {
  return Math.max(-10_000_000, Math.min(60_000_000, clampMoney(v)));
}
function progressNet(root: JsonRecord): number {
  const phone = asRecord(root.phone);
  const loans = Array.isArray(phone.loans) ? phone.loans.slice(0, 20) : [];
  const loanBalance = loans.reduce((sum, l) => {
    const b = Number(asRecord(l).balance) || 0;
    return sum + Math.max(0, Math.min(60_000_000, Math.floor(b)));
  }, 0);
  return clampBalance(root.cash) + clampBalance(phone.bank) +
    clampBalance(phone.post) + clampBalance(phone.capycash) -
    Math.max(0, clampBalance(phone.debt)) - loanBalance;
}
function ownedHouses(root: JsonRecord): Set<string> {
  const houses = asRecord(asRecord(root.phone).houses);
  return new Set(HOUSE_IDS.filter(
    (id) => asRecord(houses[id]).owned === true));
}
function ownedVehicles(root: JsonRecord): Set<string> {
  const owned = asRecord(asRecord(asRecord(root.phone).vehicles).owned);
  return new Set(Object.keys(VEHICLE_PRICES).filter(
    (k) => owned[k] === true || asRecord(owned[k]).owned === true));
}
function sanitizeProgressSave(
  root: JsonRecord,
  prev: { json: JsonRecord; updatedAt: number } | null,
): void {
  const phone = asRecord(root.phone);
  root.phone = phone;
  root.cash = clampBalance(root.cash);
  phone.bank = clampBalance(phone.bank);
  phone.post = clampBalance(phone.post);
  phone.capycash = clampBalance(phone.capycash);
  phone.debt = Math.max(0, clampBalance(phone.debt));
  phone.pendingFine = Math.max(0,
    Math.min(10_000_000, Math.floor(Number(phone.pendingFine) || 0)));
  phone.creditScore = Math.max(300, Math.min(850,
    Math.floor(Number(phone.creditScore) || 620)));
  if (Array.isArray(root.inventory)) {
    root.inventory = root.inventory.slice(0, 64).map((it) => {
      const o = asRecord(it);
      o.count = Math.max(1, Math.min(999, Math.floor(Number(o.count) || 1)));
      return o;
    });
  }
  if (Array.isArray(phone.txns)) phone.txns = phone.txns.slice(0, 200);
  if (Array.isArray(phone.msgs)) phone.msgs = phone.msgs.slice(0, 200);
  const now = Date.now();
  const minutes = prev ? Math.max(0, (now - prev.updatedAt) / 60_000) : 0;
  const allowance = Math.min(3_000_000, 100_000 + 20_000 * minutes);
  const prevNet = prev ? progressNet(prev.json) : 0;
  const allowedNet = prev ? prevNet + allowance : 1_000_000;
  // Newly owned house/car must come with a matching net drop
  // (mortgage down payment is 10% of price; cash purchase is 100%).
  const houses = asRecord(phone.houses);
  phone.houses = houses;
  const prevHouses = prev ? ownedHouses(prev.json) : new Set<string>();
  for (const id of ownedHouses(root)) {
    if (prevHouses.has(id)) continue;
    const requiredDrop = (HOUSE_PRICES[id] ?? 0) * 0.08;
    if (!prev || progressNet(root) > prevNet + allowance - requiredDrop) {
      const h = asRecord(houses[id]);
      h.owned = false;
      houses[id] = h;
    }
  }
  const vehicles = asRecord(phone.vehicles);
  phone.vehicles = vehicles;
  const vehOwned = asRecord(vehicles.owned);
  vehicles.owned = vehOwned;
  const prevVehicles = prev ? ownedVehicles(prev.json) : new Set<string>();
  for (const kind of ownedVehicles(root)) {
    if (prevVehicles.has(kind) || !prev) continue;
    const requiredDrop = (VEHICLE_PRICES[kind] ?? 0) * 0.8;
    if (progressNet(root) > prevNet + allowance - requiredDrop) {
      vehOwned[kind] = false;
    }
  }
  // Cap net-liquid growth; excess is removed from positive balances
  // (bank first), then recorded as debt if still over.
  let excess = progressNet(root) - allowedNet;
  if (excess > 0) {
    for (const field of ["bank", "post", "capycash"] as const) {
      const bal = clampBalance(phone[field]);
      const cut = Math.min(Math.max(0, bal), excess);
      phone[field] = bal - cut;
      excess -= cut;
      if (excess <= 0) break;
    }
    if (excess > 0) {
      const cut = Math.min(Math.max(0, clampBalance(root.cash)), excess);
      root.cash = clampBalance(root.cash) - cut;
      excess -= cut;
    }
    if (excess > 0) phone.debt = Math.max(0, clampBalance(phone.debt)) + excess;
  }
}
function freshProgress(): JsonRecord {
  return {
    v: 1, savedAt: Date.now(), cash: 300, satiety: 75, bladder: 20,
    inventory: [
      { name: "手機", kind: "phone", count: 1, price: 0, shop: "", floor: "" },
      { name: "橘子", kind: "food", count: 1, price: 0, shop: "", floor: "" },
    ],
    adv: { stamps: {}, badges: {}, visited: {}, foods: {}, orangesGot: {}, stats: {} },
    phone: {
      bank: 0, post: 0,
      accounts: {
        bank: false, post: false, card: false,
        capypay: false, capycash: false, twqr: false,
      },
      txns: [], msgs: [], unread: 0, seq: 1, pendingFine: 0,
      jobs: { done: 0, earned: 0, ratingSum: 0, ratingCount: 0, byType: {} },
      capycash: 0, debt: 0, grant10k: false, payBind: null, houses: {},
      furnitureStorage: [], trespass: 0, deliveries: [], bookmarks: [],
      vehicles: { owned: {}, fuel: {} }, cctv: { cams: [], events: [] }, docs: [],
      installedApps: ["phone", "msgs", "map", "camera", "settings", "appstore"],
      creditScore: 620, loans: [],
      card: {
        limit: 0, used: 0, bill: 0, nextStatementAt: 0, billDueAt: 0,
        overdueApplied: false, paidOnTime: false,
      },
    },
    pos: null,
  };
}
function summarizeProgress(root: JsonRecord | null) {
  const r = root ?? freshProgress();
  const phone = asRecord(r.phone);
  const accounts = asRecord(phone.accounts);
  const adv = asRecord(r.adv);
  const stamps = asRecord(adv.stamps);
  const houses = asRecord(phone.houses);
  const inventory = (Array.isArray(r.inventory) ? r.inventory : [])
    .map((it) => {
      const o = asRecord(it);
      return {
        name: String(o.name ?? "").slice(0, 40),
        kind: String(o.kind ?? "item").slice(0, 20),
        count: Math.max(1, Math.min(999, Math.floor(Number(o.count) || 1))),
      };
    })
    .filter((it) => it.name.length > 0)
    .slice(0, 32);
  return {
    cash: clampMoney(r.cash),
    bank: clampMoney(phone.bank),
    post: clampMoney(phone.post),
    capycash: clampMoney(phone.capycash),
    debt: Math.max(0, clampMoney(phone.debt)),
    creditScore: Math.max(300, Math.min(850,
      Math.floor(Number(phone.creditScore) || 620))),
    grantClaimed: grantEvidence(phone),
    bankOpen: accounts.bank === true,
    postOpen: accounts.post === true,
    inventory,
    stamps: STAMP_IDS.filter((id) => stamps[id] === true),
    houses: HOUSE_IDS.filter((id) => asRecord(houses[id]).owned === true),
  };
}
async function loadProgressJson(
  ctx: Ctx, accountId: string,
): Promise<{ json: JsonRecord; updatedAt: number } | null> {
  const db = ctx.db<typeof schema>();
  const rows = await db.select().from(schema.playerProgress)
    .where(eq(schema.playerProgress.accountId, accountId)).limit(1);
  const row = rows[0];
  if (!row) return null;
  try {
    const parsed: unknown = JSON.parse(row.json);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return { json: parsed as JsonRecord, updatedAt: row.updatedAt };
    }
  } catch { /* fall through to fresh skeleton on edit */ }
  return { json: freshProgress(), updatedAt: row.updatedAt };
}
async function saveProgressJson(
  ctx: Ctx, accountId: string, root: JsonRecord,
): Promise<void> {
  const db = ctx.db<typeof schema>();
  const phone = asRecord(root.phone);
  const jobs = asRecord(phone.jobs);
  const jobsTotal = Math.max(0, Math.min(1_000_000,
    Math.floor(Number(jobs.done) || 0)));
  const txnTotal = Array.isArray(phone.txns)
    ? Math.min(1_000_000, phone.txns.length) : 0;
  const now = Date.now();
  const json = JSON.stringify(root);
  await db.insert(schema.playerProgress).values({
    accountId, json, jobsTotal, txnTotal, updatedAt: now,
  }).onConflictDoUpdate({
    target: schema.playerProgress.accountId,
    set: { json, jobsTotal, txnTotal, updatedAt: now },
  });
}
// Per-peer multiplayer secret: issued at create/join, stored only as
// SHA-256 hash; signal/poll/leave must present it so a guest cannot
// impersonate the host (or any peer) by guessing/reusing a peerId.
async function verifyPeer(
  ctx: Ctx, code: string, peerId: string, secret: string,
): Promise<boolean> {
  if (!secret) return false;
  const db = ctx.db<typeof schema>();
  const rows = await db.select({ secretHash: schema.mpPeers.secretHash })
    .from(schema.mpPeers)
    .where(and(eq(schema.mpPeers.roomCode, code),
      eq(schema.mpPeers.peerId, peerId))).limit(1);
  const hash = rows[0]?.secretHash;
  if (!hash) return false;
  return hash === (await sha256Hex(secret));
}

async function createSession(ctx: Ctx, accountId: string): Promise<string> {
  const db = ctx.db<typeof schema>();
  const token = randomToken();
  const now = Date.now();
  await db.insert(schema.sessions).values({
    tokenHash: await sha256Hex(token), accountId,
    createdAt: now, expiresAt: now + SESSION_MS,
  });
  return token;
}
const usernameField = z.string().trim().min(3, "帳號名稱至少 3 個字").max(20)
  .regex(/^[\p{L}\p{N}_.\-]+$/u, "帳號名稱只能用文字、數字、底線、點和減號");
const passwordField = z.string().min(8, "密碼至少 8 個字").max(64);
const displayNameField = z.string().trim().min(1, "請填顯示名稱").max(24);
const emailField = z.string().trim().max(120)
  .regex(/^$|^[^\s@]+@[^\s@]+\.[^\s@]+$/, "電子郵件格式不正確")
  .default("");
const loginIdField = z.string().trim().min(3, "請輸入使用者名稱或電子郵件").max(120);
const tokenField = z.string().max(200).default("");

export const Actions = {
  submitContribution: defineAction({
    description:
      "Stores one 待貢獻 contribution (counter/office name etc.) as a JSON record with status pending for owner review; signs do not change until approved.",
    request: z.object({
      country_id: z.string().trim().max(20).default("tw"),
      region_id: z.string().trim().max(40).default("taipei-city"),
      city_id: z.string().trim().max(40).default("taipei"),
      district_id: z.string().trim().max(40).default("xinyi"),
      township_id: z.string().trim().max(40).default(""),
      place_id: z.enum(PLACES).default("taipei101"),
      area_id: z.string().trim().max(40).default(""),
      level_id: z.string().trim().max(20).default(""),
      unit_id: z.string().trim().max(40).default(""),
      floor: z.string().trim().min(1, "請填樓層").max(12),
      type: z.enum(TYPES),
      name: z.string().trim().min(1, "請填名稱").max(60),
      position: z.string().trim().max(80).default(""),
      products_or_services: z.string().trim().max(120).default(""),
      source_url: z
        .string()
        .trim()
        .max(300)
        .refine((v) => v === "" || /^https?:\/\/[^\s]+$/i.test(v), "來源連結要是 http(s) 網址")
        .default(""),
      notes: z.string().trim().max(300).default(""),
      contributor: z.string().trim().max(30).default(""),
      token: tokenField,
    }),
    response: z.object({
      ok: z.boolean(),
      id: z.string().nullable(),
      error: z.string().nullable(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const now = Date.now();
      // Basic abuse guard: cap submissions in the last minute overall.
      const recent = await db
        .select({ n: sql<number>`count(*)` })
        .from(schema.contributions)
        .where(gte(schema.contributions.createdAt, now - 60_000));
      if ((recent[0]?.n ?? 0) >= 20) {
        return { ok: false, id: null, error: "送出太頻繁，請等一分鐘再試" };
      }
      // Duplicate guard: same place + floor + name already pending/approved.
      const dup = await db
        .select({ rowId: schema.contributions.rowId })
        .from(schema.contributions)
        .where(
          and(
            eq(schema.contributions.placeId, args.place_id),
            eq(schema.contributions.floor, args.floor),
            eq(schema.contributions.nameNorm, norm(args.name)),
          ),
        )
        .limit(1);
      if (dup.length > 0) {
        return { ok: false, id: null, error: "這一筆已經有人貢獻過了（待審核或已核准）" };
      }
      // Logged-in contributors are stamped server-side from the
      // session; guests keep their typed name or are marked 訪客.
      const account = await accountFromToken(ctx, args.token);
      const contributor = account
        ? account.displayName
        : (args.contributor || "訪客");
      const id =
        "c" + now.toString(36) + Math.random().toString(36).slice(2, 8);
      const geo = PLACE_GEO[args.place_id];
      const record: Contribution = {
        id,
        country_id: args.country_id || "tw",
        region_id: geo?.region_id ?? args.region_id,
        city_id: geo?.city_id ?? args.city_id,
        district_id: geo?.district_id ?? args.district_id,
        township_id: geo?.township_id ?? args.township_id,
        place_id: args.place_id,
        area_id:
          args.area_id || (args.type === "office" ? "office-tower" : "mall"),
        level_id:
          args.level_id || args.floor.toLowerCase().replace(/f$/, ""),
        unit_id: args.unit_id,
        floor: args.floor,
        type: args.type,
        name: args.name,
        position: args.position,
        products_or_services: args.products_or_services,
        source_url: args.source_url,
        notes: args.notes,
        contributor,
        status: "pending",
        created_at: new Date(now).toISOString(),
      };
      await db.insert(schema.contributions).values({
        contribId: id,
        placeId: record.place_id,
        areaId: record.area_id,
        levelId: record.level_id,
        unitId: record.unit_id,
        floor: record.floor,
        type: record.type,
        name: record.name,
        nameNorm: norm(record.name),
        contributorNorm: norm(record.contributor),
        status: "pending",
        json: JSON.stringify(record),
        createdAt: now,
        reviewedAt: null,
      });
      ctx.invalidateQueries();
      return { ok: true, id, error: null };
    },
  }),

  listContributions: defineAction({
    description:
      "Lists contributions one page at a time (default pending, newest first) without loading the whole collection.",
    request: z.object(pageRequest),
    response: listResponse,
    async handler(ctx, args) {
      // Unreviewed submissions are owner/admin-only; others see approved.
      const review = await canReview(ctx, args.token);
      if (!review && args.status !== "approved") {
        return listPage(ctx, { ...args, status: "approved" }, review);
      }
      return listPage(ctx, args, review);
    },
  }),

  exportContributionsPage: defineAction({
    description:
      "Owner/admin-only: returns one page of contributions for assembling a JSON export file page by page.",
    request: z.object(pageRequest),
    response: listResponse,
    async handler(ctx, args) {
      if (!(await canReview(ctx, args.token))) {
        throw new Error("只有管理員可以匯出全部貢獻");
      }
      return listPage(ctx, args, true);
    },
  }),

  reviewContribution: defineAction({
    description:
      "Owner/admin-only: approves or rejects one pending contribution; approved names replace 待貢獻 signage on next load.",
    request: z.object({
      id: z.string().min(1).max(40),
      decision: z.enum(["approved", "rejected"]),
      token: tokenField,
    }),
    response: z.object({ ok: z.boolean(), error: z.string().nullable() }),
    async handler(ctx, args) {
      if (!(await canReview(ctx, args.token))) {
        return { ok: false, error: "只有管理員可以審核" };
      }
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.contributions)
        .where(eq(schema.contributions.contribId, args.id))
        .limit(1);
      const row = rows[0];
      if (!row) return { ok: false, error: "找不到這筆貢獻" };
      const record = parseRow(row.json);
      if (!record) return { ok: false, error: "這筆貢獻資料損壞" };
      record.status = args.decision;
      await db
        .update(schema.contributions)
        .set({
          status: args.decision,
          json: JSON.stringify(record),
          reviewedAt: Date.now(),
        })
        .where(eq(schema.contributions.contribId, args.id));
      ctx.invalidateQueries();
      return { ok: true, error: null };
    },
  }),

  listApproved: defineAction({
    description:
      "Returns approved contribution names keyed by floor so the game can replace 待貢獻 signs (office floors and the B1 food-court unit).",
    request: z.object({ place_id: z.enum(PLACES).default("taipei101") }),
    response: z.object({
      tenants: z.record(z.string(), z.string()),
      b1Shop: z.string().nullable(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      // Approved set is small (one per unit); still capped and column-light.
      const rows = await db
        .select({
          floor: schema.contributions.floor,
          type: schema.contributions.type,
          name: schema.contributions.name,
        })
        .from(schema.contributions)
        .where(
          and(
            eq(schema.contributions.placeId, args.place_id),
            eq(schema.contributions.status, "approved"),
          ),
        )
        .orderBy(desc(schema.contributions.createdAt))
        .limit(500);
      const tenants: Record<string, string> = {};
      let b1Shop: string | null = null;
      for (const r of rows) {
        const floorNum = r.floor.replace(/[^0-9]/g, "");
        if (r.type === "office" && floorNum && !(floorNum in tenants)) {
          tenants[floorNum] = r.name;
        }
        if (r.floor.toUpperCase() === "B1" && r.type !== "office" && !b1Shop) {
          b1Shop = r.name;
        }
      }
      return { tenants, b1Shop };
    },
  }),

  register: defineAction({
    description:
      "Self-registration: creates a player account with a chosen username, optional email, chosen display name and password (salted PBKDF2 hash, never plaintext). No account is pre-created.",
    request: z.object({
      username: usernameField,
      email: emailField,
      displayName: displayNameField,
      password: passwordField,
    }),
    response: authResponse,
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      // Abuse guard: cap account creation (grant farming / spam) and
      // prune stale login attempts + expired sessions.
      const hourAgo = Date.now() - 60 * 60_000;
      const recentRegs = await db.select({ n: sql<number>`count(*)` })
        .from(schema.accounts)
        .where(gte(schema.accounts.createdAt, hourAgo));
      if ((recentRegs[0]?.n ?? 0) >= 30) {
        return authResult(ctx, null, null,
          "註冊太頻繁，請等一小時再試");
      }
      await db.delete(schema.loginAttempts)
        .where(lt(schema.loginAttempts.createdAt, Date.now() - 24 * 60 * 60_000));
      await db.delete(schema.sessions)
        .where(lt(schema.sessions.expiresAt, Date.now()));
      const usernameNorm = norm(args.username);
      const existing = await db.select({ id: schema.accounts.id })
        .from(schema.accounts)
        .where(eq(schema.accounts.usernameNorm, usernameNorm)).limit(1);
      if (existing.length > 0) {
        return authResult(ctx, null, null, "這個使用者名稱已經被註冊了，換一個試試");
      }
      const email = args.email ? args.email : null;
      const emailNorm = email ? norm(email) : null;
      if (emailNorm) {
        const dup = await db.select({ id: schema.accounts.id })
          .from(schema.accounts)
          .where(eq(schema.accounts.emailNorm, emailNorm)).limit(1);
        if (dup.length > 0) {
          return authResult(ctx, null, null, "這個電子郵件已經被註冊了，請直接登入或換一個");
        }
      }
      const now = Date.now();
      const account: AccountRow = {
        id: randomId("a"), username: args.username, usernameNorm,
        email, emailNorm,
        displayName: args.displayName,
        passwordHash: await hashPassword(args.password),
        role: "player", disabled: 0, createdAt: now, lastLoginAt: now,
      };
      await db.insert(schema.accounts).values(account);
      await promoteOwnerAccount(ctx, account);
      const token = await createSession(ctx, account.id);
      ctx.invalidateQueries();
      return authResult(ctx, account, token);
    },
  }),

  login: defineAction({
    description:
      "Logs a player in with username OR email + password; failures are generic and rate-limited, success returns a server session token.",
    request: z.object({ username: loginIdField, password: passwordField }),
    response: authResponse,
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const usernameNorm = norm(args.username);
      const now = Date.now();
      const windowStart = now - 15 * 60_000;
      const userFails = await db.select({ n: sql<number>`count(*)` })
        .from(schema.loginAttempts)
        .where(and(
          eq(schema.loginAttempts.usernameNorm, usernameNorm),
          eq(schema.loginAttempts.ok, 0),
          gte(schema.loginAttempts.createdAt, windowStart),
        ));
      const allFails = await db.select({ n: sql<number>`count(*)` })
        .from(schema.loginAttempts)
        .where(and(
          eq(schema.loginAttempts.ok, 0),
          gte(schema.loginAttempts.createdAt, windowStart),
        ));
      if ((userFails[0]?.n ?? 0) >= 8 || (allFails[0]?.n ?? 0) >= 60) {
        return authResult(ctx, null, null, "登入嘗試太多次，請等 15 分鐘再試");
      }
      const rows = await db.select().from(schema.accounts)
        .where(or(
          eq(schema.accounts.usernameNorm, usernameNorm),
          eq(schema.accounts.emailNorm, usernameNorm),
        )).limit(1);
      const account = rows[0] ?? null;
      // Verify against a dummy hash when the account does not exist so
      // timing does not reveal which usernames are registered.
      const ok = account
        ? await verifyPassword(args.password, account.passwordHash)
        : await verifyPassword(args.password,
            `pbkdf2$${PBKDF2_ITER}$${b64(new Uint8Array(16))}$${b64(new Uint8Array(32))}`);
      await db.insert(schema.loginAttempts).values({
        usernameNorm, ok: ok && account ? 1 : 0, createdAt: now,
      });
      if (!account || !ok) {
        await new Promise((r) => setTimeout(r, 350));
        return authResult(ctx, null, null, "使用者名稱／電子郵件或密碼錯誤，請再確認一次");
      }
      if (account.disabled === 1) {
        return authResult(ctx, null, null, "這個帳號已被停用，請聯絡管理員");
      }
      await db.update(schema.accounts).set({ lastLoginAt: now })
        .where(eq(schema.accounts.id, account.id));
      account.lastLoginAt = now;
      await promoteOwnerAccount(ctx, account);
      const token = await createSession(ctx, account.id);
      return authResult(ctx, account, token);
    },
  }),

  logout: defineAction({
    description: "Invalidates the current server session token.",
    request: z.object({ token: tokenField }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      if (args.token) {
        const db = ctx.db<typeof schema>();
        await db.delete(schema.sessions)
          .where(eq(schema.sessions.tokenHash, await sha256Hex(args.token)));
      }
      return { ok: true };
    },
  }),

  me: defineAction({
    description:
      "Returns the logged-in account for a session token (or null for guests), plus whether the viewer is the Space owner.",
    request: z.object({ token: tokenField }),
    response: authResponse,
    async handler(ctx, args) {
      const account = await promoteOwnerAccount(
        ctx, await accountFromToken(ctx, args.token));
      return authResult(ctx, account, account ? args.token : null);
    },
  }),

  updateDisplayName: defineAction({
    description: "Changes the logged-in player's display name.",
    request: z.object({ token: tokenField, displayName: displayNameField }),
    response: authResponse,
    async handler(ctx, args) {
      const account = await accountFromToken(ctx, args.token);
      if (!account) return authResult(ctx, null, null, "請先登入");
      const db = ctx.db<typeof schema>();
      await db.update(schema.accounts).set({ displayName: args.displayName })
        .where(eq(schema.accounts.id, account.id));
      account.displayName = args.displayName;
      ctx.invalidateQueries();
      return authResult(ctx, account, args.token);
    },
  }),

  updateEmail: defineAction({
    description:
      "Sets or clears the logged-in player's own email, which can then be used to log in instead of the username.",
    request: z.object({ token: tokenField, email: emailField }),
    response: authResponse,
    async handler(ctx, args) {
      const account = await accountFromToken(ctx, args.token);
      if (!account) return authResult(ctx, null, null, "請先登入");
      const email = args.email ? args.email : null;
      const emailNorm = email ? norm(email) : null;
      const db = ctx.db<typeof schema>();
      if (emailNorm) {
        const dup = await db.select({ id: schema.accounts.id })
          .from(schema.accounts)
          .where(eq(schema.accounts.emailNorm, emailNorm)).limit(1);
        if (dup.length > 0 && dup[0]?.id !== account.id) {
          return authResult(ctx, account, args.token,
            "這個電子郵件已經被其他帳號使用");
        }
      }
      await db.update(schema.accounts).set({ email, emailNorm })
        .where(eq(schema.accounts.id, account.id));
      account.email = email;
      account.emailNorm = emailNorm;
      ctx.invalidateQueries();
      return authResult(ctx, account, args.token);
    },
  }),

  saveProgress: defineAction({
    description:
      "Saves the logged-in player's progress JSON (cash/bank, inventory, stamps, jobs, transactions, position) to their account.",
    request: z.object({
      token: tokenField,
      progress: z.string().min(2).max(65_536),
    }),
    response: z.object({
      ok: z.boolean(), error: z.string().nullable(), updatedAt: z.number().nullable(),
    }),
    async handler(ctx, args) {
      const account = await accountFromToken(ctx, args.token);
      if (!account) return { ok: false, error: "請先登入", updatedAt: null };
      let parsed: unknown;
      try { parsed = JSON.parse(args.progress); } catch {
        return { ok: false, error: "進度格式錯誤", updatedAt: null };
      }
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return { ok: false, error: "進度格式錯誤", updatedAt: null };
      }
      const p = parsed as Record<string, unknown>;
      if (account.role !== "admin") {
        const prev = await loadProgressJson(ctx, account.id);
        sanitizeProgressSave(p as JsonRecord, prev);
      } else {
        normalizeProgressMoney(p as JsonRecord);
      }
      const phone = (p.phone ?? {}) as Record<string, unknown>;
      const jobs = (phone.jobs ?? {}) as Record<string, unknown>;
      const jobsTotal = Math.max(0, Math.min(1_000_000,
        Math.floor(Number(jobs.done) || 0)));
      const txnTotal = Array.isArray(phone.txns)
        ? Math.min(1_000_000, phone.txns.length) : 0;
      const now = Date.now();
      const db = ctx.db<typeof schema>();
      const json = JSON.stringify(p);
      if (json.length > 65_536) {
        return { ok: false, error: "進度資料太大", updatedAt: null };
      }
      await db.insert(schema.playerProgress).values({
        accountId: account.id, json,
        jobsTotal, txnTotal, updatedAt: now,
      }).onConflictDoUpdate({
        target: schema.playerProgress.accountId,
        set: { json, jobsTotal, txnTotal, updatedAt: now },
      });
      return { ok: true, error: null, updatedAt: now };
    },
  }),

  loadProgress: defineAction({
    description: "Loads the logged-in player's saved progress JSON, if any.",
    request: z.object({ token: tokenField }),
    response: z.object({
      ok: z.boolean(), error: z.string().nullable(),
      progress: z.string().nullable(), updatedAt: z.number().nullable(),
    }),
    async handler(ctx, args) {
      const account = await accountFromToken(ctx, args.token);
      if (!account) {
        return { ok: false, error: "請先登入", progress: null, updatedAt: null };
      }
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.playerProgress)
        .where(eq(schema.playerProgress.accountId, account.id)).limit(1);
      const row = rows[0];
      return {
        ok: true, error: null,
        progress: row?.json ?? null, updatedAt: row?.updatedAt ?? null,
      };
    },
  }),

  adminListAccounts: defineAction({
    description:
      "Admin-only: lists player accounts one page at a time (never includes password hashes).",
    request: z.object({
      token: tokenField,
      page: z.number().int().min(0).max(100000).default(0),
      pageSize: z.number().int().min(1).max(100).default(20),
    }),
    response: z.object({
      ok: z.boolean(), error: z.string().nullable(),
      items: z.array(accountSchema), total: z.number(), hasMore: z.boolean(),
    }),
    async handler(ctx, args) {
      if (!(await adminFromToken(ctx, args.token))) {
        return { ok: false, error: "只有管理員可以查看帳號列表", items: [], total: 0, hasMore: false };
      }
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.accounts)
        .orderBy(desc(schema.accounts.createdAt))
        .limit(args.pageSize).offset(args.page * args.pageSize);
      const countRows = await db.select({ n: sql<number>`count(*)` })
        .from(schema.accounts);
      const total = countRows[0]?.n ?? 0;
      return {
        ok: true, error: null, items: rows.map(publicAccount), total,
        hasMore: (args.page + 1) * args.pageSize < total,
      };
    },
  }),

  adminSetAccount: defineAction({
    description:
      "Admin-only: enables/disables an account or changes its role; the last enabled admin cannot be demoted or disabled.",
    request: z.object({
      token: tokenField,
      accountId: z.string().min(1).max(40),
      disabled: z.boolean().nullable().default(null),
      role: z.enum(["player", "admin"]).nullable().default(null),
    }),
    response: z.object({ ok: z.boolean(), error: z.string().nullable() }),
    async handler(ctx, args) {
      const admin = await adminFromToken(ctx, args.token);
      if (!admin) return { ok: false, error: "只有管理員可以管理帳號" };
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.accounts)
        .where(eq(schema.accounts.id, args.accountId)).limit(1);
      const target = rows[0];
      if (!target) return { ok: false, error: "找不到這個帳號" };
      // Only the verified Space owner may grant/remove admin or
      // disable an admin, so a promoted admin cannot take over.
      if (!isOwner(ctx) && (args.role === "admin" ||
          (target.role === "admin" &&
            (args.role === "player" || args.disabled === true)))) {
        return { ok: false,
          error: "只有 Space 擁有者可以變更管理員權限" };
      }
      const losingAdmin = target.role === "admin" && target.disabled === 0 &&
        (args.role === "player" || args.disabled === true);
      if (losingAdmin) {
        const admins = await db.select({ n: sql<number>`count(*)` })
          .from(schema.accounts)
          .where(and(eq(schema.accounts.role, "admin"),
            eq(schema.accounts.disabled, 0)));
        if ((admins[0]?.n ?? 0) <= 1) {
          return { ok: false, error: "這是最後一位管理員，不能移除或停用" };
        }
        if (target.id === admin.id) {
          return { ok: false, error: "不能停用或降級自己的管理員帳號" };
        }
      }
      const set: Partial<AccountRow> = {};
      if (args.disabled !== null) set.disabled = args.disabled ? 1 : 0;
      if (args.role !== null) set.role = args.role;
      if (Object.keys(set).length === 0) {
        return { ok: false, error: "沒有要變更的項目" };
      }
      await db.update(schema.accounts).set(set)
        .where(eq(schema.accounts.id, target.id));
      if (args.disabled === true) {
        await db.delete(schema.sessions)
          .where(eq(schema.sessions.accountId, target.id));
      }
      ctx.invalidateQueries();
      return { ok: true, error: null };
    },
  }),

  /* ===== admin account-data editing + owner financial reset =====
     Progress is one JSON document per account; these actions parse it,
     edit only the named fields, and write it back. Only an admin edit
     (or loan/fine debt in game) may make a balance negative; normal
     spending is blocked client-side before it can overspend. */
  adminGetAccountData: defineAction({
    description:
      "Admin-only: reads one account's editable game data (cash/bank/postal/Capycash balances, account-open flags, grant-claimed state, inventory, stamps, owned houses).",
    request: z.object({
      token: tokenField,
      accountId: z.string().min(1).max(40),
    }),
    response: z.object({
      ok: z.boolean(), error: z.string().nullable(),
      account: accountSchema.nullable(),
      hasProgress: z.boolean(), updatedAt: z.number().nullable(),
      data: z.object({
        cash: z.number(), bank: z.number(), post: z.number(),
        capycash: z.number(), debt: z.number(), creditScore: z.number(), grantClaimed: z.boolean(),
        bankOpen: z.boolean(), postOpen: z.boolean(),
        inventory: z.array(z.object({
          name: z.string(), kind: z.string(), count: z.number(),
        })),
        stamps: z.array(z.string()),
        houses: z.array(z.string()),
      }).nullable(),
    }),
    async handler(ctx, args) {
      const empty = {
        ok: false, error: "只有管理員可以查看帳號資料", account: null,
        hasProgress: false, updatedAt: null, data: null,
      };
      if (!(await adminFromToken(ctx, args.token))) return empty;
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.accounts)
        .where(eq(schema.accounts.id, args.accountId)).limit(1);
      const target = rows[0];
      if (!target) return { ...empty, error: "找不到這個帳號" };
      const prog = await loadProgressJson(ctx, target.id);
      return {
        ok: true, error: null, account: publicAccount(target),
        hasProgress: prog !== null, updatedAt: prog?.updatedAt ?? null,
        data: summarizeProgress(prog?.json ?? null),
      };
    },
  }),

  adminEditAccountData: defineAction({
    description:
      "Admin-only: edits one account's game data — cash/bank/postal/Capycash balances (may be set negative as debt), bank/postal account-open flags, grant-claimed state (reset to unclaimed removes grant evidence), inventory, stamps and owned houses. Normal players cannot use this.",
    request: z.object({
      token: tokenField,
      accountId: z.string().min(1).max(40),
      cash: z.number().int().min(-999_999_999).max(999_999_999).nullable().default(null),
      bank: z.number().int().min(-999_999_999).max(999_999_999).nullable().default(null),
      post: z.number().int().min(-999_999_999).max(999_999_999).nullable().default(null),
      capycash: z.number().int().min(-999_999_999).max(999_999_999).nullable().default(null),
      debt: z.number().int().min(0).max(999_999_999).nullable().default(null),
      creditScore: z.number().int().min(300).max(850).nullable().default(null),
      grantClaimed: z.boolean().nullable().default(null),
      bankOpen: z.boolean().nullable().default(null),
      postOpen: z.boolean().nullable().default(null),
      inventory: z.array(z.object({
        name: z.string().trim().min(1).max(40),
        kind: z.string().trim().max(20).default("item"),
        count: z.number().int().min(1).max(999),
      })).max(32).nullable().default(null),
      stamps: z.array(z.enum(STAMP_IDS)).max(8).nullable().default(null),
      houses: z.array(z.enum(HOUSE_IDS)).max(6).nullable().default(null),
    }),
    response: z.object({
      ok: z.boolean(), error: z.string().nullable(),
      data: z.object({
        cash: z.number(), bank: z.number(), post: z.number(),
        capycash: z.number(), debt: z.number(), creditScore: z.number(), grantClaimed: z.boolean(),
        bankOpen: z.boolean(), postOpen: z.boolean(),
        inventory: z.array(z.object({
          name: z.string(), kind: z.string(), count: z.number(),
        })),
        stamps: z.array(z.string()),
        houses: z.array(z.string()),
      }).nullable(),
    }),
    async handler(ctx, args) {
      if (!(await adminFromToken(ctx, args.token))) {
        return { ok: false, error: "只有管理員可以編輯帳號資料", data: null };
      }
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.accounts)
        .where(eq(schema.accounts.id, args.accountId)).limit(1);
      const target = rows[0];
      if (!target) return { ok: false, error: "找不到這個帳號", data: null };
      const prog = await loadProgressJson(ctx, target.id);
      const root = prog?.json ?? freshProgress();
      const phone = asRecord(root.phone);
      root.phone = phone;
      const accounts = asRecord(phone.accounts);
      phone.accounts = accounts;
      if (args.cash !== null) root.cash = clampMoney(args.cash);
      if (args.bank !== null) phone.bank = clampMoney(args.bank);
      if (args.post !== null) phone.post = clampMoney(args.post);
      if (args.capycash !== null) phone.capycash = clampMoney(args.capycash);
      if (args.debt !== null) phone.debt = Math.max(0, clampMoney(args.debt));
      if (args.creditScore !== null) phone.creditScore = args.creditScore;
      if (args.bankOpen !== null) accounts.bank = args.bankOpen;
      if (args.postOpen !== null) accounts.post = args.postOpen;
      if (args.grantClaimed !== null) setGrantClaimed(phone, args.grantClaimed);
      if (args.inventory !== null) {
        root.inventory = args.inventory.map((it) => ({
          name: it.name, kind: it.kind || "item", count: it.count,
          price: 0, shop: "", floor: "",
        }));
      }
      if (args.stamps !== null) {
        const adv = asRecord(root.adv);
        root.adv = adv;
        adv.stamps = Object.fromEntries(args.stamps.map((id) => [id, true]));
      }
      if (args.houses !== null) {
        const houses = asRecord(phone.houses);
        phone.houses = houses;
        for (const id of HOUSE_IDS) {
          const h = asRecord(houses[id]);
          h.owned = args.houses.includes(id);
          if (h.owned && houses[id] === undefined) {
            Object.assign(h, {
              loan: 0, monthly: 0, payments: 0, placed: [], storage: [],
              guestsOpen: false, respawn: false,
            });
          }
          houses[id] = h;
        }
      }
      normalizeProgressMoney(root);
      await saveProgressJson(ctx, target.id, root);
      if (args.grantClaimed !== null) {
        await setGrantMarker(ctx, target.id, args.grantClaimed);
      }
      ctx.invalidateQueries();
      return { ok: true, error: null, data: summarizeProgress(root) };
    },
  }),

  claimGrant: defineAction({
    description:
      "Claims the one-time grant into an opened bank/postal account, repaying any debt first. Normal players get 10,000; only the verified Space owner / admin account gets 10,000,000, decided server-side.",
    request: z.object({
      token: tokenField,
      dest: z.enum(["bank", "post"]),
    }),
    response: z.object({
      ok: z.boolean(), error: z.string().nullable(),
      amount: z.number(), net: z.number(), debtPaid: z.number(),
      balance: z.number(), dest: z.enum(["bank", "post"]),
      ownerGrant: z.boolean(),
    }),
    async handler(ctx, args) {
      const fail = (error: string) => ({
        ok: false, error, amount: 0, net: 0, debtPaid: 0,
        balance: 0, dest: args.dest, ownerGrant: false,
      });
      const account = await accountFromToken(ctx, args.token);
      if (!account) return fail("請先登入帳號再領普發");
      const prog = await loadProgressJson(ctx, account.id);
      const root = prog?.json ?? freshProgress();
      const phone = asRecord(root.phone);
      root.phone = phone;
      const accounts = asRecord(phone.accounts);
      phone.accounts = accounts;
      if (accounts[args.dest] !== true) {
        return fail(args.dest === "bank"
          ? "預設沒有銀行帳號：先去銀行分行櫃檯開戶或申請手機數位帳戶（ATM不能開戶），再領普發存入帳號"
          : "預設沒有郵局帳號：先去彰化／花壇郵局櫃檯開戶或申請手機數位帳戶，再領普發存入帳號");
      }
      if (await grantAlreadyClaimed(ctx, account.id, phone)) {
        return fail("普發已經領過了，每人只領一次");
      }
      const ownerGrant = isOwner(ctx) || account.role === "admin";
      const amount = ownerGrant ? 10_000_000 : 10_000;
      const debt = Math.max(0, clampMoney(phone.debt));
      const net = amount - debt;
      phone[args.dest] = clampMoney(clampMoney(phone[args.dest]) + net);
      phone.debt = 0;
      phone.grant10k = true;
      const label = args.dest === "bank"
        ? "銀行帳號 •••• 2310" : "郵局帳號 •••• 3708";
      const txns = Array.isArray(phone.txns) ? phone.txns : [];
      if (debt > 0) {
        txns.unshift({
          id: `TXdebt${Date.now()}`, type: "debt",
          label: "欠款扣除（之前花掉的錢）", amount: -debt,
          method: "普發抵扣", t: Date.now(),
          bankAfter: clampMoney(phone.bank), cashAfter: clampMoney(root.cash),
        });
      }
      txns.unshift({
        id: `TXgrant${Date.now()}`, type: "grant",
        label: ownerGrant ? "普發一千萬（擁有者）" : "普發一萬",
        amount, method: `領取 · 存入${label}`, t: Date.now(),
        bankAfter: clampMoney(phone.bank), cashAfter: clampMoney(root.cash),
      });
      phone.txns = txns.slice(0, 60);
      normalizeProgressMoney(root);
      await saveProgressJson(ctx, account.id, root);
      await setGrantMarker(ctx, account.id, true);
      ctx.invalidateQueries();
      return {
        ok: true, error: null, amount, net, debtPaid: debt,
        balance: clampMoney(phone[args.dest]), dest: args.dest, ownerGrant,
      };
    },
  }),

  ownerResetFinancialAccounts: defineAction({
    description:
      "Space-owner-only one-time reset: deletes the owner's character financial accounts (bank, postal, credit card, Capy Pay, Capycash, TWQR all unopened, balances zero, grant unclaimed; money already spent from the grant becomes debt deducted on re-claim) in saved progress, keeping the login account, admin role, inventory, stamps and houses. Runs once; later calls report alreadyDone.",
    request: z.object({}),
    response: z.object({
      ok: z.boolean(), error: z.string().nullable(),
      alreadyDone: z.boolean(), resetRows: z.number(),
    }),
    async handler(ctx) {
      if (!isOwner(ctx)) {
        return { ok: false, error: "只有空間擁有者可以重置", alreadyDone: false, resetRows: 0 };
      }
      const db = ctx.db<typeof schema>();
      const flagKey = "owner_fin_reset_20261228";
      const flags = await db.select().from(schema.appSettings)
        .where(eq(schema.appSettings.key, flagKey)).limit(1);
      if (flags.length > 0) {
        return { ok: true, error: null, alreadyDone: true, resetRows: 0 };
      }
      // The owner's character is the admin account (auto-promoted for
      // the verified Space owner); other players are untouched.
      const admins = await db.select({ id: schema.accounts.id })
        .from(schema.accounts)
        .where(eq(schema.accounts.role, "admin"));
      let resetRows = 0;
      for (const a of admins) {
        const prog = await loadProgressJson(ctx, a.id);
        if (!prog) continue;
        const root = prog.json;
        const phone = asRecord(root.phone);
        root.phone = phone;
        // Money already spent from the grant becomes a debt: claiming
        // the 10,000 again first repays it, leaving a positive balance.
        const totalFinancial = clampMoney(phone.bank) +
          clampMoney(phone.post) + clampMoney(phone.capycash);
        const debt = Math.max(0,
          (grantEvidence(phone) ? 10000 : 0) - totalFinancial +
          Math.max(0, clampMoney(phone.debt)));
        phone.debt = debt;
        phone.bank = 0;
        phone.post = 0;
        phone.capycash = 0;
        phone.payBind = null;
        phone.accounts = {
          bank: false, post: false, card: false,
          capypay: false, capycash: false, twqr: false,
        };
        setGrantClaimed(phone, false);
        const cash = clampMoney(root.cash);
        root.cash = cash > 0 ? cash : 300;
        const txns = Array.isArray(phone.txns) ? phone.txns : [];
        if (debt > 0) {
          txns.unshift({
            id: `TXdebt${Date.now()}`, type: "debt",
            label: "之前花掉的錢變欠款（領普發一萬時扣除）",
            amount: -debt, method: "系統", t: Date.now(),
            bankAfter: 0, cashAfter: root.cash,
          });
        }
        txns.unshift({
          id: `TXreset${Date.now()}`, type: "reset",
          label: "金融帳號刪除重置（銀行/郵局/電子支付未開通）",
          amount: 0, method: "系統", t: Date.now(),
          bankAfter: 0, cashAfter: root.cash,
        });
        phone.txns = txns.slice(0, 60);
        normalizeProgressMoney(root);
        await saveProgressJson(ctx, a.id, root);
        await setGrantMarker(ctx, a.id, false);
        resetRows++;
      }
      await db.insert(schema.appSettings).values({
        key: flagKey, value: "done", updatedAt: Date.now(), updatedBy: "owner",
      }).onConflictDoNothing();
      ctx.invalidateQueries();
      return { ok: true, error: null, alreadyDone: false, resetRows };
    },
  }),

  adminStats: defineAction({
    description:
      "Admin-only: basic counts (accounts, contribution review states, completed jobs and transactions across saved progress).",
    request: z.object({ token: tokenField }),
    response: z.object({
      ok: z.boolean(), error: z.string().nullable(),
      accounts: z.number(), admins: z.number(),
      pending: z.number(), approved: z.number(), rejected: z.number(),
      jobsTotal: z.number(), txnTotal: z.number(),
    }),
    async handler(ctx, args) {
      const empty = {
        ok: false, error: "只有管理員可以查看統計",
        accounts: 0, admins: 0, pending: 0, approved: 0, rejected: 0,
        jobsTotal: 0, txnTotal: 0,
      };
      if (!(await adminFromToken(ctx, args.token))) return empty;
      const db = ctx.db<typeof schema>();
      const count = async (q: Promise<{ n: number }[]>) => (await q)[0]?.n ?? 0;
      const byStatus = async (status: (typeof STATUSES)[number]) =>
        count(db.select({ n: sql<number>`count(*)` }).from(schema.contributions)
          .where(eq(schema.contributions.status, status)));
      const sums = await db.select({
        jobs: sql<number>`coalesce(sum(${schema.playerProgress.jobsTotal}),0)`,
        txns: sql<number>`coalesce(sum(${schema.playerProgress.txnTotal}),0)`,
      }).from(schema.playerProgress);
      return {
        ok: true, error: null,
        accounts: await count(db.select({ n: sql<number>`count(*)` })
          .from(schema.accounts)),
        admins: await count(db.select({ n: sql<number>`count(*)` })
          .from(schema.accounts)
          .where(eq(schema.accounts.role, "admin"))),
        pending: await byStatus("pending"),
        approved: await byStatus("approved"),
        rejected: await byStatus("rejected"),
        jobsTotal: sums[0]?.jobs ?? 0,
        txnTotal: sums[0]?.txns ?? 0,
      };
    },
  }),

  /* ===== full user-data backup (owner only) =====
     Standing rule (2026-12-29): user data and game code are kept
     separate; the code repository holds only code + schema, never
     user data, and docs/code must not state where data is stored.
     This export contains password hashes and session token
     hashes, so it requires BOTH the verified Space owner viewer and
     a logged-in admin session; other admins/players/guests get an
     error and no data. */
  ownerExportFullBackup: defineAction({
    description:
      "Space-owner + admin only: exports ALL user data (accounts incl. password hashes, progress, contributions, virtual sites, sessions, settings, multiplayer rooms) as JSON + SQL for private backup; never public.",
    request: z.object({ token: tokenField }),
    response: z.object({
      ok: z.boolean(), error: z.string().nullable(),
      exportedAt: z.string(), totalRows: z.number(),
      json: z.string(), sql: z.string(),
    }),
    async handler(ctx, args) {
      const empty = {
        ok: false, error: "只有 Space 擁有者登入管理員帳號才能匯出全部使用者資料備份",
        exportedAt: "", totalRows: 0, json: "", sql: "",
      };
      if (!isOwner(ctx)) return empty;
      if (!(await adminFromToken(ctx, args.token))) return empty;
      const db = ctx.db<typeof schema>();
      const tables: {
        name: string;
        cols: [string, string][];
        rows: Record<string, unknown>[];
      }[] = [
        { name: "contributions", rows: await db.select().from(schema.contributions),
          cols: [["rowId", "row_id"], ["contribId", "contrib_id"], ["placeId", "place_id"], ["areaId", "area_id"], ["levelId", "level_id"], ["unitId", "unit_id"], ["floor", "floor"], ["type", "type"], ["name", "name"], ["nameNorm", "name_norm"], ["contributorNorm", "contributor_norm"], ["status", "status"], ["json", "json"], ["createdAt", "created_at"], ["reviewedAt", "reviewed_at"]] },
        { name: "accounts", rows: await db.select().from(schema.accounts),
          cols: [["id", "id"], ["username", "username"], ["usernameNorm", "username_norm"], ["email", "email"], ["emailNorm", "email_norm"], ["displayName", "display_name"], ["passwordHash", "password_hash"], ["role", "role"], ["disabled", "disabled"], ["createdAt", "created_at"], ["lastLoginAt", "last_login_at"]] },
        { name: "sessions", rows: await db.select().from(schema.sessions),
          cols: [["tokenHash", "token_hash"], ["accountId", "account_id"], ["createdAt", "created_at"], ["expiresAt", "expires_at"]] },
        { name: "player_progress", rows: await db.select().from(schema.playerProgress),
          cols: [["accountId", "account_id"], ["json", "json"], ["jobsTotal", "jobs_total"], ["txnTotal", "txn_total"], ["updatedAt", "updated_at"]] },
        { name: "login_attempts", rows: await db.select().from(schema.loginAttempts),
          cols: [["id", "id"], ["usernameNorm", "username_norm"], ["ok", "ok"], ["createdAt", "created_at"]] },
        { name: "mp_rooms", rows: await db.select().from(schema.mpRooms),
          cols: [["code", "code"], ["hostPeerId", "host_peer_id"], ["hostName", "host_name"], ["createdAt", "created_at"], ["expiresAt", "expires_at"], ["closed", "closed"]] },
        { name: "mp_peers", rows: await db.select().from(schema.mpPeers),
          cols: [["roomCode", "room_code"], ["peerId", "peer_id"], ["name", "name"], ["role", "role"], ["secretHash", "secret_hash"], ["joinedAt", "joined_at"], ["lastSeen", "last_seen"]] },
        { name: "mp_signals", rows: await db.select().from(schema.mpSignals),
          cols: [["id", "id"], ["roomCode", "room_code"], ["fromPeer", "from_peer"], ["toPeer", "to_peer"], ["kind", "kind"], ["payload", "payload"], ["createdAt", "created_at"]] },
        { name: "app_settings", rows: await db.select().from(schema.appSettings),
          cols: [["key", "key"], ["value", "value"], ["updatedAt", "updated_at"], ["updatedBy", "updated_by"]] },
        { name: "player_sites", rows: await db.select().from(schema.playerSites),
          cols: [["domain", "domain"], ["ownerAccountId", "owner_account_id"], ["ownerName", "owner_name"], ["title", "title"], ["kind", "kind"], ["description", "description"], ["content", "content"], ["pricePaid", "price_paid"], ["status", "status"], ["createdAt", "created_at"], ["reviewedAt", "reviewed_at"], ["expiresAt", "expires_at"]] },
      ];
      const exportedAt = new Date().toISOString();
      const counts: Record<string, number> = {};
      const jsonTables: Record<string, Record<string, unknown>[]> = {};
      const sqlLines: string[] = [
        "-- 台灣實景散步 全部使用者資料備份（私人，絕不公開）",
        `-- exported_at: ${exportedAt}`,
        "-- 還原前先建好資料庫結構（drizzle migrations / database/postgres-init.sql），再執行本檔。",
        "-- 內含密碼雜湊與 session token 雜湊，只能私人保存，絕不公開。",
        "BEGIN TRANSACTION;",
      ];
      const sqlValue = (v: unknown): string =>
        v === null || v === undefined ? "NULL"
        : typeof v === "number" ? String(v)
        : `'${String(v).replace(/'/g, "''")}'`;
      let totalRows = 0;
      for (const t of tables) {
        counts[t.name] = t.rows.length;
        totalRows += t.rows.length;
        jsonTables[t.name] = t.rows.map((r) => {
          const out: Record<string, unknown> = {};
          for (const [camel, snake] of t.cols) out[snake] = r[camel] ?? null;
          return out;
        });
        const colList = t.cols.map(([, snake]) => snake).join(", ");
        for (const r of t.rows) {
          const vals = t.cols.map(([camel]) => sqlValue(r[camel])).join(", ");
          sqlLines.push(
            `INSERT OR REPLACE INTO ${t.name} (${colList}) VALUES (${vals});`);
        }
      }
      sqlLines.push("COMMIT;", "");
      return {
        ok: true, error: null, exportedAt, totalRows,
        json: JSON.stringify({
          game: "台灣實景散步",
          exported_at: exportedAt,
          private: true,
          note: "全部使用者資料備份，內含密碼雜湊與 session token 雜湊，只能私人保存，絕不公開。遊戲程式碼儲存庫不得放使用者資料。",
          counts,
          tables: jsonTables,
        }, null, 2),
        sql: sqlLines.join("\n"),
      };
    },
  }),

  /* ===== player virtual domains (game browser only) =====
     Bought with Capy TWD in the phone browser. A .capy domain exists
     only inside the game; it never registers a real domain and must
     not impersonate real brands, government or banks. New/edited
     sites stay pending until an admin approves them in the backend;
     only approved sites open for other players. */
  registerSite: defineAction({
    description:
      "Registers a player-bought virtual .capy domain for the in-game browser (pending admin review; never a real domain, no impersonation of brands/government/banks).",
    request: z.object({
      token: tokenField,
      domain: z.string().trim().toLowerCase().min(8).max(40),
      title: z.string().trim().min(1).max(40),
      kind: z.enum(["shop", "realestate", "furniture", "personal"]),
      description: z.string().trim().max(200).default(""),
      content: z.string().trim().max(1000).default(""),
    }),
    response: z.object({
      ok: z.boolean(), error: z.string().nullable(),
      domain: z.string().nullable(), price: z.number(),
      status: z.string().nullable(), expiresAt: z.number().nullable(),
      balance: z.number().nullable(),
    }),
    async handler(ctx, args) {
      const fail = (error: string) => ({
        ok: false, error, domain: null, price: 0, status: null,
        expiresAt: null, balance: null,
      });
      const account = await accountFromToken(ctx, args.token);
      if (!account) return fail("請先登入帳號再購買虛擬網址");
      const domain = args.domain.replace(/^www\./, "");
      if (!/^[a-z0-9][a-z0-9-]{2,29}\.capy$/.test(domain)) {
        return fail("虛擬網址格式：3–30字英文/數字/連字號 + .capy（例如 myshop.capy）");
      }
      const label = domain.slice(0, -5);
      const blocked = [
        "bank", "gov", "police", "taipei101", "google", "apple", "meta",
        "facebook", "instagram", "line", "youtube", "thsrc", "mrt",
        "7eleven", "familymart", "capyhome", "capyfurniture", "admin",
        "official", "support", "login", "pay", "wallet",
      ];
      const text = `${label} ${args.title}`.toLowerCase();
      if (blocked.some((w) => text.includes(w)) ||
          /銀行|政府|警察|官方|客服|登入|付款/.test(args.title)) {
        return fail("不可冒充現實品牌、政府、銀行或官方網站，請換一個名稱");
      }
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.playerSites)
        .where(eq(schema.playerSites.domain, domain)).limit(1);
      if (existing[0]) return fail("這個虛擬網址已被買走了，換一個吧");
      const mine = await db.select({ n: sql<number>`count(*)` })
        .from(schema.playerSites)
        .where(eq(schema.playerSites.ownerAccountId, account.id));
      if ((mine[0]?.n ?? 0) >= 5) return fail("每個帳號最多 5 個虛擬網址");
      const price = label.length <= 4 ? 50000 : label.length <= 6 ? 20000 : 8000;
      // Server-side charge: the price is deducted from the saved
      // bank balance here, never trusted to the client, so calling
      // this action directly cannot register a free domain.
      const prog = await loadProgressJson(ctx, account.id);
      if (!prog) {
        return fail("找不到帳號進度，請先進遊戲同步進度再購買");
      }
      const root = prog.json;
      const phone = asRecord(root.phone);
      root.phone = phone;
      const bank = clampMoney(phone.bank);
      if (bank < price) {
        return fail(`銀行餘額不足 ${price} 水豚台幣（目前 ${bank}），先去工作賺錢或等進度同步後再試`);
      }
      phone.bank = bank - price;
      const txns = Array.isArray(phone.txns) ? phone.txns : [];
      txns.unshift({
        id: `TXdomain${Date.now()}`, type: "domain",
        label: `買虛擬網址 · ${domain}`, amount: -price,
        method: "銀行扣款（伺服器）", t: Date.now(),
        bankAfter: phone.bank, cashAfter: clampMoney(root.cash),
      });
      phone.txns = txns.slice(0, 60);
      normalizeProgressMoney(root);
      await saveProgressJson(ctx, account.id, root);
      try {
        await db.insert(schema.playerSites).values({
        domain,
        ownerAccountId: account.id,
        ownerName: account.displayName,
        title: args.title,
        kind: args.kind,
        description: args.description,
        content: args.content,
        pricePaid: price,
        status: "pending",
        createdAt: Date.now(),
        reviewedAt: null,
          expiresAt: Date.now() + 365 * 24 * 60 * 60 * 1000,
        });
      } catch {
        // Registration raced/failed after charging: refund in full.
        phone.bank = clampMoney(phone.bank) + price;
        normalizeProgressMoney(root);
        await saveProgressJson(ctx, account.id, root);
        return fail("這個虛擬網址已被買走了，已全額退款");
      }
      ctx.invalidateQueries();
      return { ok: true, error: null, domain, price, status: "pending",
        expiresAt: Date.now() + 365 * 24 * 60 * 60 * 1000,
        balance: clampMoney(phone.bank) };
    },
  }),

  updateSite: defineAction({
    description:
      "Owner-only: edits a virtual site's title/description/content; the site returns to pending admin review.",
    request: z.object({
      token: tokenField,
      domain: z.string().trim().toLowerCase().min(8).max(40),
      title: z.string().trim().min(1).max(40),
      description: z.string().trim().max(200).default(""),
      content: z.string().trim().max(1000).default(""),
    }),
    response: z.object({ ok: z.boolean(), error: z.string().nullable() }),
    async handler(ctx, args) {
      const account = await accountFromToken(ctx, args.token);
      if (!account) return { ok: false, error: "請先登入帳號" };
      const blockedWords = [
        "bank", "gov", "police", "taipei101", "google", "apple", "meta",
        "facebook", "instagram", "line", "youtube", "thsrc", "mrt",
        "7eleven", "familymart", "capyhome", "capyfurniture", "admin",
        "official", "support", "login", "pay", "wallet",
      ];
      if (blockedWords.some((w) => args.title.toLowerCase().includes(w)) ||
          /銀行|政府|警察|官方|客服|登入|付款/.test(args.title)) {
        return { ok: false, error: "不可冒充現實品牌、政府、銀行或官方網站" };
      }
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.playerSites)
        .where(eq(schema.playerSites.domain, args.domain)).limit(1);
      const row = rows[0];
      if (!row) return { ok: false, error: "找不到這個虛擬網址" };
      if (row.ownerAccountId !== account.id) {
        return { ok: false, error: "這不是你的網站" };
      }
      await db.update(schema.playerSites).set({
        title: args.title, description: args.description,
        content: args.content, status: "pending", reviewedAt: null,
      }).where(eq(schema.playerSites.domain, args.domain));
      ctx.invalidateQueries();
      return { ok: true, error: null };
    },
  }),

  getSite: defineAction({
    description:
      "Opens a virtual .capy site in the game browser. Approved sites open for everyone; pending/rejected only for the owner or an admin.",
    request: z.object({
      token: tokenField,
      domain: z.string().trim().toLowerCase().min(8).max(40),
    }),
    response: z.object({
      ok: z.boolean(), error: z.string().nullable(),
      site: z.object({
        domain: z.string(), ownerName: z.string(), title: z.string(),
        kind: z.string(), description: z.string(), content: z.string(),
        status: z.string(), mine: z.boolean(),
        expiresAt: z.number().nullable(), expired: z.boolean(),
      }).nullable(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.playerSites)
        .where(eq(schema.playerSites.domain, args.domain)).limit(1);
      const row = rows[0];
      if (!row) {
        return { ok: false, error: "找不到這個虛擬網址（可能還沒人買，或是現實網址）", site: null };
      }
      const account = await accountFromToken(ctx, args.token);
      const mine = !!account && account.id === row.ownerAccountId;
      const admin = await canReview(ctx, args.token);
      if (row.status !== "approved" && !mine && !admin) {
        return { ok: false, error: "這個網站還在後台審核中，核准後才能開啟", site: null };
      }
      const expired = row.expiresAt !== null && row.expiresAt < Date.now();
      if (expired && !mine && !admin) {
        return { ok: false, error: "這個虛擬網址已到期，站主續費後才能再開啟", site: null };
      }
      return {
        ok: true, error: null,
        site: {
          domain: row.domain, ownerName: row.ownerName, title: row.title,
          kind: row.kind, description: row.description,
          content: row.content, status: row.status, mine,
          expiresAt: row.expiresAt, expired,
        },
      };
    },
  }),

  listSites: defineAction({
    description:
      "Lists approved player virtual sites plus the signed-in player's own sites (any status) for the game browser directory.",
    request: z.object({ token: tokenField }),
    response: z.object({
      items: z.array(z.object({
        domain: z.string(), ownerName: z.string(), title: z.string(),
        kind: z.string(), description: z.string(), status: z.string(),
        mine: z.boolean(), expiresAt: z.number().nullable(),
        expired: z.boolean(),
      })),
    }),
    async handler(ctx, args) {
      const account = await accountFromToken(ctx, args.token);
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.playerSites)
        .orderBy(desc(schema.playerSites.createdAt)).limit(200);
      return {
        items: rows
          .filter((r) => (r.status === "approved" &&
              (r.expiresAt === null || r.expiresAt >= Date.now())) ||
            (account && r.ownerAccountId === account.id))
          .slice(0, 60)
          .map((r) => ({
            domain: r.domain, ownerName: r.ownerName, title: r.title,
            kind: r.kind, description: r.description, status: r.status,
            mine: !!account && r.ownerAccountId === account.id,
            expiresAt: r.expiresAt,
            expired: r.expiresAt !== null && r.expiresAt < Date.now(),
          })),
      };
    },
  }),

  checkSite: defineAction({
    description:
      "Checks whether a virtual .capy domain can be bought at the in-game registrar url.gov.capy, and its yearly price in Capy TWD.",
    request: z.object({
      domain: z.string().trim().toLowerCase().min(3).max(40),
    }),
    response: z.object({
      ok: z.boolean(), available: z.boolean(),
      domain: z.string(), price: z.number(),
      reason: z.string().nullable(),
    }),
    async handler(ctx, args) {
      const domain = args.domain.replace(/^www\./, "");
      const done = (available: boolean, price: number,
        reason: string | null) => ({
        ok: true, available, domain, price, reason,
      });
      if (domain === "url.gov.capy" || domain === "gov.capy") {
        return done(false, 0, "這是遊戲官方網址註冊入口，不能購買");
      }
      if (!/^[a-z0-9][a-z0-9-]{2,29}\.capy$/.test(domain)) {
        return done(false, 0,
          "格式：3–30字英文/數字/連字號 + .capy（例如 myshop.capy）");
      }
      const label = domain.slice(0, -5);
      const blocked = [
        "bank", "gov", "police", "taipei101", "google", "apple", "meta",
        "facebook", "instagram", "line", "youtube", "thsrc", "mrt",
        "7eleven", "familymart", "capyhome", "capyfurniture", "admin",
        "official", "support", "login", "pay", "wallet",
      ];
      if (blocked.some((w) => label.includes(w))) {
        return done(false, 0, "不可冒充現實品牌、政府、銀行或官方網站");
      }
      const price = label.length <= 4 ? 50000
        : label.length <= 6 ? 20000 : 8000;
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.playerSites)
        .where(eq(schema.playerSites.domain, domain)).limit(1);
      if (existing[0]) return done(false, price, "這個虛擬網址已被買走了");
      return done(true, price, null);
    },
  }),

  renewSite: defineAction({
    description:
      "Owner-only: renews a virtual .capy domain for one more year at the same yearly price; an expired site becomes openable again after renewal (review status unchanged).",
    request: z.object({
      token: tokenField,
      domain: z.string().trim().toLowerCase().min(8).max(40),
    }),
    response: z.object({
      ok: z.boolean(), error: z.string().nullable(),
      price: z.number(), expiresAt: z.number().nullable(),
      balance: z.number().nullable(),
    }),
    async handler(ctx, args) {
      const fail = (error: string) => ({
        ok: false, error, price: 0, expiresAt: null, balance: null,
      });
      const account = await accountFromToken(ctx, args.token);
      if (!account) return fail("請先登入帳號再續費");
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.playerSites)
        .where(eq(schema.playerSites.domain, args.domain)).limit(1);
      const row = rows[0];
      if (!row) return fail("找不到這個虛擬網址");
      if (row.ownerAccountId !== account.id) return fail("這不是你的網站");
      const label = args.domain.slice(0, -5);
      const price = label.length <= 4 ? 50000
        : label.length <= 6 ? 20000 : 8000;
      // Server-side charge, same as registerSite.
      const prog = await loadProgressJson(ctx, account.id);
      if (!prog) return fail("找不到帳號進度，請先進遊戲同步進度再續費");
      const root = prog.json;
      const phone = asRecord(root.phone);
      root.phone = phone;
      const bank = clampMoney(phone.bank);
      if (bank < price) {
        return fail(`銀行餘額不足 ${price} 水豚台幣（目前 ${bank}），先去工作賺錢或等進度同步後再試`);
      }
      phone.bank = bank - price;
      const txns = Array.isArray(phone.txns) ? phone.txns : [];
      txns.unshift({
        id: `TXdomain${Date.now()}`, type: "domain",
        label: `虛擬網址續費 · ${args.domain}`, amount: -price,
        method: "銀行扣款（伺服器）", t: Date.now(),
        bankAfter: phone.bank, cashAfter: clampMoney(root.cash),
      });
      phone.txns = txns.slice(0, 60);
      normalizeProgressMoney(root);
      await saveProgressJson(ctx, account.id, root);
      const base = Math.max(Date.now(), row.expiresAt ?? 0);
      const expiresAt = base + 365 * 24 * 60 * 60 * 1000;
      await db.update(schema.playerSites)
        .set({ expiresAt, pricePaid: row.pricePaid + price })
        .where(eq(schema.playerSites.domain, args.domain));
      ctx.invalidateQueries();
      return { ok: true, error: null, price, expiresAt,
        balance: clampMoney(phone.bank) };
    },
  }),

  adminListSites: defineAction({
    description:
      "Admin-only: lists player virtual sites by review status for impersonation/fraud review.",
    request: z.object({
      token: tokenField,
      status: z.enum(["pending", "approved", "rejected", "all"]).default("pending"),
    }),
    response: z.object({
      ok: z.boolean(), error: z.string().nullable(),
      items: z.array(z.object({
        domain: z.string(), ownerName: z.string(), title: z.string(),
        kind: z.string(), description: z.string(), content: z.string(),
        pricePaid: z.number(), status: z.string(), createdAt: z.number(),
        expiresAt: z.number().nullable(),
      })),
    }),
    async handler(ctx, args) {
      if (!(await canReview(ctx, args.token))) {
        return { ok: false, error: "只有管理員可以審核虛擬網站", items: [] };
      }
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.playerSites)
        .where(args.status === "all"
          ? undefined
          : eq(schema.playerSites.status, args.status))
        .orderBy(desc(schema.playerSites.createdAt)).limit(100);
      return {
        ok: true, error: null,
        items: rows.map((r) => ({
          domain: r.domain, ownerName: r.ownerName, title: r.title,
          kind: r.kind, description: r.description, content: r.content,
          pricePaid: r.pricePaid, status: r.status,
          createdAt: r.createdAt, expiresAt: r.expiresAt,
        })),
      };
    },
  }),

  adminReviewSite: defineAction({
    description:
      "Admin-only: approves or rejects a player virtual site; approved sites open for every player in the game browser.",
    request: z.object({
      token: tokenField,
      domain: z.string().trim().toLowerCase().min(8).max(40),
      decision: z.enum(["approved", "rejected"]),
    }),
    response: z.object({ ok: z.boolean(), error: z.string().nullable() }),
    async handler(ctx, args) {
      if (!(await canReview(ctx, args.token))) {
        return { ok: false, error: "只有管理員可以審核虛擬網站" };
      }
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.playerSites)
        .where(eq(schema.playerSites.domain, args.domain)).limit(1);
      if (!rows[0]) return { ok: false, error: "找不到這個虛擬網址" };
      await db.update(schema.playerSites).set({
        status: args.decision, reviewedAt: Date.now(),
      }).where(eq(schema.playerSites.domain, args.domain));
      ctx.invalidateQueries();
      return { ok: true, error: null };
    },
  }),

  /* ===== multiplayer: local host + signaling only =====
     The room runs on the host's device (listen server / host peer);
     these actions only pair a room code and relay WebRTC
     offer/answer/ICE during connect. Realtime state is P2P. */
  mpCreateRoom: defineAction({
    description:
      "Creates a local-host multiplayer room code (signaling only; the game runs on the host's device, max 8 players).",
    request: z.object({
      token: tokenField,
      name: z.string().trim().max(24).default(""),
    }),
    response: z.object({
      ok: z.boolean(), error: z.string().nullable(),
      code: z.string().nullable(), peerId: z.string().nullable(),
      peerSecret: z.string().nullable(),
      name: z.string().nullable(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const now = Date.now();
      await db.delete(schema.mpRooms).where(lt(schema.mpRooms.expiresAt, now));
      await db.delete(schema.mpSignals)
        .where(lt(schema.mpSignals.createdAt, now - 2 * 60 * 60_000));
      await db.delete(schema.mpPeers)
        .where(lt(schema.mpPeers.joinedAt, now - 2 * 60 * 60_000));
      const recentRooms = await db.select({ n: sql<number>`count(*)` })
        .from(schema.mpRooms)
        .where(gte(schema.mpRooms.createdAt, now - 60 * 60_000));
      if ((recentRooms[0]?.n ?? 0) >= 120) {
        return { ok: false, error: "房間建立太頻繁，請稍後再試", code: null, peerId: null, peerSecret: null, name: null };
      }
      const account = await accountFromToken(ctx, args.token);
      const name = account?.displayName || args.name || "房主";
      const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
      let code = "";
      for (let attempt = 0; attempt < 12 && !code; attempt++) {
        const candidate = [...crypto.getRandomValues(new Uint8Array(6))]
          .map((b) => alphabet[b % alphabet.length]).join("");
        const existing = await db.select({ code: schema.mpRooms.code })
          .from(schema.mpRooms).where(eq(schema.mpRooms.code, candidate)).limit(1);
        if (existing.length === 0) code = candidate;
      }
      if (!code) {
        return { ok: false, error: "房間碼產生失敗，請再試一次", code: null, peerId: null, peerSecret: null, name: null };
      }
      const peerId = randomId("p");
      await db.insert(schema.mpRooms).values({
        code, hostPeerId: peerId, hostName: name,
        createdAt: now, expiresAt: now + 2 * 60 * 60_000, closed: 0,
      });
      const peerSecret = randomToken();
      await db.insert(schema.mpPeers).values({
        roomCode: code, peerId, name, role: "host",
        secretHash: await sha256Hex(peerSecret),
        joinedAt: now, lastSeen: now,
      });
      return { ok: true, error: null, code, peerId, peerSecret, name };
    },
  }),

  mpJoinRoom: defineAction({
    description:
      "Joins a local-host room by code for WebRTC signaling; returns the guest peer id and host peer id.",
    request: z.object({
      token: tokenField,
      code: z.string().trim().min(4).max(12),
      name: z.string().trim().max(24).default(""),
    }),
    response: z.object({
      ok: z.boolean(), error: z.string().nullable(),
      code: z.string().nullable(), peerId: z.string().nullable(),
      peerSecret: z.string().nullable(),
      hostPeerId: z.string().nullable(), hostName: z.string().nullable(),
      name: z.string().nullable(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const code = args.code.toUpperCase().replace(/[^A-Z0-9]/g, "");
      const fail = (error: string) => ({
        ok: false, error, code: null, peerId: null, peerSecret: null,
        hostPeerId: null, hostName: null, name: null,
      });
      const rooms = await db.select().from(schema.mpRooms)
        .where(eq(schema.mpRooms.code, code)).limit(1);
      const room = rooms[0];
      if (!room || room.closed === 1 || room.expiresAt < Date.now()) {
        // Slow down room-code guessing.
        await new Promise((r) => setTimeout(r, 350));
        return fail("找不到這個房間，房間碼可能打錯，或房主已離開/房間已過期");
      }
      const peers = await db.select({ n: sql<number>`count(*)` })
        .from(schema.mpPeers).where(eq(schema.mpPeers.roomCode, code));
      if ((peers[0]?.n ?? 0) >= 8) return fail("房間已滿（最多 8 人）");
      const account = await accountFromToken(ctx, args.token);
      const name = account?.displayName || args.name || "訪客玩家";
      const peerId = randomId("p");
      const now = Date.now();
      const peerSecret = randomToken();
      await db.insert(schema.mpPeers).values({
        roomCode: code, peerId, name, role: "guest",
        secretHash: await sha256Hex(peerSecret),
        joinedAt: now, lastSeen: now,
      });
      return {
        ok: true, error: null, code, peerId, peerSecret,
        hostPeerId: room.hostPeerId, hostName: room.hostName, name,
      };
    },
  }),

  mpSignal: defineAction({
    description:
      "Relays one WebRTC signaling message (offer/answer/ICE) between two peers in a room during connect.",
    request: z.object({
      code: z.string().trim().min(4).max(12),
      fromPeer: z.string().min(1).max(40),
      peerSecret: z.string().min(1).max(200),
      toPeer: z.string().min(1).max(40),
      kind: z.enum(["offer", "answer", "ice"]),
      payload: z.string().min(1).max(16_384),
    }),
    response: z.object({ ok: z.boolean(), error: z.string().nullable() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const code = args.code.toUpperCase();
      const members = await db.select({ peerId: schema.mpPeers.peerId })
        .from(schema.mpPeers)
        .where(eq(schema.mpPeers.roomCode, code));
      const ids = new Set(members.map((m) => m.peerId));
      if (!ids.has(args.fromPeer) || !ids.has(args.toPeer)) {
        return { ok: false, error: "不在這個房間裡" };
      }
      if (!(await verifyPeer(ctx, code, args.fromPeer, args.peerSecret))) {
        return { ok: false, error: "身分驗證失敗" };
      }
      const recent = await db.select({ n: sql<number>`count(*)` })
        .from(schema.mpSignals)
        .where(and(eq(schema.mpSignals.roomCode, code),
          gte(schema.mpSignals.createdAt, Date.now() - 60_000)));
      if ((recent[0]?.n ?? 0) >= 600) {
        return { ok: false, error: "信令太頻繁，請稍後再試" };
      }
      await db.insert(schema.mpSignals).values({
        roomCode: code, fromPeer: args.fromPeer, toPeer: args.toPeer,
        kind: args.kind, payload: args.payload, createdAt: Date.now(),
      });
      return { ok: true, error: null };
    },
  }),

  mpPoll: defineAction({
    description:
      "Polls pending WebRTC signals for one peer plus the room roster and closed state (signaling only, no game state).",
    request: z.object({
      code: z.string().trim().min(4).max(12),
      peerId: z.string().min(1).max(40),
      peerSecret: z.string().min(1).max(200),
      sinceId: z.number().int().min(0).default(0),
    }),
    response: z.object({
      ok: z.boolean(), error: z.string().nullable(), closed: z.boolean(),
      signals: z.array(z.object({
        id: z.number(), fromPeer: z.string(),
        kind: z.enum(["offer", "answer", "ice"]), payload: z.string(),
      })),
      peers: z.array(z.object({
        name: z.string(), role: z.enum(["host", "guest"]),
      })),
      lastId: z.number(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const code = args.code.toUpperCase();
      const rooms = await db.select().from(schema.mpRooms)
        .where(eq(schema.mpRooms.code, code)).limit(1);
      const room = rooms[0];
      if (!room) {
        return {
          ok: false, error: "房間不存在或已結束", closed: true,
          signals: [], peers: [], lastId: args.sinceId,
        };
      }
      if (!(await verifyPeer(ctx, code, args.peerId, args.peerSecret))) {
        return {
          ok: false, error: "身分驗證失敗", closed: false,
          signals: [], peers: [], lastId: args.sinceId,
        };
      }
      await db.update(schema.mpPeers).set({ lastSeen: Date.now() })
        .where(and(eq(schema.mpPeers.roomCode, code),
          eq(schema.mpPeers.peerId, args.peerId)));
      const signals = await db.select().from(schema.mpSignals)
        .where(and(
          eq(schema.mpSignals.roomCode, code),
          eq(schema.mpSignals.toPeer, args.peerId),
          gt(schema.mpSignals.id, args.sinceId),
        ))
        .orderBy(schema.mpSignals.id)
        .limit(50);
      const peers = await db.select({
        name: schema.mpPeers.name, role: schema.mpPeers.role,
      }).from(schema.mpPeers)
        .where(eq(schema.mpPeers.roomCode, code))
        .orderBy(schema.mpPeers.joinedAt);
      return {
        ok: true, error: null,
        closed: room.closed === 1 || room.expiresAt < Date.now(),
        signals: signals.map((s) => ({
          id: s.id, fromPeer: s.fromPeer, kind: s.kind, payload: s.payload,
        })),
        peers,
        lastId: signals.length
          ? (signals[signals.length - 1]?.id ?? args.sinceId)
          : args.sinceId,
      };
    },
  }),

  mpLeave: defineAction({
    description:
      "Leaves a multiplayer room; when the host leaves the room closes for everyone.",
    request: z.object({
      code: z.string().trim().min(4).max(12),
      peerId: z.string().min(1).max(40),
      peerSecret: z.string().min(1).max(200),
    }),
    response: z.object({ ok: z.boolean(), closedRoom: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const code = args.code.toUpperCase();
      const rooms = await db.select().from(schema.mpRooms)
        .where(eq(schema.mpRooms.code, code)).limit(1);
      const room = rooms[0];
      if (!room) return { ok: true, closedRoom: true };
      if (!(await verifyPeer(ctx, code, args.peerId, args.peerSecret))) {
        return { ok: false, closedRoom: false };
      }
      if (room.hostPeerId === args.peerId) {
        await db.update(schema.mpRooms).set({ closed: 1 })
          .where(eq(schema.mpRooms.code, code));
        await db.delete(schema.mpPeers).where(eq(schema.mpPeers.roomCode, code));
        await db.delete(schema.mpSignals).where(eq(schema.mpSignals.roomCode, code));
        return { ok: true, closedRoom: true };
      }
      await db.delete(schema.mpPeers).where(and(
        eq(schema.mpPeers.roomCode, code),
        eq(schema.mpPeers.peerId, args.peerId),
      ));
      return { ok: true, closedRoom: false };
    },
  }),

  getDockerPackStatus: defineAction({
    description:
      "Returns whether the game website hosting pack (Go + PostgreSQL/Docker) download is public (default: not public, admin-only) and whether the caller is an admin.",
    request: z.object({ token: tokenField }),
    response: z.object({ public: z.boolean(), isAdmin: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.appSettings)
        .where(eq(schema.appSettings.key, "docker_pack_public")).limit(1);
      return {
        public: rows[0]?.value === "1",
        isAdmin: (await adminFromToken(ctx, args.token)) !== null,
      };
    },
  }),

  adminSetDockerPublic: defineAction({
    description:
      "Admin-only: toggles whether general players may download the Docker self-host pack; stored server-side and effective immediately.",
    request: z.object({ token: tokenField, public: z.boolean() }),
    response: z.object({
      ok: z.boolean(), error: z.string().nullable(), public: z.boolean(),
    }),
    async handler(ctx, args) {
      const admin = await adminFromToken(ctx, args.token);
      if (!admin) {
        return { ok: false, error: "只有管理員可以切換公開狀態", public: false };
      }
      const db = ctx.db<typeof schema>();
      const value = args.public ? "1" : "0";
      await db.insert(schema.appSettings).values({
        key: "docker_pack_public", value,
        updatedAt: Date.now(), updatedBy: admin.username,
      }).onConflictDoUpdate({
        target: schema.appSettings.key,
        set: { value, updatedAt: Date.now(), updatedBy: admin.username },
      });
      ctx.invalidateQueries();
      return { ok: true, error: null, public: args.public };
    },
  }),

  getDockerPackFiles: defineAction({
    description:
      "Returns the game website hosting pack files (player .capy sites, catalog API, review, backup) only to an admin session, or to anyone after an admin makes the pack public.",
    request: z.object({ token: tokenField }),
    response: z.object({
      ok: z.boolean(), error: z.string().nullable(), public: z.boolean(),
      files: z.array(z.object({ path: z.string(), content: z.string() })),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.appSettings)
        .where(eq(schema.appSettings.key, "docker_pack_public")).limit(1);
      const isPublic = rows[0]?.value === "1";
      const admin = await adminFromToken(ctx, args.token);
      if (!isPublic && !admin) {
        return {
          ok: false, error: "架網站包尚未公開", public: false, files: [],
        };
      }
      return { ok: true, error: null, public: isPublic, files: DOCKER_PACK_FILES };
    },
  }),
} satisfies ActionsModule;
