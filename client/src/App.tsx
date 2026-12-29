import { memo, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { api, type ApiResponse } from "./api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";

const FIELDS = actionFields<typeof Actions>();
import bodyHtml from "./game/body";
import { initThree } from "./game/three.js";
import { startGame } from "./game/game.js";
import "./game/game.css";
import { buildDockerPackZip, downloadBlob, type PackFile } from "./dockerPack";

type Contrib = ApiResponse<typeof api, "listContributions">["items"][number];
type StatusFilter = "pending" | "approved" | "all";

declare global {
  interface Window {
    __approvedTenants?: Record<string, string>;
    __approvedB1Shop?: string;
    __contribBridge?: {
      submit: (rec: Record<string, string>) => Promise<{ ok: boolean; error?: string | null }>;
      refresh: () => void;
    };
    __taipei101Started?: boolean;
    __contribUiBound?: boolean;
    __accountState?: { username: string; displayName: string; role: string } | null;
    __accountBridge?: { open: (view: "account" | "admin") => void };
    __grantBridge?: {
      claim: (dest: "bank" | "post") => Promise<{
        ok: boolean; error: string | null; amount: number; net: number;
        debtPaid: number; balance: number; ownerGrant: boolean;
      } | null>;
    };
    __progressBridge?: {
      snapshot: () => Record<string, unknown>;
      hasGuestProgress: () => boolean;
      apply: (p: Record<string, unknown>) => boolean;
    };
    __siteBridge?: {
      register: (a: { domain: string; title: string; kind: string;
        description: string; content: string }) =>
        Promise<{ ok: boolean; error?: string | null; price?: number;
          balance?: number | null }>;
      update: (a: { domain: string; title: string;
        description: string; content: string }) =>
        Promise<{ ok: boolean; error?: string | null }>;
      get: (domain: string) => Promise<{ ok: boolean;
        error?: string | null; site?: Record<string, unknown> | null }>;
      list: () => Promise<{ items: Record<string, unknown>[] }>;
      check: (domain: string) => Promise<{ ok: boolean;
        available: boolean; domain: string; price: number;
        reason?: string | null }>;
      renew: (domain: string) => Promise<{ ok: boolean;
        error?: string | null; price?: number;
        expiresAt?: number | null; balance?: number | null }>;
    };
    __mpBridge?: {
      localState: (id: string, name: string) => Record<string, unknown>;
      setPeers: (list: Record<string, unknown>[]) => void;
      clear: () => void;
    };
  }
}

const SESSION_KEY = "taipei101-session-v1";
function getToken(): string {
  try { return localStorage.getItem(SESSION_KEY) ?? ""; } catch { return ""; }
}
function setToken(token: string | null) {
  try {
    if (token) localStorage.setItem(SESSION_KEY, token);
    else localStorage.removeItem(SESSION_KEY);
  } catch { /* private mode: session lasts for this page only */ }
}

// The contribution form is wired here, in the shell, NOT at the end of the
// 4,800-line game script: if 3D init is slow or throws, the button must
// still open the form and submit. Capture-phase + stopPropagation keeps
// the game's own (duplicate) handlers from double-submitting, and keeps
// WASD/Space/Enter typed into the form from driving the game.
function bindContribUi(refresh: () => void) {
  if (window.__contribUiBound) return;
  window.__contribUiBound = true;
  const drafts: { record: Record<string, string>; sent: boolean }[] = [];
  let submitting = false;
  const $ = (id: string) => document.getElementById(id);
  const val = (id: string, max: number) =>
    (($ (id) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null)?.value ?? "")
      .trim()
      .slice(0, max);
  const setStatus = (msg: string, ok: boolean) => {
    const el = $("contribStatus");
    if (!el) return;
    el.textContent = msg;
    el.className = ok ? "ok" : "err";
  };
  const renderDrafts = () => {
    const el = $("contribList");
    if (!el) return;
    el.textContent = "";
    if (!drafts.length) return;
    const head = document.createElement("b");
    head.textContent = "我這次的貢獻";
    el.appendChild(head);
    for (const { record: d, sent } of drafts) {
      const div = document.createElement("div");
      div.className = "draft";
      div.textContent = sent
        ? `${d.floor} · ${d.name}${d.position ? `（${d.position}）` : ""} · 已送出，待審核（pending）`
        : `${d.floor} · ${d.name}${d.position ? `（${d.position}）` : ""} · 尚未送出（本機草稿）`;
      el.appendChild(div);
    }
  };
  const openPanel = () => {
    const panel = $("contribPanel");
    if (!panel) return;
    panel.classList.add("show");
    panel.scrollTop = 0;
    $("contribOpenBtn")?.setAttribute("aria-expanded", "true");
    renderDrafts();
    refresh();
  };
  const closePanel = () => {
    $("contribPanel")?.classList.remove("show");
    $("contribOpenBtn")?.setAttribute("aria-expanded", "false");
  };
  const submit = async () => {
    if (submitting) return;
    const floor = val("cbFloor", 12);
    const name = val("cbName", 60);
    if (!floor || !name) {
      setStatus("請先填「樓層」和「名稱」，再送出貢獻。", false);
      ($(floor ? "cbName" : "cbFloor") as HTMLInputElement | null)?.focus();
      return;
    }
    const typeRaw = val("cbType", 20);
    const type = (["office", "shop", "restaurant", "facility", "other"].includes(typeRaw)
      ? typeRaw
      : "other") as "office" | "shop" | "restaurant" | "facility" | "other";
    const record: Record<string, string> = {
      id: "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      country_id: "tw",
      region_id: "taipei-city",
      city_id: "taipei",
      district_id: "xinyi",
      place_id: (window as unknown as { __placeBridge?: { current: () => string } })
        .__placeBridge?.current() ?? "taipei101",
      area_id: type === "office" ? "office-tower" : "mall",
      level_id: floor.toLowerCase().replace(/f$/, ""),
      unit_id: "",
      floor,
      type,
      name,
      position: val("cbPosition", 80),
      products_or_services: val("cbProducts", 120),
      source_url: val("cbSource", 300),
      notes: val("cbNotes", 300),
      contributor: window.__accountState?.displayName || val("cbContributor", 30) || "訪客",
      status: "pending",
      created_at: new Date().toISOString(),
    };
    submitting = true;
    const btn = $("cbSave") as HTMLButtonElement | null;
    if (btn) {
      btn.disabled = true;
      btn.textContent = "送出中…";
    }
    setStatus("正在送出貢獻到伺服器…", true);
    try {
      const r = await api.submitContribution({
        country_id: record.country_id ?? "tw",
        region_id: record.region_id ?? "taipei-city",
        city_id: record.city_id ?? "taipei",
        district_id: record.district_id ?? "xinyi",
        place_id: (record.place_id ?? "taipei101") as
          | "taipei101" | "taipei-main-station" | "thsr-taichung-station"
          | "thsr-changhua-station" | "changhua-station" | "huatan-station"
          | "huatan-township" | "changhua-city",
        area_id: record.area_id ?? "",
        level_id: record.level_id ?? "",
        unit_id: "",
        floor,
        type,
        name,
        position: record.position ?? "",
        products_or_services: record.products_or_services ?? "",
        source_url: record.source_url ?? "",
        notes: record.notes ?? "",
        contributor: record.contributor ?? "",
        token: getToken(),
      });
      if (r.ok) {
        drafts.push({ record, sent: true });
        renderDrafts();
        setStatus("已送出並儲存（待審核）· 管理員核准後才會換上真實名稱", true);
        refresh();
      } else {
        drafts.push({ record, sent: false });
        renderDrafts();
        setStatus(`送出失敗：${r.error ?? "請稍後再試"}（草稿還在，可複製 JSON）`, false);
      }
    } catch {
      drafts.push({ record, sent: false });
      renderDrafts();
      setStatus("送出失敗，草稿還在，可複製 JSON 保存", false);
    } finally {
      submitting = false;
      if (btn) {
        btn.disabled = false;
        btn.textContent = "送出貢獻（存伺服器）";
      }
    }
  };
  document.addEventListener(
    "click",
    (e) => {
      const t = e.target as HTMLElement | null;
      const hit = t?.closest?.(
        "#contribOpenBtn,#cbClose,#cbSave,#cbCopy,#cbDownload",
      ) as HTMLElement | null;
      if (!hit) return;
      e.preventDefault();
      e.stopPropagation();
      if (hit.id === "contribOpenBtn") openPanel();
      else if (hit.id === "cbClose") closePanel();
      else if (hit.id === "cbSave") void submit();
      else if (hit.id === "cbCopy") {
        if (!drafts.length) return setStatus("還沒有草稿，先填一份送出或存起來", false);
        const text = JSON.stringify(drafts.map((d) => d.record), null, 2);
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(text).then(
            () => setStatus("貢獻 JSON 已複製", true),
            () => setStatus("複製失敗，請用下載 JSON", false),
          );
        } else setStatus("這個瀏覽器不能直接複製，請用下載 JSON", false);
      } else if (hit.id === "cbDownload") {
        if (!drafts.length) return setStatus("還沒有草稿，先填一份送出或存起來", false);
        const blob = new Blob([JSON.stringify(drafts.map((d) => d.record), null, 2)], {
          type: "application/json",
        });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "taipei101-contributions.json";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        setStatus("已下載貢獻 JSON", true);
      }
    },
    true,
  );
  document.addEventListener(
    "keydown",
    (e) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest?.("#contribPanel")) {
        e.stopPropagation();
        if (e.key === "Escape") closePanel();
      }
    },
    true,
  );
}

const PAGE_SIZE = 10;

// Memoised so contribution-list refreshes never re-render (and reset)
// the imperative game DOM, which would close panels and orphan the
// game's event listeners.
const GameStage = memo(function GameStage() {
  return <div dangerouslySetInnerHTML={{ __html: bodyHtml }} />;
});

function ServerContribPanel({ refreshTick }: { refreshTick: number }) {
  const [status, setStatus] = useState<StatusFilter>("pending");
  const [page, setPage] = useState(0);
  const [items, setItems] = useState<Contrib[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await api.listContributions({ status, page, pageSize: PAGE_SIZE, token: getToken() });
      setItems(r.items);
      setTotal(r.total);
      setHasMore(r.hasMore);
      setIsOwner(r.isOwner);
      if (!r.isOwner && status !== "approved") setStatus("approved");
    } catch {
      setMsg("讀取貢獻清單失敗，請稍後再試");
    }
  }, [status, page]);

  useEffect(() => {
    void load();
  }, [load, refreshTick]);

  const review = async (id: string, decision: "approved" | "rejected") => {
    setBusy(true);
    try {
      const r = await api.reviewContribution({ id, decision, token: getToken() });
      setMsg(r.ok ? (decision === "approved" ? "已核准，重新整理後招牌會換上真實名稱" : "已拒絕") : (r.error ?? "審核失敗"));
      await load();
    } catch {
      setMsg("審核失敗，請稍後再試");
    } finally {
      setBusy(false);
    }
  };

  const exportJson = async () => {
    setBusy(true);
    setMsg("匯出中（分頁讀取）…");
    try {
      const all: Contrib[] = [];
      for (let p = 0; ; p++) {
        const r = await api.exportContributionsPage({ status: "all", page: p, pageSize: 100, token: getToken() });
        all.push(...r.items);
        if (!r.hasMore) break;
      }
      const blob = new Blob([JSON.stringify(all, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "taipei101-contributions.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      setMsg(`已匯出 ${all.length} 筆貢獻 JSON`);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "匯出失敗");
    } finally {
      setBusy(false);
    }
  };

  const btn: React.CSSProperties = {
    border: "1px solid rgba(255,255,255,.35)", borderRadius: 999, padding: "7px 13px",
    background: "rgba(255,255,255,.12)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer",
  };
  const btnOn: React.CSSProperties = { ...btn, background: "#f2c94c", color: "#3a2a10", borderColor: "transparent" };

  return (
    <div style={{ marginTop: 18, borderTop: "1px solid rgba(255,255,255,.25)", paddingTop: 12, fontSize: 13.5, lineHeight: 1.55 }}>
      <b style={{ color: "#ffe9bb" }}>伺服器上的貢獻（JSON 儲存）</b>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, margin: "8px 0" }}>
        {([["pending", "待審核"], ["approved", "已核准"], ["all", "全部"]] as [StatusFilter, string][]).map(([s, label]) => (
          <button key={s} type="button" style={status === s ? btnOn : btn}
            onClick={() => { setStatus(s); setPage(0); }}>{label}</button>
        ))}
        <button type="button" style={btn} disabled={busy} onClick={() => void load()}>重新整理</button>
        {isOwner && (
          <button type="button" style={btn} disabled={busy} onClick={() => void exportJson()}>匯出全部 JSON</button>
        )}
      </div>
      <div style={{ color: "#cfe3ea" }}>共 {total} 筆 · 第 {page + 1} 頁（每頁 {PAGE_SIZE} 筆，分頁讀取）{isOwner ? " · 你是管理員，可審核" : ""}</div>
      {items.length === 0 && <div style={{ color: "#cfe3ea", marginTop: 6 }}>目前沒有{status === "pending" ? "待審核" : status === "approved" ? "已核准" : ""}的貢獻。</div>}
      {items.map((c) => (
        <div key={c.id} style={{ background: "rgba(255,255,255,.07)", borderRadius: 10, padding: "8px 11px", marginTop: 8 }}>
          <div><b>{c.floor} · {c.name}</b>{c.position ? `（${c.position}）` : ""} · {c.status === "pending" ? "待審核" : c.status === "approved" ? "已核准" : "已拒絕"}</div>
          {c.products_or_services && <div style={{ color: "#cfe3ea" }}>{c.products_or_services}</div>}
          <div style={{ color: "#9fc0cc", fontSize: 12 }}>
            {c.place_id} · {c.type}{c.contributor ? ` · ${c.contributor}` : ""} · {new Date(c.created_at).toLocaleString("zh-TW")}
          </div>
          {c.source_url && (
            <a href={c.source_url} target="_blank" rel="noreferrer" style={{ color: "#ffd98a", fontSize: 12, wordBreak: "break-all" }}>{c.source_url}</a>
          )}
          {isOwner && c.status === "pending" && (
            <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
              <button type="button" style={btnOn} disabled={busy} onClick={() => void review(c.id, "approved")}>核准</button>
              <button type="button" style={btn} disabled={busy} onClick={() => void review(c.id, "rejected")}>拒絕</button>
            </div>
          )}
        </div>
      ))}
      <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
        <button type="button" style={btn} disabled={page === 0} onClick={() => setPage(page - 1)}>上一頁</button>
        <button type="button" style={btn} disabled={!hasMore} onClick={() => setPage(page + 1)}>下一頁</button>
      </div>
      {msg && <div role="status" style={{ marginTop: 8, color: "#ffd98a" }}>{msg}</div>}
    </div>
  );
}

export function App() {
  const [portalEl, setPortalEl] = useState<HTMLElement | null>(null);
  const [topBtnsEl, setTopBtnsEl] = useState<HTMLElement | null>(null);
  const [startEl, setStartEl] = useState<HTMLElement | null>(null);
  const [stageEl, setStageEl] = useState<HTMLElement | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const startedRef = useRef(false);

  useEffect(() => {
    // Guard per DOM node: a remount replaces the stage element and its
    // listeners, so the game must start again on the new node.
    const stage = document.getElementById("stage");
    if (!stage || stage.dataset.started === "1") return;
    stage.dataset.started = "1";
    startedRef.current = true;

    window.__contribBridge = {
      submit: async (rec) => {
        const r = await api.submitContribution({
          country_id: rec.country_id ?? "tw",
          region_id: rec.region_id ?? "taipei-city",
          city_id: rec.city_id ?? "taipei",
          district_id: rec.district_id ?? "xinyi",
          place_id: ([
            "taipei101", "taipei-main-station", "thsr-taichung-station",
            "thsr-changhua-station", "changhua-station", "huatan-station",
            "huatan-township", "changhua-city",
          ].includes(rec.place_id ?? "") ? rec.place_id : "taipei101") as
            | "taipei101" | "taipei-main-station" | "thsr-taichung-station"
            | "thsr-changhua-station" | "changhua-station" | "huatan-station"
            | "huatan-township" | "changhua-city",
          area_id: rec.area_id ?? "",
          level_id: rec.level_id ?? "",
          unit_id: rec.unit_id ?? "",
          floor: rec.floor ?? "",
          type: (["office", "shop", "restaurant", "facility", "other"].includes(rec.type ?? "")
            ? rec.type
            : "other") as "office" | "shop" | "restaurant" | "facility" | "other",
          name: rec.name ?? "",
          position: rec.position ?? "",
          products_or_services: rec.products_or_services ?? "",
          source_url: rec.source_url ?? "",
          notes: rec.notes ?? "",
          contributor: window.__accountState?.displayName || rec.contributor || "訪客",
          token: getToken(),
        });
        return { ok: r.ok, error: r.error };
      },
      refresh: () => setRefreshTick((t) => t + 1),
    };

    window.__siteBridge = {
      register: async (a) => {
        const r = await api.registerSite({
          token: getToken(), domain: a.domain, title: a.title,
          kind: (["shop", "realestate", "furniture", "personal"]
            .includes(a.kind) ? a.kind : "personal") as
            "shop" | "realestate" | "furniture" | "personal",
          description: a.description, content: a.content,
        });
        return { ok: r.ok, error: r.error, price: r.price, balance: r.balance };
      },
      update: async (a) => {
        const r = await api.updateSite({
          token: getToken(), domain: a.domain, title: a.title,
          description: a.description, content: a.content,
        });
        return { ok: r.ok, error: r.error };
      },
      get: async (domain) => {
        const r = await api.getSite({ token: getToken(), domain });
        return { ok: r.ok, error: r.error,
          site: r.site as Record<string, unknown> | null };
      },
      list: async () => {
        const r = await api.listSites({ token: getToken() });
        return { items: r.items as Record<string, unknown>[] };
      },
      check: async (domain) => {
        const r = await api.checkSite({ domain });
        return { ok: r.ok, available: r.available, domain: r.domain,
          price: r.price, reason: r.reason };
      },
      renew: async (domain) => {
        const r = await api.renewSite({ token: getToken(), domain });
        return { ok: r.ok, error: r.error, price: r.price,
          expiresAt: r.expiresAt, balance: r.balance };
      },
    };

    // Bind the contribution form before starting the 3D game so the
    // button works even while the scene is still initialising.
    bindContribUi(() => setRefreshTick((t) => t + 1));

    const inject = () => {
      try {
        initThree();
        startGame();
      } catch (e) {
        const b = document.getElementById("errBox");
        if (b) {
          b.style.display = "block";
          b.textContent = "載入時出了點問題，請重新整理再試一次。(" + (e instanceof Error ? e.message : "error") + ")";
        }
      }
      const sub = document.getElementById("locSub");
      if (sub) sub.textContent = "信義區 · 松智路側";
      setPortalEl(document.getElementById("serverContrib"));
      setTopBtnsEl(document.getElementById("topBtns"));
      setStartEl(document.getElementById("startCard"));
      // Account/admin panels live inside #stage so they rotate with
      // the in-page landscape mode instead of staying portrait.
      let acctRoot = document.getElementById("accountRoot");
      if (!acctRoot) {
        acctRoot = document.createElement("div");
        acctRoot.id = "accountRoot";
        stage.appendChild(acctRoot);
      }
      setStageEl(acctRoot);
    };

    // Start immediately; approved names are read lazily by the game when
    // a floor loads, so this fetch never blocks play.
    inject();
    void api.listApproved({ place_id: "taipei101" })
      .then((r) => {
        window.__approvedTenants = r.tenants;
        if (r.b1Shop) window.__approvedB1Shop = r.b1Shop;
      })
      .catch(() => undefined);
  }, []);

  return (
    <>
      <GameStage />
      {portalEl && createPortal(<ServerContribPanel refreshTick={refreshTick} />, portalEl)}
      <AccountUi topBtnsEl={topBtnsEl} startEl={startEl} stageEl={stageEl} />
      <MultiplayerUi topBtnsEl={topBtnsEl} startEl={startEl} stageEl={stageEl} />
    </>
  );
}

/* ================= accounts + admin =================
   Identity lives on the server: the client only holds the session
   token and asks `me` who it is. The 後台 button renders only for
   role=admin accounts, and every admin action re-checks the role
   server-side, so hiding the button is never the security boundary. */
type Account = NonNullable<ApiResponse<typeof api, "me">["account"]>;
type Prog = { [k: string]: unknown };
const asObj = (v: unknown): Prog =>
  v && typeof v === "object" && !Array.isArray(v) ? (v as Prog) : {};
const asNum = (v: unknown, fallback = 0): number =>
  typeof v === "number" && Number.isFinite(v) ? v : fallback;

function mergeProgress(guest: Prog, account: Prog): Prog {
  const gAdv = asObj(guest.adv), aAdv = asObj(account.adv);
  const gPhone = asObj(guest.phone), aPhone = asObj(account.phone);
  const union = (a: unknown, b: unknown): Prog => ({ ...asObj(a), ...asObj(b) });
  const maxKeys = (a: unknown, b: unknown): Prog => {
    const out: Prog = { ...asObj(a) };
    for (const [k, v] of Object.entries(asObj(b))) {
      out[k] = Math.max(asNum(out[k]), asNum(v));
    }
    return out;
  };
  const txnMap = new Map<string, unknown>();
  for (const t of [...(Array.isArray(aPhone.txns) ? aPhone.txns : []),
                   ...(Array.isArray(gPhone.txns) ? gPhone.txns : [])]) {
    const id = String(asObj(t).id ?? Math.random());
    if (!txnMap.has(id)) txnMap.set(id, t);
  }
  const txns = [...txnMap.values()]
    .sort((x, y) => asNum(asObj(y).t) - asNum(asObj(x).t)).slice(0, 60);
  const invMap = new Map<string, Prog>();
  for (const it of [...(Array.isArray(account.inventory) ? account.inventory : []),
                    ...(Array.isArray(guest.inventory) ? guest.inventory : [])]) {
    const item = asObj(it);
    const name = String(item.name ?? "");
    const prev = invMap.get(name);
    if (!prev || asNum(item.count) > asNum(prev.count)) invMap.set(name, item);
  }
  const gJobs = asObj(gPhone.jobs), aJobs = asObj(aPhone.jobs);
  const mergeMoney = (a: number, b: number) =>
    a < 0 || b < 0 ? Math.min(a, b) : Math.max(a, b);
  return {
    ...account,
    cash: mergeMoney(asNum(guest.cash), asNum(account.cash)),
    satiety: Math.max(asNum(guest.satiety, 75), asNum(account.satiety, 75)),
    inventory: [...invMap.values()],
    adv: {
      stamps: union(aAdv.stamps, gAdv.stamps),
      badges: union(aAdv.badges, gAdv.badges),
      visited: union(aAdv.visited, gAdv.visited),
      foods: union(aAdv.foods, gAdv.foods),
      orangesGot: union(aAdv.orangesGot, gAdv.orangesGot),
      stats: maxKeys(aAdv.stats, gAdv.stats),
    },
    phone: {
      ...aPhone,
      bank: mergeMoney(asNum(gPhone.bank), asNum(aPhone.bank)),
      post: mergeMoney(asNum(gPhone.post), asNum(aPhone.post)),
      capycash: mergeMoney(asNum(gPhone.capycash), asNum(aPhone.capycash)),
      debt: Math.max(asNum(gPhone.debt), asNum(aPhone.debt)),
      txns,
      pendingFine: Math.max(asNum(gPhone.pendingFine), asNum(aPhone.pendingFine)),
      jobs: {
        done: Math.max(asNum(gJobs.done), asNum(aJobs.done)),
        earned: Math.max(asNum(gJobs.earned), asNum(aJobs.earned)),
        ratingSum: Math.max(asNum(gJobs.ratingSum), asNum(aJobs.ratingSum)),
        ratingCount: Math.max(asNum(gJobs.ratingCount), asNum(aJobs.ratingCount)),
        byType: maxKeys(aJobs.byType, gJobs.byType),
      },
    },
    pos: account.pos ?? guest.pos,
  };
}

function AccountUi({ topBtnsEl, startEl, stageEl }: {
  topBtnsEl: HTMLElement | null;
  startEl: HTMLElement | null;
  stageEl: HTMLElement | null;
}) {
  const [account, setAccount] = useState<Account | null>(null);
  const [isSpaceOwner, setIsSpaceOwner] = useState(false);
  const [view, setView] = useState<null | "account" | "admin">(null);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [newDisplayName, setNewDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [mergePrompt, setMergePrompt] = useState<Prog | null>(null);
  const [syncMsg, setSyncMsg] = useState("");
  const [packPublic, setPackPublic] = useState<boolean | null>(null);
  const accountRef = useRef<Account | null>(null);
  const mergeRef = useRef<Prog | null>(null);
  const lastHashRef = useRef("");
  accountRef.current = account;
  mergeRef.current = mergePrompt;

  const applyAccount = useCallback((a: Account | null, owner: boolean) => {
    setAccount(a);
    setIsSpaceOwner(owner);
    window.__accountState = a
      ? { username: a.username, displayName: a.displayName, role: a.role }
      : null;
    if (a) { setNewDisplayName(a.displayName); setNewEmail(a.email ?? ""); }
  }, []);

  const saveNow = useCallback(async (force = false): Promise<boolean> => {
    try {
      if (sessionStorage.getItem("taipei101-owner-resetting")) return false;
    } catch { /* noop */ }
    const bridge = window.__progressBridge;
    if (!accountRef.current || !bridge || mergeRef.current) return false;
    const snap = bridge.snapshot();
    const { savedAt: _ignored, ...rest } = snap;
    const hash = JSON.stringify(rest);
    if (!force && hash === lastHashRef.current) return true;
    try {
      const r = await api.saveProgress({
        token: getToken(), progress: JSON.stringify(snap),
      });
      if (r.ok) {
        lastHashRef.current = hash;
        setSyncMsg(`進度已保存 ${new Date().toLocaleTimeString("zh-TW")}`);
        return true;
      }
      setSyncMsg(r.error ?? "進度保存失敗");
    } catch {
      setSyncMsg("進度保存失敗，稍後會自動重試");
    }
    return false;
  }, []);

  useEffect(() => {
    window.__accountBridge = {
      open: (v) => { setMsg(""); setView(v); },
    };
    window.__grantBridge = {
      claim: async (dest) => {
        if (!accountRef.current) return null;
        await saveNow(true);
        const r = await api.claimGrant({ token: getToken(), dest });
        if (r.ok) {
          const bridge = window.__progressBridge;
          const lp = await api.loadProgress({ token: getToken() })
            .catch(() => null);
          if (lp?.progress && bridge) {
            try { bridge.apply(JSON.parse(lp.progress) as Prog); }
            catch { /* keep local */ }
          }
          lastHashRef.current = "";
        }
        return r;
      },
    };
    // One-time owner financial reset (2026-12-28): delete the owner's
    // character financial accounts (bank/postal/e-pay unopened, balances
    // zero, grant unclaimed) server-side and on this device, keeping the
    // login account and admin role. Server flag makes it run once.
    const RESET_KEY = "taipei101-owner-fin-reset-20261228";
    const resetState = (() => {
      try { return localStorage.getItem(RESET_KEY); } catch { return "done"; }
    })();
    if (resetState === "done") {
      try { sessionStorage.removeItem("taipei101-owner-resetting"); } catch { /* noop */ }
    }
    const token = getToken();
    if (token) {
      void api.me({ token }).then(async (r) => {
        if (r.isSpaceOwner && resetState !== "done" && resetState !== "pending-load") {
          try {
            sessionStorage.setItem("taipei101-owner-resetting", "1");
            await api.ownerResetFinancialAccounts({});
            localStorage.removeItem("taipei101-phone-v1");
            localStorage.removeItem("taipei101-autosave-v1");
            localStorage.setItem(RESET_KEY, "pending-load");
            location.reload();
            return;
          } catch { /* retry on next load */ }
        }
        if (r.account) {
          applyAccount(r.account, r.isSpaceOwner);
          const bridge = window.__progressBridge;
          if (resetState === "pending-load" && bridge) {
            // first load after the reset: account progress (financial
            // accounts deleted) replaces this device's old money state
            const lp = await api.loadProgress({ token }).catch(() => null);
            if (lp?.progress) {
              try { bridge.apply(JSON.parse(lp.progress) as Prog); } catch { /* keep local */ }
            }
            try {
              localStorage.setItem(RESET_KEY, "done");
              sessionStorage.removeItem("taipei101-owner-resetting");
            } catch { /* noop */ }
            setMsg("金融帳號已刪除重置：銀行、郵局、電子支付都未開通，普發一萬未領。去申請開戶再領取吧！");
          } else if (r.hasProgress && bridge && !bridge.hasGuestProgress()) {
            const lp = await api.loadProgress({ token }).catch(() => null);
            if (lp?.progress) {
              try { bridge.apply(JSON.parse(lp.progress) as Prog); } catch { /* keep local */ }
            }
          }
        } else {
          setToken(null);
          applyAccount(null, r.isSpaceOwner);
        }
      }).catch(() => undefined);
    } else {
      void api.me({ token: "" }).then(async (r) => {
        setIsSpaceOwner(r.isSpaceOwner);
        if (r.isSpaceOwner && resetState !== "done" && resetState !== "pending-load") {
          try {
            sessionStorage.setItem("taipei101-owner-resetting", "1");
            await api.ownerResetFinancialAccounts({});
            localStorage.removeItem("taipei101-phone-v1");
            localStorage.removeItem("taipei101-autosave-v1");
            localStorage.setItem(RESET_KEY, "done");
            sessionStorage.removeItem("taipei101-owner-resetting");
            location.reload();
          } catch { /* retry on next load */ }
        } else if (resetState === "pending-load") {
          try {
            localStorage.setItem(RESET_KEY, "done");
            sessionStorage.removeItem("taipei101-owner-resetting");
          } catch { /* noop */ }
        }
      }).catch(() => undefined);
    }
    const timer = setInterval(() => { void saveNow(); }, 15_000);
    const onVis = () => { if (document.hidden) void saveNow(); };
    document.addEventListener("visibilitychange", onVis);
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest?.(".acctPanel")) {
        e.stopPropagation();
        if (e.key === "Escape") setView(null);
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVis);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [applyAccount, saveNow]);

  const finishAuth = async (r: ApiResponse<typeof api, "login">) => {
    if (!r.ok || !r.account || !r.token) {
      setMsg(r.error ?? "登入失敗，請稍後再試");
      return;
    }
    setToken(r.token);
    applyAccount(r.account, r.isSpaceOwner);
    setPassword(""); setPassword2("");
    const bridge = window.__progressBridge;
    const lp = await api.loadProgress({ token: r.token }).catch(() => null);
    if (lp?.progress && bridge) {
      let acctProg: Prog | null = null;
      try { acctProg = JSON.parse(lp.progress) as Prog; } catch { acctProg = null; }
      if (acctProg && bridge.hasGuestProgress()) {
        setMergePrompt(acctProg);
        setMsg("登入成功。偵測到這台裝置有訪客進度，請選擇要怎麼處理（不會自動覆蓋）：");
        return;
      }
      if (acctProg) {
        bridge.apply(acctProg);
        setMsg(`歡迎回來，${r.account.displayName}！已讀取帳號進度。`);
        return;
      }
    }
    if (bridge) {
      await api.saveProgress({
        token: r.token, progress: JSON.stringify(bridge.snapshot()),
      }).catch(() => undefined);
    }
    setMsg(`歡迎，${r.account.displayName}！目前進度已保存到你的帳號。`);
  };

  const submitAuth = async () => {
    if (busy) return;
    if (mode === "register" && password !== password2) {
      setMsg("兩次輸入的密碼不一樣，請再確認");
      return;
    }
    setBusy(true); setMsg(mode === "register" ? "註冊中…" : "登入中…");
    try {
      const r = mode === "register"
        ? await api.register({ username, email, displayName, password })
        : await api.login({ username, password });
      await finishAuth(r);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "連線失敗，請稍後再試");
    } finally { setBusy(false); }
  };

  const resolveMerge = async (choice: "account" | "merge" | "guest") => {
    const bridge = window.__progressBridge;
    if (!mergePrompt || !bridge) return;
    const guest = bridge.snapshot() as Prog;
    const final = choice === "account" ? mergePrompt
      : choice === "merge" ? mergeProgress(guest, mergePrompt)
      : guest;
    bridge.apply(final);
    setMergePrompt(null);
    mergeRef.current = null;
    lastHashRef.current = "";
    await saveNow(true);
    setMsg(choice === "account" ? "已使用帳號進度"
      : choice === "merge" ? "已合併訪客與帳號進度並保存"
      : "已用目前裝置的進度覆蓋帳號進度");
  };

  const logout = async () => {
    setBusy(true);
    await saveNow(true);
    await api.logout({ token: getToken() }).catch(() => undefined);
    setToken(null);
    applyAccount(null, isSpaceOwner);
    setMergePrompt(null);
    lastHashRef.current = "";
    setMsg("已登出，現在是訪客遊玩。進度還留在這台裝置上。");
    setBusy(false);
  };

  const saveDisplayName = async () => {
    setBusy(true);
    try {
      const r = await api.updateDisplayName({
        token: getToken(), displayName: newDisplayName,
      });
      if (r.ok && r.account) {
        applyAccount(r.account, r.isSpaceOwner);
        setMsg("顯示名稱已更新");
      } else setMsg(r.error ?? "更新失敗");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "更新失敗");
    }
    setBusy(false);
  };

  const saveEmail = async () => {
    setBusy(true);
    try {
      const r = await api.updateEmail({ token: getToken(), email: newEmail });
      if (r.ok && r.account) {
        applyAccount(r.account, r.isSpaceOwner);
        setMsg(r.account.email
          ? "電子郵件已儲存，之後可用電子郵件或使用者名稱登入"
          : "已清除電子郵件，之後用使用者名稱登入");
      } else setMsg(r.error ?? "更新失敗");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "更新失敗");
    }
    setBusy(false);
  };

  const loadFromAccount = async () => {
    const bridge = window.__progressBridge;
    if (!bridge) return;
    setBusy(true);
    const lp = await api.loadProgress({ token: getToken() }).catch(() => null);
    if (lp?.progress) {
      try {
        bridge.apply(JSON.parse(lp.progress) as Prog);
        lastHashRef.current = "";
        setMsg("已讀取帳號進度（目前裝置進度已被取代）");
      } catch { setMsg("帳號進度讀取失敗"); }
    } else setMsg("帳號還沒有保存的進度");
    setBusy(false);
  };

  const accountBtn = (
    <>
      <button type="button" className="pill" id="accountBtn"
        aria-label={account ? `玩家 ${account.displayName}，帳號與進度` : "登入或註冊帳號"}
        onClick={() => { setMsg(""); setView("account"); }}>
        {account ? `玩家：${account.displayName}` : "登入"}
      </button>
      {account?.role === "admin" && (
        <button type="button" className="pill" id="adminBtn" aria-label="管理員後台"
          onClick={() => { setMsg(""); setView("admin"); }}>
          後台
        </button>
      )}
    </>
  );

  useEffect(() => {
    if (view !== "account") return;
    void api.getDockerPackStatus({ token: getToken() })
      .then((r) => setPackPublic(r.public)).catch(() => undefined);
  }, [view]);

  const packSection = (packPublic || account?.role === "admin") && (
    <div>
      <p className="acctNote">
        遊戲專用架網站包（Go + PostgreSQL/Docker）：玩家虛擬網址、
        網站頁面、商店/房仲/家具目錄 API、後台審核與備份說明。
        {account?.role === "admin" && !packPublic
          ? "目前未公開，只有管理員可下載；可在後台公開。"
          : "管理員已公開下載。"}
        包內沒有真密碼或使用者資料。
      </p>
      <button type="button" className="acctBtn wide" disabled={busy}
        onClick={() => {
          setBusy(true);
          void api.getDockerPackFiles({ token: getToken() })
            .then((r) => {
              if (r.ok && r.files.length) {
                downloadBlob(buildDockerPackZip(r.files),
                  "taipei101-website-pack.zip");
                setMsg("已下載 taipei101-website-pack.zip（看 WEBSITE-README.md）");
              } else setMsg(r.error ?? "架網站包尚未公開");
            })
            .catch(() => setMsg("下載失敗，請稍後再試"))
            .finally(() => setBusy(false));
        }}>
        下載遊戲專用架網站包（zip）
      </button>
    </div>
  );

  const panel = view && (
    <div className="acctPanel show" role="dialog" aria-modal="true"
      aria-label={view === "admin" ? "管理員後台" : "玩家帳號"}>
      <div className="acctHead">
        <b>{view === "admin" ? "管理員後台" : account ? "玩家帳號" : "登入 / 註冊"}</b>
        <button type="button" className="acctClose" aria-label="關閉"
          onClick={() => setView(null)}>關閉</button>
      </div>
      {view === "admin" ? (
        account?.role === "admin"
          ? <AdminPanel onMsg={setMsg} />
          : <p className="acctNote">這個帳號不是管理員，無法使用後台。</p>
      ) : mergePrompt ? (
        <div>
          <p className="acctNote">{msg}</p>
          <button type="button" className="acctBtn wide" disabled={busy}
            onClick={() => void resolveMerge("merge")}>
            合併訪客 + 帳號進度（推薦）
          </button>
          <button type="button" className="acctBtn ghost wide" disabled={busy}
            onClick={() => void resolveMerge("account")}>
            只用帳號進度
          </button>
          <button type="button" className="acctBtn ghost wide" disabled={busy}
            onClick={() => void resolveMerge("guest")}>
            用目前裝置進度覆蓋帳號
          </button>
        </div>
      ) : account ? (
        <div>
          <p className="acctNote">
            {account.displayName}（@{account.username}{account.email ? ` · ${account.email}` : ""}）
            {account.role === "admin" ? " · 管理員" : ""}
            <br />現金、銀行、道具、印章、成就、工作、交易與位置會自動保存到帳號。
            {syncMsg && <><br />{syncMsg}</>}
          </p>
          <label className="acctLabel" htmlFor="acctDisplayName">顯示名稱</label>
          <div className="acctRow">
            <input id="acctDisplayName" className="acctInput" {...FIELDS.updateDisplayName.displayName}
              value={newDisplayName}
              onChange={(e) => setNewDisplayName(e.target.value)} />
            <button type="button" className="acctBtn" disabled={busy}
              onClick={() => void saveDisplayName()}>儲存</button>
          </div>
          <label className="acctLabel" htmlFor="acctEmailEdit">
            電子郵件（選填，可用來登入）
          </label>
          <div className="acctRow">
            <input id="acctEmailEdit" className="acctInput" type="email"
              {...FIELDS.updateEmail.email}
              autoComplete="email" value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)} />
            <button type="button" className="acctBtn" disabled={busy}
              onClick={() => void saveEmail()}>儲存</button>
          </div>
          <div className="acctRow wrap">
            <button type="button" className="acctBtn" disabled={busy}
              onClick={() => void saveNow(true).then(() => setMsg("進度已保存到帳號"))}>
              立即保存進度
            </button>
            <button type="button" className="acctBtn ghost" disabled={busy}
              onClick={() => void loadFromAccount()}>
              讀取帳號進度
            </button>
            {account.role === "admin" && (
              <button type="button" className="acctBtn" disabled={busy}
                onClick={() => setView("admin")}>進入後台</button>
            )}
            <button type="button" className="acctBtn ghost" disabled={busy}
              onClick={() => void logout()}>登出</button>
          </div>
          {packSection}
          {msg && <p className="acctMsg" role="status">{msg}</p>}
        </div>
      ) : (
        <div>
          <div className="acctTabs" role="tablist" aria-label="登入或註冊">
            <button type="button" role="tab" aria-selected={mode === "login"}
              className={mode === "login" ? "on" : ""}
              onClick={() => { setMode("login"); setMsg(""); }}>登入</button>
            <button type="button" role="tab" aria-selected={mode === "register"}
              className={mode === "register" ? "on" : ""}
              onClick={() => { setMode("register"); setMsg(""); }}>註冊</button>
          </div>
          <label className="acctLabel" htmlFor="acctUsername">
            {mode === "register" ? "使用者名稱（自己取）" : "使用者名稱或電子郵件"}
          </label>
          {mode === "register" ? (
            <input id="acctUsername" className="acctInput" {...FIELDS.register.username}
              autoComplete="username" value={username}
              onChange={(e) => setUsername(e.target.value)} />
          ) : (
            <input id="acctUsername" className="acctInput" {...FIELDS.login.username}
              autoComplete="username" value={username}
              onChange={(e) => setUsername(e.target.value)} />
          )}
          {mode === "register" && (
            <>
              <label className="acctLabel" htmlFor="acctEmail">
                電子郵件（選填，之後可用來登入）
              </label>
              <input id="acctEmail" className="acctInput" type="email"
                {...FIELDS.register.email}
                autoComplete="email" value={email}
                onChange={(e) => setEmail(e.target.value)} />
              <label className="acctLabel" htmlFor="acctDisplay">顯示名稱（自己設定）</label>
              <input id="acctDisplay" className="acctInput" {...FIELDS.register.displayName}
                autoComplete="nickname" value={displayName}
                onChange={(e) => setDisplayName(e.target.value)} />
            </>
          )}
          <label className="acctLabel" htmlFor="acctPassword">密碼（至少 8 個字）</label>
          <input id="acctPassword" className="acctInput" type="password"
            {...FIELDS.login.password}
            autoComplete={mode === "register" ? "new-password" : "current-password"}
            value={password} onChange={(e) => setPassword(e.target.value)} />
          {mode === "register" && (
            <>
              <label className="acctLabel" htmlFor="acctPassword2">確認密碼</label>
              <input id="acctPassword2" className="acctInput" type="password"
                autoComplete="new-password" value={password2}
                onChange={(e) => setPassword2(e.target.value)} />
            </>
          )}
          <button type="button" className="acctBtn wide" disabled={busy}
            onClick={() => void submitAuth()}>
            {mode === "register" ? "註冊並登入" : "登入"}
          </button>
          <p className="acctNote">
            不登入也能以訪客遊玩。帳號由你自己註冊：使用者名稱、顯示名稱自己取，電子郵件選填，之後可用使用者名稱或電子郵件登入。沒有預建帳號。
            {isSpaceOwner && "你是 Space 擁有者：用自己註冊的帳號登入後，伺服器會自動把該帳號設為管理員（沒有認領按鈕，其他玩家也碰不到）。"}
          </p>
          {msg && <p className="acctMsg" role="status">{msg}</p>}
        </div>
      )}
      {view === "admin" && msg && <p className="acctMsg" role="status">{msg}</p>}
    </div>
  );

  return (
    <>
      {topBtnsEl && createPortal(accountBtn, topBtnsEl)}
      {startEl && createPortal(
        <div className="acctStartRow">
          <button type="button" className="acctStartBtn"
            onClick={() => { setMsg(""); setView("account"); }}>
            {account ? `玩家：${account.displayName}（帳號與進度）` : "登入 / 註冊帳號"}
          </button>
          {account?.role === "admin" && (
            <button type="button" className="acctStartBtn admin"
              onClick={() => { setMsg(""); setView("admin"); }}>
              後台
            </button>
          )}
        </div>, startEl)}
      {stageEl && panel && createPortal(panel, stageEl)}
    </>
  );
}

type EditData = NonNullable<
  ApiResponse<typeof api, "adminGetAccountData">["data"]>;
const STAMP_OPTIONS = [
  ["love", "LOVE打卡"], ["atrium", "中庭噴泉"], ["b1", "B1美食街"],
  ["mrt", "捷運月台"], ["obs", "89觀景台"], ["damper", "風阻尼球"],
  ["xiang", "象山觀景"], ["night", "夜晚燈光"],
] as const;
const HOUSE_OPTIONS = [
  ["huatan-townhouse", "花壇市區透天"], ["huatan-oldhouse", "花壇老屋翻新"],
  ["huatan-dongzhang", "東彰路大透天"], ["changhua-apartment", "彰化市區公寓"],
  ["changhua-studio", "彰化小資套房"], ["changhua-guashan", "卦山路景觀宅"],
] as const;

function AdminPanel({ onMsg }: { onMsg: (m: string) => void }) {
  const [tab, setTab] = useState<"contrib" | "accounts" | "stats" | "docker" | "sites">("contrib");
  const [status, setStatus] = useState<StatusFilter>("pending");
  const [items, setItems] = useState<Contrib[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [acctTotal, setAcctTotal] = useState(0);
  const [acctPage, setAcctPage] = useState(0);
  const [acctHasMore, setAcctHasMore] = useState(false);
  const [stats, setStats] = useState<ApiResponse<typeof api, "adminStats"> | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmKey, setConfirmKey] = useState("");
  const [dockerPublic, setDockerPublic] = useState<boolean | null>(null);
  const [placeFilter, setPlaceFilter] = useState<
    "all" | "taipei101" | "taipei-main-station" | "thsr-taichung-station"
    | "thsr-changhua-station" | "changhua-station" | "huatan-station"
    | "huatan-township" | "changhua-city">("all");
  const [dockerFiles, setDockerFiles] = useState<PackFile[]>([]);
  const [sites, setSites] = useState<
    ApiResponse<typeof api, "adminListSites">["items"]>([]);
  const [siteStatus, setSiteStatus] =
    useState<"pending" | "approved" | "rejected" | "all">("pending");
  const [editId, setEditId] = useState("");
  const [editData, setEditData] = useState<EditData | null>(null);
  const [newItemName, setNewItemName] = useState("");
  const [newItemCount, setNewItemCount] = useState(1);

  const loadContrib = useCallback(async () => {
    const r = await api.listContributions({
      status, page, pageSize: 10, token: getToken(), place_id: placeFilter,
    });
    setItems(r.items); setTotal(r.total); setHasMore(r.hasMore);
  }, [status, page, placeFilter]);
  const loadAccounts = useCallback(async () => {
    const r = await api.adminListAccounts({
      token: getToken(), page: acctPage, pageSize: 20,
    });
    if (r.ok) {
      setAccounts(r.items); setAcctTotal(r.total); setAcctHasMore(r.hasMore);
    } else onMsg(r.error ?? "讀取帳號失敗");
  }, [acctPage, onMsg]);

  useEffect(() => { void loadContrib().catch(() => onMsg("讀取貢獻失敗")); },
    [loadContrib, onMsg]);
  useEffect(() => {
    if (tab === "accounts") void loadAccounts().catch(() => onMsg("讀取帳號失敗"));
    if (tab === "docker") {
      void api.getDockerPackStatus({ token: getToken() })
        .then((r) => setDockerPublic(r.public)).catch(() => undefined);
      void api.getDockerPackFiles({ token: getToken() })
        .then((r) => { if (r.ok) setDockerFiles(r.files); })
        .catch(() => onMsg("讀取架網站包失敗"));
    }
    if (tab === "sites") {
      void api.adminListSites({ token: getToken(), status: siteStatus })
        .then((r) => { if (r.ok) setSites(r.items); else onMsg(r.error ?? "讀取虛擬網站失敗"); })
        .catch(() => onMsg("讀取虛擬網站失敗"));
    }
    if (tab === "stats") {
      void api.adminStats({ token: getToken() }).then(setStats)
        .catch(() => onMsg("讀取統計失敗"));
    }
  }, [tab, loadAccounts, onMsg, siteStatus]);

  const review = async (id: string, decision: "approved" | "rejected") => {
    const key = `review:${id}:${decision}`;
    if (confirmKey !== key) { setConfirmKey(key); return; }
    setConfirmKey(""); setBusy(true);
    try {
      const r = await api.reviewContribution({ id, decision, token: getToken() });
      onMsg(r.ok
        ? (decision === "approved" ? "已核准，重新整理後招牌會換上真實名稱" : "已拒絕（紀錄保留）")
        : (r.error ?? "審核失敗"));
      await loadContrib();
    } catch { onMsg("審核失敗，請稍後再試"); }
    setBusy(false);
  };

  const exportJson = async () => {
    setBusy(true); onMsg("匯出中（分頁讀取）…");
    try {
      const all: Contrib[] = [];
      for (let p = 0; ; p++) {
        const r = await api.exportContributionsPage({
          status: "all", page: p, pageSize: 100, token: getToken(),
        });
        all.push(...r.items);
        if (!r.hasMore) break;
      }
      const blob = new Blob([JSON.stringify(all, null, 2)],
        { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "taipei101-contributions.json";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      onMsg(`已匯出 ${all.length} 筆貢獻 JSON`);
    } catch (e) {
      onMsg(e instanceof Error ? e.message : "匯出失敗");
    }
    setBusy(false);
  };

  const exportFullBackup = async () => {
    const key = "backup:full";
    if (confirmKey !== key) { setConfirmKey(key); return; }
    setConfirmKey(""); setBusy(true);
    onMsg("匯出全部使用者資料備份中…");
    try {
      const r = await api.ownerExportFullBackup({ token: getToken() });
      if (!r.ok) { onMsg(r.error ?? "匯出失敗"); setBusy(false); return; }
      downloadBlob(new Blob([r.json], { type: "application/json" }),
        "app-data.json");
      downloadBlob(new Blob([r.sql], { type: "text/plain;charset=utf-8" }),
        "app-data.sql");
      onMsg(`已下載全部使用者資料備份（${r.totalRows} 筆，${r.exportedAt}）。`
        + "備份內含密碼雜湊，只能私人保存，絕不公開；"
        + "遊戲程式碼儲存庫不得放使用者資料。");
    } catch (e) {
      onMsg(e instanceof Error ? e.message : "匯出失敗");
    }
    setBusy(false);
  };

  const setAccount = async (
    target: Account,
    change: { disabled: boolean | null; role: "player" | "admin" | null },
    label: string,
  ) => {
    const key = `acct:${target.id}:${label}`;
    if (confirmKey !== key) { setConfirmKey(key); return; }
    setConfirmKey(""); setBusy(true);
    try {
      const r = await api.adminSetAccount({
        token: getToken(), accountId: target.id, ...change,
      });
      onMsg(r.ok ? `已${label}「${target.displayName}」` : (r.error ?? "操作失敗"));
      await loadAccounts();
    } catch { onMsg("操作失敗，請稍後再試"); }
    setBusy(false);
  };

  const openEditor = async (target: Account) => {
    if (editId === target.id) { setEditId(""); setEditData(null); return; }
    setBusy(true);
    try {
      const r = await api.adminGetAccountData(
        { token: getToken(), accountId: target.id });
      if (r.ok && r.data) {
        setEditId(target.id); setEditData(r.data);
        onMsg(r.hasProgress
          ? `正在編輯「${target.displayName}」的帳號資料`
          : `「${target.displayName}」還沒有存檔，儲存後會建立基本進度`);
      } else onMsg(r.error ?? "讀取帳號資料失敗");
    } catch { onMsg("讀取帳號資料失敗，請稍後再試"); }
    setBusy(false);
  };

  const saveEditor = async (target: Account) => {
    if (!editData) return;
    setBusy(true);
    try {
      const r = await api.adminEditAccountData({
        token: getToken(), accountId: target.id,
        cash: editData.cash, bank: editData.bank, post: editData.post,
        capycash: editData.capycash, debt: editData.debt,
        creditScore: editData.creditScore,
        grantClaimed: editData.grantClaimed,
        bankOpen: editData.bankOpen, postOpen: editData.postOpen,
        inventory: editData.inventory,
        stamps: editData.stamps as typeof STAMP_OPTIONS[number][0][],
        houses: editData.houses as typeof HOUSE_OPTIONS[number][0][],
      });
      if (r.ok && r.data) {
        setEditData(r.data);
        onMsg(`已儲存「${target.displayName}」的帳號資料（玩家重新讀取帳號進度後生效）`);
      } else onMsg(r.error ?? "儲存失敗");
    } catch { onMsg("儲存失敗，請稍後再試"); }
    setBusy(false);
  };

  const reviewSite = async (domain: string,
    decision: "approved" | "rejected") => {
    const key = `site:${domain}:${decision}`;
    if (confirmKey !== key) { setConfirmKey(key); return; }
    setConfirmKey(""); setBusy(true);
    try {
      const r = await api.adminReviewSite(
        { token: getToken(), domain, decision });
      onMsg(r.ok
        ? (decision === "approved"
          ? "已核准虛擬網站，其他玩家可用手機瀏覽器開啟"
          : "已拒絕虛擬網站")
        : (r.error ?? "審核失敗"));
      const list = await api.adminListSites(
        { token: getToken(), status: siteStatus });
      if (list.ok) setSites(list.items);
    } catch { onMsg("審核失敗，請稍後再試"); }
    setBusy(false);
  };

  const confirmBtn = (
    key: string, label: string, onClick: () => void, ghost = false,
  ) => (
    <button type="button" disabled={busy}
      className={`acctBtn small${ghost ? " ghost" : ""}`}
      onClick={onClick}>
      {confirmKey === key ? `確定${label}？` : label}
    </button>
  );

  return (
    <div>
      <div className="acctTabs" role="tablist" aria-label="後台分頁">
        {([["contrib", "貢獻審核"], ["sites", "虛擬網站審核"], ["accounts", "帳號"], ["stats", "統計"], ["docker", "架網站包"]] as const)
          .map(([t, label]) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t}
              className={tab === t ? "on" : ""}
              onClick={() => { setTab(t); setConfirmKey(""); }}>{label}</button>
          ))}
      </div>
      {tab === "contrib" && (
        <div>
          <div className="acctRow wrap">
            {([["pending", "待審核"], ["approved", "已核准"], ["all", "全部"]] as
              [StatusFilter, string][]).map(([s, label]) => (
              <button key={s} type="button" disabled={busy}
                className={`acctBtn small${status === s ? "" : " ghost"}`}
                onClick={() => { setStatus(s); setPage(0); }}>{label}</button>
            ))}
            <button type="button" className="acctBtn small ghost" disabled={busy}
              onClick={() => void loadContrib()}>重新整理</button>
            <button type="button" className="acctBtn small" disabled={busy}
              onClick={() => void exportJson()}>匯出全部 JSON</button>
          </div>
          <div className="acctRow wrap">
            <label className="acctNote" htmlFor="adminPlaceFilter">地點篩選</label>
            <select id="adminPlaceFilter" value={placeFilter}
              onChange={(e) => {
                setPlaceFilter(e.target.value as typeof placeFilter); setPage(0);
              }}>
              <option value="all">全部地點</option>
              <option value="taipei101">台北101</option>
              <option value="taipei-main-station">台北車站</option>
              <option value="thsr-taichung-station">高鐵台中站</option>
              <option value="thsr-changhua-station">高鐵彰化站（田中）</option>
              <option value="changhua-station">彰化火車站</option>
              <option value="huatan-station">花壇火車站</option>
              <option value="huatan-township">花壇鄉</option>
              <option value="changhua-city">彰化市</option>
            </select>
          </div>
          <p className="acctNote">共 {total} 筆 · 第 {page + 1} 頁</p>
          {items.length === 0 && <p className="acctNote">目前沒有這一類的貢獻。</p>}
          {items.map((c) => (
            <div key={c.id} className="acctCard">
              <b>{c.floor} · {c.name}</b>
              {c.position ? `（${c.position}）` : ""} ·{" "}
              {c.status === "pending" ? "待審核" : c.status === "approved" ? "已核准" : "已拒絕"}
              <div className="acctMeta">
                {c.place_id} · {c.type} · 貢獻者 {c.contributor || "訪客"} ·{" "}
                {new Date(c.created_at).toLocaleString("zh-TW")}
              </div>
              {c.products_or_services && <div>{c.products_or_services}</div>}
              {c.source_url && (
                <a href={c.source_url} target="_blank" rel="noreferrer"
                  className="acctLink">{c.source_url}</a>
              )}
              {c.status === "pending" && (
                <div className="acctRow">
                  {confirmBtn(`review:${c.id}:approved`, "核准",
                    () => void review(c.id, "approved"))}
                  {confirmBtn(`review:${c.id}:rejected`, "拒絕",
                    () => void review(c.id, "rejected"), true)}
                </div>
              )}
            </div>
          ))}
          <div className="acctRow">
            <button type="button" className="acctBtn small ghost"
              disabled={page === 0} onClick={() => setPage(page - 1)}>上一頁</button>
            <button type="button" className="acctBtn small ghost"
              disabled={!hasMore} onClick={() => setPage(page + 1)}>下一頁</button>
          </div>
        </div>
      )}
            {tab === "sites" && (
        <div>
          <p className="acctNote">
            玩家購買的虛擬網址（.capy，只在遊戲瀏覽器存在，不註冊現實網域）。
            審核重點：不可冒充現實品牌、政府、銀行或官方網站，避免詐騙。
          </p>
          <div className="acctRow wrap">
            {([["pending", "待審核"], ["approved", "已核准"],
              ["rejected", "已拒絕"], ["all", "全部"]] as const)
              .map(([st, label]) => (
                <button key={st} type="button" disabled={busy}
                  className={`acctBtn small${siteStatus === st ? "" : " ghost"}`}
                  onClick={() => setSiteStatus(st)}>{label}</button>
              ))}
          </div>
          {sites.length === 0 && <p className="acctNote">目前沒有這一類的虛擬網站。</p>}
          {sites.map((site) => (
            <div key={site.domain} className="acctCard">
              <b>{site.domain} · {site.title}</b> ·{" "}
              {site.status === "pending" ? "待審核"
                : site.status === "approved" ? "已核准" : "已拒絕"}
              <div className="acctMeta">
                {site.kind} · 站主 {site.ownerName} · 已付 {site.pricePaid} 水豚台幣 ·{" "}
                {new Date(site.createdAt).toLocaleString("zh-TW")}
                {site.expiresAt
                  ? ` · 到期 ${new Date(site.expiresAt).toLocaleDateString("zh-TW")}`
                  : ""}
              </div>
              {site.description && <div>{site.description}</div>}
              {site.content && <div className="acctMeta">{site.content}</div>}
              {site.status === "pending" && (
                <div className="acctRow">
                  {confirmBtn(`site:${site.domain}:approved`, "核准",
                    () => void reviewSite(site.domain, "approved"))}
                  {confirmBtn(`site:${site.domain}:rejected`, "拒絕",
                    () => void reviewSite(site.domain, "rejected"), true)}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {tab === "accounts" && (
        <div>
          <p className="acctNote">共 {acctTotal} 個帳號 · 第 {acctPage + 1} 頁</p>
          {accounts.map((a) => (
            <div key={a.id} className="acctCard">
              <b>{a.displayName}</b>（@{a.username}）
              {a.role === "admin" ? " · 管理員" : ""}
              {a.disabled ? " · 已停用" : ""}
              <div className="acctMeta">
                建立 {new Date(a.createdAt).toLocaleString("zh-TW")} ·{" "}
                最後登入 {a.lastLoginAt
                  ? new Date(a.lastLoginAt).toLocaleString("zh-TW") : "尚未登入"}
              </div>
              <div className="acctRow wrap">
                {a.disabled
                  ? confirmBtn(`acct:${a.id}:啟用`, "啟用",
                      () => void setAccount(a, { disabled: false, role: null }, "啟用"))
                  : confirmBtn(`acct:${a.id}:停用`, "停用",
                      () => void setAccount(a, { disabled: true, role: null }, "停用"), true)}
                {a.role === "admin"
                  ? confirmBtn(`acct:${a.id}:移除管理員`, "移除管理員",
                      () => void setAccount(a,
                        { disabled: null, role: "player" }, "移除管理員"), true)
                  : confirmBtn(`acct:${a.id}:設為管理員`, "設為管理員",
                      () => void setAccount(a,
                        { disabled: null, role: "admin" }, "設為管理員"))}
                <button type="button" disabled={busy}
                  className="acctBtn small"
                  aria-label={`編輯 ${a.displayName} 的帳號資料`}
                  onClick={() => void openEditor(a)}>
                  {editId === a.id ? "收起編輯" : "編輯資料"}
                </button>
              </div>
              {editId === a.id && editData && (
                <div>
                  <p className="acctNote">
                    改餘額（可改成負數＝欠款）、開戶狀態、普發領取、道具、印章、房屋。
                    玩家在線上時自動存檔可能覆蓋，請玩家重新讀取帳號進度。
                  </p>
                  {([
                    ["cash", "現金"], ["bank", "銀行餘額"],
                    ["post", "郵局餘額"], ["capycash", "Capycash 餘額"],
                    ["debt", "欠款（領普發時扣除）"],
                    ["creditScore", "信用分數（300-850）"],
                  ] as const).map(([field, label]) => (
                    <div key={field} className="acctRow">
                      <label htmlFor={`edit-${field}-${a.id}`}>{label}</label>
                      <input id={`edit-${field}-${a.id}`} className="acctInput"
                        type="number" inputMode="numeric"
                        aria-label={`${a.displayName} ${label}`}
                        {...FIELDS.adminEditAccountData[field]}
                        value={editData[field]}
                        onChange={(e) => setEditData({
                          ...editData,
                          [field]: Math.floor(Number(e.target.value) || 0),
                        })} />
                    </div>
                  ))}
                  <div className="acctRow wrap">
                    <label>
                      <input type="checkbox" checked={editData.bankOpen}
                        aria-label="銀行帳號已開通"
                        onChange={(e) => setEditData(
                          { ...editData, bankOpen: e.target.checked })} />
                      銀行帳號已開通
                    </label>
                    <label>
                      <input type="checkbox" checked={editData.postOpen}
                        aria-label="郵局帳號已開通"
                        onChange={(e) => setEditData(
                          { ...editData, postOpen: e.target.checked })} />
                      郵局帳號已開通
                    </label>
                    <label>
                      <input type="checkbox" checked={editData.grantClaimed}
                        aria-label="普發一萬已領取"
                        onChange={(e) => setEditData(
                          { ...editData, grantClaimed: e.target.checked })} />
                      普發一萬已領取（取消勾選＝重置為未領，可再領一次）
                    </label>
                  </div>
                  <p className="acctNote">道具</p>
                  {editData.inventory.map((it, idx) => (
                    <div key={idx} className="acctRow wrap">
                      <input className="acctInput" value={it.name} maxLength={40}
                        aria-label={`道具 ${idx + 1} 名稱`}
                        onChange={(e) => {
                          const inventory = editData.inventory.slice();
                          inventory[idx] = { ...it, name: e.target.value };
                          setEditData({ ...editData, inventory });
                        }} />
                      <input className="acctInput" type="number" min={1} max={999}
                        value={it.count} aria-label={`道具 ${idx + 1} 數量`}
                        onChange={(e) => {
                          const inventory = editData.inventory.slice();
                          inventory[idx] = {
                            ...it,
                            count: Math.max(1, Math.min(999,
                              Math.floor(Number(e.target.value) || 1))),
                          };
                          setEditData({ ...editData, inventory });
                        }} />
                      <button type="button" className="acctBtn small ghost"
                        aria-label={`刪除道具 ${it.name}`}
                        onClick={() => setEditData({
                          ...editData,
                          inventory: editData.inventory.filter(
                            (_, i) => i !== idx),
                        })}>刪除</button>
                    </div>
                  ))}
                  <div className="acctRow wrap">
                    <input className="acctInput" value={newItemName} maxLength={40}
                      placeholder="新道具名稱" aria-label="新道具名稱"
                      onChange={(e) => setNewItemName(e.target.value)} />
                    <input className="acctInput" type="number" min={1} max={999}
                      value={newItemCount} aria-label="新道具數量"
                      onChange={(e) => setNewItemCount(Math.max(1,
                        Math.min(999, Math.floor(Number(e.target.value) || 1))))} />
                    <button type="button" className="acctBtn small"
                      disabled={!newItemName.trim()}
                      onClick={() => {
                        setEditData({
                          ...editData,
                          inventory: [...editData.inventory, {
                            name: newItemName.trim(), kind: "item",
                            count: newItemCount,
                          }].slice(0, 32),
                        });
                        setNewItemName("");
                      }}>新增道具</button>
                  </div>
                  <p className="acctNote">印章</p>
                  <div className="acctRow wrap">
                    {STAMP_OPTIONS.map(([id, label]) => (
                      <label key={id}>
                        <input type="checkbox"
                          checked={editData.stamps.includes(id)}
                          aria-label={`印章 ${label}`}
                          onChange={(e) => setEditData({
                            ...editData,
                            stamps: e.target.checked
                              ? [...editData.stamps, id]
                              : editData.stamps.filter((x) => x !== id),
                          })} />
                        {label}
                      </label>
                    ))}
                  </div>
                  <p className="acctNote">房屋（勾選＝已擁有）</p>
                  <div className="acctRow wrap">
                    {HOUSE_OPTIONS.map(([id, label]) => (
                      <label key={id}>
                        <input type="checkbox"
                          checked={editData.houses.includes(id)}
                          aria-label={`房屋 ${label}`}
                          onChange={(e) => setEditData({
                            ...editData,
                            houses: e.target.checked
                              ? [...editData.houses, id]
                              : editData.houses.filter((x) => x !== id),
                          })} />
                        {label}
                      </label>
                    ))}
                  </div>
                  <button type="button" className="acctBtn wide" disabled={busy}
                    aria-label={`儲存 ${a.displayName} 的帳號資料`}
                    onClick={() => void saveEditor(a)}>
                    儲存編輯
                  </button>
                </div>
              )}
            </div>
          ))}
          <div className="acctRow">
            <button type="button" className="acctBtn small ghost"
              disabled={acctPage === 0}
              onClick={() => setAcctPage(acctPage - 1)}>上一頁</button>
            <button type="button" className="acctBtn small ghost"
              disabled={!acctHasMore}
              onClick={() => setAcctPage(acctPage + 1)}>下一頁</button>
          </div>
        </div>
      )}

      {tab === "docker" && (
        <div>
          <p className="acctNote">
            遊戲專用架網站包（Go + PostgreSQL/Docker，x86_64 / ARM64）：
            玩家虛擬網址（url.gov.capy 註冊、一年期、續費）、網站頁面、
            商店/房仲/家具目錄 API、後台審核、帳號、進度 JSONB、貢獻審核、
            多人房間碼信令與備份說明都在裡面；多人仍是本地開房，
            即時位置不入庫。解壓後 cp .env.example .env、改密碼與
            SESSION_SECRET、docker compose up -d --build，開
            http://localhost:8080，看 WEBSITE-README.md 用自己的網域/
            Cloudflare Tunnel 對應到現實網站。包內沒有真密碼或使用者資料。
            樹莓派 1GB 同時跑 Nextcloud+PostgreSQL
            可能吃緊，建議 ATC-220/Oracle 或調低 PostgreSQL 記憶體（包內已調低）。
          </p>
          <p className="acctNote">
            目前狀態：{dockerPublic === null ? "讀取中…"
              : dockerPublic ? "已公開（一般玩家可下載）" : "未公開（只有管理員可下載）"}
          </p>
          <div className="acctRow wrap">
            {dockerPublic
              ? confirmBtn("docker:unpublic", "取消公開", () => {
                  if (confirmKey !== "docker:unpublic") { setConfirmKey("docker:unpublic"); return; }
                  setConfirmKey("");
                  void api.adminSetDockerPublic({ token: getToken(), public: false })
                    .then((r) => {
                      if (r.ok) { setDockerPublic(false); onMsg("已取消公開，一般玩家立即不能下載"); }
                      else onMsg(r.error ?? "切換失敗");
                    }).catch(() => onMsg("切換失敗，請稍後再試"));
                }, true)
              : confirmBtn("docker:public", "公開架網站包下載", () => {
                  if (confirmKey !== "docker:public") { setConfirmKey("docker:public"); return; }
                  setConfirmKey("");
                  void api.adminSetDockerPublic({ token: getToken(), public: true })
                    .then((r) => {
                      if (r.ok) { setDockerPublic(true); onMsg("已公開，一般玩家可在帳號面板下載"); }
                      else onMsg(r.error ?? "切換失敗");
                    }).catch(() => onMsg("切換失敗，請稍後再試"));
                })}
          </div>
          <button type="button" className="acctBtn wide" disabled={busy || !dockerFiles.length}
            onClick={() => {
              downloadBlob(buildDockerPackZip(dockerFiles), "taipei101-website-pack.zip");
              onMsg("已下載 taipei101-website-pack.zip（內含 compose、Dockerfile、.env.example、README、WEBSITE-README、Go server、SQL、目錄資料、備份/還原腳本）");
            }}>
            下載遊戲專用架網站包（zip）
          </button>
          {dockerFiles.map((f) => (
            <div key={f.path} className="acctCard">
              <b>{f.path}</b>
              <span className="acctMeta"> · {f.content.length} 字元</span>
              <div className="acctRow">
                <button type="button" className="acctBtn small ghost"
                  onClick={() => downloadBlob(
                    new Blob([f.content], { type: "text/plain;charset=utf-8" }),
                    f.path.split("/").pop() ?? f.path)}>
                  下載此檔
                </button>
                <button type="button" className="acctBtn small ghost"
                  onClick={() => {
                    if (navigator.clipboard?.writeText) {
                      void navigator.clipboard.writeText(f.content)
                        .then(() => onMsg(`已複製 ${f.path}`))
                        .catch(() => onMsg("複製失敗，請用下載此檔"));
                    } else onMsg("這個瀏覽器不能直接複製，請用下載此檔");
                  }}>
                  複製內容
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {tab === "stats" && (
        <div className="acctStats">
          {stats?.ok ? (
            <>
              <div>帳號總數<b>{stats.accounts}</b></div>
              <div>管理員<b>{stats.admins}</b></div>
              <div>待審核貢獻<b>{stats.pending}</b></div>
              <div>已核准貢獻<b>{stats.approved}</b></div>
              <div>已拒絕貢獻<b>{stats.rejected}</b></div>
              <div>完成工作總數<b>{stats.jobsTotal}</b></div>
              <div>交易紀錄總數<b>{stats.txnTotal}</b></div>
            </>
          ) : <p className="acctNote">讀取統計中…</p>}
          <p className="acctNote">
            資料備份規則：使用者資料與遊戲程式碼分開保存，
            程式碼儲存庫只放程式碼和資料庫結構，不得放使用者資料。
            完整備份內含密碼雜湊與 session token 雜湊，
            只能私人保存、絕不公開，只有 Space 擁有者登入
            管理員帳號才能下載。
          </p>
          <button type="button" className="acctBtn wide" disabled={busy}
            aria-label="下載全部使用者資料備份"
            onClick={() => void exportFullBackup()}>
            {confirmKey === "backup:full"
              ? "再按一次確認下載全部使用者資料備份（JSON+SQL）"
              : "下載全部使用者資料備份（JSON+SQL，私人保存）"}
          </button>
        </div>
      )}
    </div>
  );
}

/* ================= multiplayer: local host =================
   The room runs on the host's device (listen server / host peer):
   the host browser holds one WebRTC data channel per guest and
   relays states. The account backend only pairs the room code and
   relays offer/answer/ICE during connect; realtime positions are
   peer-to-peer and never stored server-side. Max 8 players. */
type MpConn = {
  pc: RTCPeerConnection;
  dc: RTCDataChannel | null;
  name: string;
  state: string;
};
const MP_ICE: RTCConfiguration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
};

function MultiplayerUi({ topBtnsEl, startEl, stageEl }: {
  topBtnsEl: HTMLElement | null;
  startEl: HTMLElement | null;
  stageEl: HTMLElement | null;
}) {
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<"idle" | "hosting" | "joining" | "connected">("idle");
  const [code, setCode] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [guestName, setGuestName] = useState("");
  const [isHost, setIsHost] = useState(false);
  const [roster, setRoster] = useState<{ name: string; role: string }[]>([]);
  const [connStates, setConnStates] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const roomRef = useRef<{ code: string; peerId: string; peerSecret: string;
    hostPeerId: string; isHost: boolean; name: string } | null>(null);
  const connsRef = useRef(new Map<string, MpConn>());
  const guestStatesRef = useRef(new Map<string, Record<string, unknown>>());
  const sinceRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  const refreshConnStates = useCallback(() => {
    const out: Record<string, string> = {};
    connsRef.current.forEach((c, id) => { out[id] = `${c.name}：${c.state}`; });
    setConnStates(out);
  }, []);

  const cleanup = useCallback((notifyServer: boolean, message: string) => {
    timersRef.current.forEach((t) => window.clearInterval(t));
    timersRef.current = [];
    connsRef.current.forEach((c) => { try { c.pc.close(); } catch { /* noop */ } });
    connsRef.current.clear();
    guestStatesRef.current.clear();
    window.__mpBridge?.clear();
    const room = roomRef.current;
    roomRef.current = null;
    if (notifyServer && room) {
      void api.mpLeave({ code: room.code, peerId: room.peerId, peerSecret: room.peerSecret }).catch(() => undefined);
    }
    setPhase("idle"); setCode(""); setRoster([]); setConnStates({});
    setIsHost(false); setBusy(false);
    if (message) setMsg(message);
  }, []);

  const sendSignal = useCallback(async (
    toPeer: string, kind: "offer" | "answer" | "ice", payload: unknown,
  ) => {
    const room = roomRef.current;
    if (!room) return;
    await api.mpSignal({
      code: room.code, fromPeer: room.peerId, peerSecret: room.peerSecret, toPeer, kind,
      payload: JSON.stringify(payload),
    }).catch(() => undefined);
  }, []);

  const wireConn = useCallback((peerId: string, conn: MpConn) => {
    const { pc } = conn;
    pc.onicecandidate = (e) => {
      if (e.candidate) void sendSignal(peerId, "ice", e.candidate.toJSON());
    };
    pc.onconnectionstatechange = () => {
      conn.state = pc.connectionState === "connected" ? "已連線"
        : pc.connectionState === "connecting" ? "連線中"
        : pc.connectionState === "failed" ? "連線失敗"
        : pc.connectionState === "disconnected" ? "已斷線" : pc.connectionState;
      refreshConnStates();
      if (pc.connectionState === "connected") setPhase("connected");
      if (pc.connectionState === "failed") {
        setMsg("P2P 直連失敗：兩台裝置可能在不同網路且 NAT 太嚴格。" +
          "同一個 Wi-Fi/區網通常最穩；跨網路若一直失敗，需要 TURN 中繼伺服器（目前未提供），" +
          "或改用 Docker 開服包的信令 + ATC-220 當本地房主。");
      }
    };
    const onDc = (dc: RTCDataChannel) => {
      conn.dc = dc;
      dc.onopen = () => {
        conn.state = "已連線"; refreshConnStates(); setPhase("connected");
      };
      dc.onclose = () => { conn.state = "已斷線"; refreshConnStates(); };
      dc.onmessage = (e) => {
        try {
          const data = JSON.parse(String(e.data)) as {
            type?: string;
            state?: Record<string, unknown>;
            peers?: Record<string, unknown>[];
          };
          const room = roomRef.current;
          if (!room) return;
          if (room.isHost && data.type === "state" && data.state) {
            guestStatesRef.current.set(peerId, data.state);
          } else if (!room.isHost && data.type === "states" && data.peers) {
            window.__mpBridge?.setPeers(
              data.peers.filter((p) => p.id !== room.peerId));
          }
        } catch { /* ignore malformed peer payloads */ }
      };
    };
    pc.ondatachannel = (e) => onDc(e.channel);
    return onDc;
  }, [refreshConnStates, sendSignal]);

  const startLoops = useCallback(() => {
    const poll = window.setInterval(async () => {
      const room = roomRef.current;
      if (!room) return;
      try {
        const r = await api.mpPoll({
          code: room.code, peerId: room.peerId, peerSecret: room.peerSecret,
          sinceId: sinceRef.current,
        });
        sinceRef.current = r.lastId;
        setRoster(r.peers);
        if (r.closed && !room.isHost) {
          cleanup(false, "房主已離開，房間結束。你可以自己建立本地房間，或回單人模式。");
          return;
        }
        for (const sig of r.signals) {
          let payload: Record<string, unknown> = {};
          try { payload = JSON.parse(sig.payload) as Record<string, unknown>; }
          catch { continue; }
          if (room.isHost && sig.kind === "offer") {
            if (connsRef.current.size >= 7) continue;
            const pc = new RTCPeerConnection(MP_ICE);
            const conn: MpConn = {
              pc, dc: null,
              name: String(payload.name ?? "玩家"), state: "連線中",
            };
            connsRef.current.set(sig.fromPeer, conn);
            wireConn(sig.fromPeer, conn);
            await pc.setRemoteDescription(
              payload.sdp as RTCSessionDescriptionInit);
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            await sendSignal(sig.fromPeer, "answer", { sdp: answer });
            refreshConnStates();
          } else if (!room.isHost && sig.kind === "answer") {
            const conn = connsRef.current.get(room.hostPeerId);
            if (conn && !conn.pc.currentRemoteDescription) {
              await conn.pc.setRemoteDescription(
                payload.sdp as RTCSessionDescriptionInit);
            }
          } else if (sig.kind === "ice") {
            const conn = connsRef.current.get(sig.fromPeer);
            if (conn) {
              await conn.pc.addIceCandidate(
                payload as RTCIceCandidateInit).catch(() => undefined);
            }
          }
        }
      } catch { /* transient poll failure; next tick retries */ }
    }, 1500);
    const send = window.setInterval(() => {
      const room = roomRef.current;
      const bridge = window.__mpBridge;
      if (!room || !bridge) return;
      const local = bridge.localState(room.peerId, room.name);
      if (room.isHost) {
        const peers = [local, ...guestStatesRef.current.values()];
        const text = JSON.stringify({ type: "states", peers });
        connsRef.current.forEach((c) => {
          if (c.dc?.readyState === "open") c.dc.send(text);
        });
        bridge.setPeers([...guestStatesRef.current.values()]);
      } else {
        const conn = connsRef.current.get(room.hostPeerId);
        if (conn?.dc?.readyState === "open") {
          conn.dc.send(JSON.stringify({ type: "state", state: local }));
        }
      }
    }, 120);
    timersRef.current = [poll, send];
  }, [cleanup, refreshConnStates, sendSignal, wireConn]);

  const myDisplayName = () =>
    window.__accountState?.displayName || guestName.trim() || "訪客玩家";

  const createRoom = async () => {
    if (busy || roomRef.current) return;
    if (typeof RTCPeerConnection === "undefined") {
      setMsg("這個瀏覽器不支援 WebRTC，無法本地開房。請用手機/電腦瀏覽器開啟。");
      return;
    }
    setBusy(true); setMsg("建立本地房間中…");
    try {
      const r = await api.mpCreateRoom({ token: getToken(), name: myDisplayName() });
      if (!r.ok || !r.code || !r.peerId || !r.peerSecret) {
        setMsg(r.error ?? "建立房間失敗"); setBusy(false); return;
      }
      roomRef.current = {
        code: r.code, peerId: r.peerId, peerSecret: r.peerSecret,
        hostPeerId: r.peerId,
        isHost: true, name: r.name ?? myDisplayName(),
      };
      sinceRef.current = 0;
      setCode(r.code); setIsHost(true); setPhase("hosting");
      setMsg("房間已在這台裝置本地開啟。把房間碼給朋友，朋友選「加入房間」輸入即可。" +
        "手機當房主時請不要鎖屏或切到背景，可能會斷線。");
      startLoops();
    } catch { setMsg("建立房間失敗，請稍後再試"); }
    setBusy(false);
  };

  const joinRoom = async () => {
    if (busy || roomRef.current) return;
    if (typeof RTCPeerConnection === "undefined") {
      setMsg("這個瀏覽器不支援 WebRTC，無法加入房間。");
      return;
    }
    if (!joinCode.trim()) { setMsg("請輸入房間碼"); return; }
    setBusy(true); setMsg("加入房間、連線到房主裝置中…");
    try {
      const r = await api.mpJoinRoom({
        token: getToken(), code: joinCode.trim(), name: myDisplayName(),
      });
      if (!r.ok || !r.code || !r.peerId || !r.peerSecret || !r.hostPeerId) {
        setMsg(r.error ?? "加入失敗"); setBusy(false); return;
      }
      roomRef.current = {
        code: r.code, peerId: r.peerId, peerSecret: r.peerSecret,
        hostPeerId: r.hostPeerId,
        isHost: false, name: r.name ?? myDisplayName(),
      };
      sinceRef.current = 0;
      setCode(r.code); setIsHost(false); setPhase("joining");
      const pc = new RTCPeerConnection(MP_ICE);
      const conn: MpConn = {
        pc, dc: null, name: r.hostName ?? "房主", state: "連線中",
      };
      connsRef.current.set(r.hostPeerId, conn);
      const onDc = wireConn(r.hostPeerId, conn);
      onDc(pc.createDataChannel("game"));
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await sendSignal(r.hostPeerId, "offer",
        { sdp: offer, name: roomRef.current.name });
      startLoops();
      setMsg(`已送出連線請求給房主「${r.hostName ?? ""}」，等 P2P 連線建立…`);
    } catch { setMsg("加入失敗，請確認房間碼與網路後再試"); }
    setBusy(false);
  };

  useEffect(() => () => cleanup(true, ""), [cleanup]);

  const panel = open && (
    <div className="acctPanel show" role="dialog" aria-modal="true"
      aria-label="多人模式本地開房">
      <div className="acctHead">
        <b>多人模式（本地開房）· 測試版</b>
        <button type="button" className="acctClose" aria-label="關閉"
          onClick={() => setOpen(false)}>關閉</button>
      </div>
      <p className="acctNote">
        房間由房主自己的裝置本地開（listen server）：房主裝置同時跑遊戲與同步，
        不是雲端開房。伺服器只做房間碼配對與 WebRTC 信令，即時位置走 P2P、不存資料庫。
        最多 8 人；同一個 Wi-Fi/區網最穩，不需要改路由器或公開開 port。
        帳號進度、錢包、工作與貢獻仍走帳號系統。
      </p>
      {phase === "idle" ? (
        <div>
          <label className="acctLabel" htmlFor="mpName">你的名稱（登入後自動用顯示名稱）</label>
          <input id="mpName" className="acctInput" {...FIELDS.mpCreateRoom.name}
            value={guestName} onChange={(e) => setGuestName(e.target.value)}
            placeholder={window.__accountState?.displayName ?? "訪客玩家"} />
          <button type="button" className="acctBtn wide" disabled={busy}
            onClick={() => void createRoom()}>
            建立本地房間（我是房主）
          </button>
          <label className="acctLabel" htmlFor="mpCode">房間碼</label>
          <div className="acctRow">
            <input id="mpCode" className="acctInput" {...FIELDS.mpJoinRoom.code}
              value={joinCode} autoCapitalize="characters"
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="例如 AB3K9Q" />
            <button type="button" className="acctBtn" disabled={busy}
              onClick={() => void joinRoom()}>加入房間</button>
          </div>
          <p className="acctNote">
            未來 Electron 版可用 ATC-220 當更穩定的本地房主；手機也可開房，
            但鎖屏/切背景可能斷線，房主離開房間就結束。
          </p>
        </div>
      ) : (
        <div>
          <p className="acctNote">
            {isHost ? "你是房主，房間在這台裝置本地運行。" : "你已加入房主的本地房間。"}
            <br />房間碼
          </p>
          <div className="mpCode" aria-label={`房間碼 ${code}`}>{code}</div>
          <p className="acctNote">
            玩家（{roster.length || 1}/8）：
            {roster.length
              ? roster.map((p) => `${p.name}${p.role === "host" ? "（房主）" : ""}`).join("、")
              : "讀取中…"}
          </p>
          {Object.values(connStates).map((s) => (
            <p key={s} className="acctNote">連線：{s}</p>
          ))}
          {phase !== "connected" && isHost && (
            <p className="acctNote">等待朋友輸入房間碼加入…</p>
          )}
          <div className="acctRow wrap">
            <button type="button" className="acctBtn" disabled={busy}
              onClick={() => {
                setOpen(false);
                document.getElementById("startBtn")?.click();
              }}>
              開始遊戲
            </button>
            <button type="button" className="acctBtn ghost" disabled={busy}
              onClick={() => cleanup(true, isHost
                ? "已關閉房間，其他玩家會收到房間結束提示。"
                : "已離開房間。")}>
              {isHost ? "關閉房間" : "離開房間"}
            </button>
          </div>
        </div>
      )}
      {msg && <p className="acctMsg" role="status">{msg}</p>}
    </div>
  );

  return (
    <>
      {topBtnsEl && createPortal(
        <button type="button" className="pill" id="mpBtn"
          aria-label="多人模式本地開房"
          onClick={() => setOpen(true)}>
          {phase === "idle" ? "多人" : `多人·${code}`}
        </button>, topBtnsEl)}
      {startEl && createPortal(
        <div className="acctStartRow">
          <span className="mpModeLabel">單人模式：按上方「開始散步」</span>
          <button type="button" className="acctStartBtn"
            onClick={() => setOpen(true)}>
            多人模式（本地開房）
          </button>
        </div>, startEl)}
      {stageEl && panel && createPortal(panel, stageEl)}
    </>
  );
}
