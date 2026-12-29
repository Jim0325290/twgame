/* Docker self-host pack, generated in the browser for the admin
   download. No real passwords or user data: .env.example holds
   placeholders only. Architecture: Go API + PostgreSQL; player
   progress as JSONB, accounts/sessions/roles as tables,
   contributions reviewable + JSON export, player .capy sites
   with admin review + catalog API, multiplayer signaling
   only (rooms stay local-host P2P). */

type PackFile = { path: string; content: string };

const compose = `# 台北101實景散步 — Docker 自架開服包
# Go API + PostgreSQL。預設只開 8080，PostgreSQL 不對外公開。
services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
    image: taipei101-server:latest
    restart: unless-stopped
    ports:
      - "8080:8080"
    environment:
      PORT: "8080"
      DATABASE_URL: postgres://\${POSTGRES_USER:-taipei101}:\${POSTGRES_PASSWORD}@db:5432/\${POSTGRES_DB:-taipei101}?sslmode=disable
      ADMIN_USERNAME: \${ADMIN_USERNAME:-admin}
      ADMIN_PASSWORD: \${ADMIN_PASSWORD}
      ADMIN_DISPLAY_NAME: \${ADMIN_DISPLAY_NAME:-管理員}
      SESSION_SECRET: \${SESSION_SECRET}
    depends_on:
      db:
        condition: service_healthy
    volumes:
      - backups:/backups
    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "3"
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://127.0.0.1:8080/healthz"]
      interval: 15s
      timeout: 5s
      retries: 5
      start_period: 20s

  db:
    image: postgres:16-alpine
    restart: unless-stopped
    environment:
      POSTGRES_USER: \${POSTGRES_USER:-taipei101}
      POSTGRES_PASSWORD: \${POSTGRES_PASSWORD}
      POSTGRES_DB: \${POSTGRES_DB:-taipei101}
    # 樹莓派 1GB 調低記憶體；ATC-220 可把 shared_buffers 提高到 256MB
    command: >
      postgres
      -c shared_buffers=64MB
      -c work_mem=4MB
      -c maintenance_work_mem=32MB
      -c max_connections=30
    volumes:
      - pgdata:/var/lib/postgresql/data
      - backups:/backups
    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "3"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U \${POSTGRES_USER:-taipei101} -d \${POSTGRES_DB:-taipei101}"]
      interval: 10s
      timeout: 5s
      retries: 10
      start_period: 20s

volumes:
  pgdata:
  backups:
`;

const dockerfile = `# syntax=docker/dockerfile:1
# 多架構：docker buildx build --platform linux/amd64,linux/arm64 .
FROM golang:1.23-alpine AS build
WORKDIR /src
COPY go.mod ./
COPY main.go ./
RUN go mod tidy && go mod download
ARG TARGETOS=linux
ARG TARGETARCH
RUN CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH \\
    go build -trimpath -ldflags="-s -w" -o /out/server .

FROM alpine:3.20
RUN apk add --no-cache ca-certificates wget \\
 && adduser -D -H appuser
WORKDIR /app
COPY --from=build /out/server ./server
COPY public ./public
USER appuser
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=5s --retries=5 \\
  CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
CMD ["./server"]
`;

const envExample = `# 複製成 .env 後改掉所有 CHANGE_ME，不要把 .env 公開或上傳 GitHub
POSTGRES_USER=taipei101
POSTGRES_PASSWORD=CHANGE_ME_strong_db_password
POSTGRES_DB=taipei101

# 第一次啟動會用這組建立管理員帳號；之後改這裡不會改密碼，
# 要改管理員密碼請看 README「忘記管理員密碼」
ADMIN_USERNAME=admin
ADMIN_PASSWORD=CHANGE_ME_admin_password_at_least_8_chars
ADMIN_DISPLAY_NAME=管理員

# session token 的 pepper，隨機長字串（例如 openssl rand -hex 32）
SESSION_SECRET=CHANGE_ME_random_long_secret
`;

const goMod = `module taipei101-server

go 1.22

require github.com/jackc/pgx/v5 v5.5.5
`;

const initSql = `-- 台北101自架伺服器 schema（server 啟動時也會自動建立，這份供手動檢查/還原參考）
CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL,
  username_norm TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'player',
  disabled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login_at TIMESTAMPTZ
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL
);
CREATE TABLE IF NOT EXISTS player_progress (
  account_id TEXT PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
  progress JSONB NOT NULL,
  jobs_total INTEGER NOT NULL DEFAULT 0,
  txn_total INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS contributions (
  id TEXT PRIMARY KEY,
  place_id TEXT NOT NULL DEFAULT 'taipei101',
  floor TEXT NOT NULL,
  type TEXT NOT NULL,
  name TEXT NOT NULL,
  name_norm TEXT NOT NULL,
  contributor TEXT NOT NULL DEFAULT '訪客',
  status TEXT NOT NULL DEFAULT 'pending',
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ
);
CREATE TABLE IF NOT EXISTS login_attempts (
  id BIGSERIAL PRIMARY KEY,
  username_norm TEXT NOT NULL,
  ok BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- 多人：只做房間碼配對與 WebRTC 信令，即時位置 P2P、不入庫
CREATE TABLE IF NOT EXISTS mp_rooms (
  code TEXT PRIMARY KEY,
  host_peer_id TEXT NOT NULL,
  host_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  closed BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE TABLE IF NOT EXISTS mp_peers (
  room_code TEXT NOT NULL,
  peer_id TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'guest',
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (room_code, peer_id)
);
CREATE TABLE IF NOT EXISTS mp_signals (
  id BIGSERIAL PRIMARY KEY,
  room_code TEXT NOT NULL,
  from_peer TEXT NOT NULL,
  to_peer TEXT NOT NULL,
  kind TEXT NOT NULL,
  payload TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS mp_signals_room_idx ON mp_signals (room_code, to_peer, id);
-- 玩家虛擬網站（.capy 網址）：只存在遊戲內，不註冊現實網域
CREATE TABLE IF NOT EXISTS player_sites (
  domain TEXT PRIMARY KEY,
  owner_account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  owner_name TEXT NOT NULL,
  title TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'personal',
  description TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  price_paid INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ
);
`;

const backupSh = `#!/bin/sh
# 備份 PostgreSQL 到 backups volume（同時複製一份到 ./backups-out）
set -eu
STAMP=$(date +%Y%m%d-%H%M%S)
docker compose exec -T db pg_dump -U "\${POSTGRES_USER:-taipei101}" -d "\${POSTGRES_DB:-taipei101}" \\
  | gzip > "taipei101-backup-$STAMP.sql.gz"
echo "已備份 taipei101-backup-$STAMP.sql.gz"
`;

const restoreSh = `#!/bin/sh
# 還原：./scripts/restore.sh taipei101-backup-YYYYMMDD-HHMMSS.sql.gz
# 注意：會覆蓋目前資料庫內容，先確認備份檔正確。
set -eu
FILE="$1"
gunzip -c "$FILE" | docker compose exec -T db psql -U "\${POSTGRES_USER:-taipei101}" -d "\${POSTGRES_DB:-taipei101}"
echo "還原完成，請重新啟動 app：docker compose restart app"
`;

const publicReadme = `把遊戲前端 build 產物（index.html 與 assets）放進這個資料夾，
server 會在 http://localhost:8080 直接提供。
前端 API 請指向同網域 /api/...（register/login/progress/contributions/mp）。
沒放前端時，首頁會顯示 API 說明頁，/healthz 與 /api/* 仍可正常使用。
`;

const readme = `# 台北101實景散步 — Docker 自架開服包

Go API server + PostgreSQL。帳號/session/管理員權限用資料表，
玩家進度/道具/工作/交易用 JSONB，貢獻資料可審核並匯出 JSON。
多人模式仍是**本地開房**（房主裝置 listen server，P2P 同步）；
這台 Docker 伺服器只負責帳號、進度、貢獻與房間碼配對/信令，
即時位置不寫入 PostgreSQL。Docker 跑在 ATC-220 時，
也可同時當本地房主的信令/帳號伺服器。

支援 x86_64（ATC-220）與 ARM64（Raspberry Pi 5）。
樹莓派 1GB 同時跑 Nextcloud + PostgreSQL 可能吃緊：
compose 已把 PostgreSQL 記憶體調低（shared_buffers=64MB），
仍建議優先用 ATC-220 或 Oracle 免費主機跑完整服務，
樹莓派只跑信令/輕量帳號時比較穩。

## 安裝 Docker

- ATC-220（Manjaro）：sudo pacman -S docker docker-compose，
  再 sudo systemctl enable --now docker，把自己加入 docker 群組後重新登入。
- Raspberry Pi OS：curl -fsSL https://get.docker.com | sh，
  再 sudo usermod -aG docker $USER 後重新登入。
- 確認：docker --version 與 docker compose version 都要有輸出。

## 第一次啟動

1. 解壓縮這個包，進到資料夾。
2. 複製設定：cp .env.example .env
3. 編輯 .env，改掉所有 CHANGE_ME：
   POSTGRES_PASSWORD、ADMIN_USERNAME、ADMIN_PASSWORD、SESSION_SECRET。
4. 啟動：docker compose up -d --build
5. 開 http://localhost:8080（健康檢查 http://localhost:8080/healthz）。
6. 第一次啟動會用 ADMIN_USERNAME/ADMIN_PASSWORD 建立管理員帳號；
   之後用這組登入後台。包內沒有寫死任何真密碼或使用者資料。

常用指令：

- 看 log：docker compose logs -f app（db 換成 db）
- 停止：docker compose down（資料留在 volume，不會消失）
- 重新啟動：docker compose restart app
- 更新版本：換上新版檔案後 docker compose up -d --build；
  資料庫 schema 啟動時自動補齊（CREATE TABLE IF NOT EXISTS），
  更新前建議先備份。
- 完全清除（危險）：docker compose down -v 會刪掉資料庫 volume。

## 網路

- 預設只開 8080（app）。PostgreSQL 5432 **不要**公開到網路，
  compose 也沒有 publish 它。
- 區網連線：朋友開 http://你的區網IP:8080（例如 http://192.168.1.50:8080），
  防火牆放行 8080 即可，不需要改路由器 port forwarding 給資料庫。
- Cloudflare Tunnel：把 tunnel 的 public hostname 指向 http://localhost:8080，
  和你現有 drive/ami 子網域同一條 tunnel 即可，不必公開家裡 IP。
- 多人本地開房：房主裝置跑遊戲當 listen server；跨網路 P2P 直連失敗時
  需要 TURN 中繼（本包未內建），同 Wi-Fi/區網通常可直連。

## 備份與還原

- 備份：sh scripts/backup.sh（產生 taipei101-backup-時間.sql.gz）
  或手動：docker compose exec -T db pg_dump -U taipei101 -d taipei101 | gzip > backup.sql.gz
- 還原：sh scripts/restore.sh taipei101-backup-YYYYMMDD-HHMMSS.sql.gz
  （會覆蓋目前資料，先確認檔案正確；還原後 docker compose restart app）
- 資料位置：PostgreSQL 在 named volume pgdata，備份 volume 名稱 backups；
  docker volume ls 可查看。換機器時把備份檔帶過去還原即可。

## 忘記管理員密碼

.env 的 ADMIN_PASSWORD 只在第一次建立管理員時生效，之後改它不會改密碼。
忘記時在主機上重設（把新密碼換成你要的，至少 8 字）：

1. docker compose exec db psql -U taipei101 -d taipei101
2. 先把某個一般帳號升管理員：
   UPDATE accounts SET role='admin', disabled=false WHERE username_norm='你的帳號小寫';
3. 若連密碼都忘了，註冊一個新帳號後用上面指令升管理員，再登入後台停用舊帳號。

## 常見問題

- port 8080 被占用：改 compose 的 ports 為 "18080:8080"，開 http://localhost:18080；
  或先找出占用者：ss -tlnp | grep 8080。
- app 一直重啟：docker compose logs app，多半是 .env 密碼沒改、
  DATABASE_URL 對不上，或 db 還沒 healthy（等 20 秒再看）。
- 樹莓派很慢/記憶體不足：關掉 Nextcloud 或把 shared_buffers 再調低；
  長期建議 ATC-220/Oracle 跑 DB，樹莓派當備援。
- 朋友連不到：先確認同區網能開 http://區網IP:8080，再查防火牆與 tunnel 設定；
  多人房間碼配對成功但 P2P 失敗，多半是 NAT，需要 TURN 或同區網玩。

## API 一覽（前端對接）

- GET  /healthz
- POST /api/register {username, displayName, password}
- POST /api/login {username, password} → {token, account}
- POST /api/logout（Authorization: Bearer <token>）
- GET  /api/me
- PUT  /api/progress {progress: {...}}；GET /api/progress
- POST /api/contributions；GET /api/contributions?status=pending&page=0
- POST /api/admin/review {id, decision}（管理員）
- GET  /api/admin/accounts；POST /api/admin/accounts/set {accountId, disabled, role}
- GET  /api/admin/stats；GET /api/admin/export（貢獻 JSON）
- POST /api/mp/rooms；POST /api/mp/join {code}；POST /api/mp/signal；
  GET  /api/mp/poll?code=&peerId=&sinceId=；POST /api/mp/leave
- GET  /api/sites（已核准網站目錄；登入時含自己的待審網站）
- GET  /api/sites?domain=myshop.capy（單一網站）
- GET  /api/sites/check?domain=myshop.capy（查可用性與年費）
- POST /api/sites/renew {domain}（站主續費一年）
- POST /api/sites {domain,title,kind,description,content}（登入；建立後待審）
- PUT  /api/sites {domain,title,description,content}（站主編輯，重新送審）
- GET  /api/admin/sites?status=pending；POST /api/admin/sites/review {domain,decision}
- GET  /api/catalog（商店/房仲/家具目錄 JSON）
- GET  /site/myshop.capy（已核准網站的公開頁面，內容自動跳脫）

## 遊戲專用架網站

這個包同時是遊戲專用架網站包：玩家在遊戲手機瀏覽器買的
.capy 虛擬網址、網站頁面、商店/房仲/家具目錄 API、後台審核
都在同一台 Go + PostgreSQL 裡。詳細說明看 WEBSITE-README.md：
含如何用自己的網域 + Cloudflare Tunnel 對應到現實網站、
審核流程、備份與安全注意事項。包內沒有真密碼或使用者資料，
.env.example 只有佔位符。
`;

const mainGo = `// 台北101實景散步自架伺服器：Go API + PostgreSQL。
// 帳號/session/管理員用資料表，進度與貢獻用 JSONB。
// 多人是本地開房（房主裝置 listen server）；這裡只做房間碼配對與
// WebRTC 信令，即時位置 P2P、不入庫。密碼只存 PBKDF2-HMAC-SHA256。
package main

import (
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"database/sql"
	"encoding/base64"
	"encoding/binary"
	"encoding/hex"
	"encoding/json"
	"errors"
	"html"
	"fmt"
	"log"
	"net/http"
	"os"
	"regexp"
	"strconv"
	"strings"
	"time"

	_ "github.com/jackc/pgx/v5/stdlib"
)

var db *sql.DB
var sessionSecret string

const schemaSQL = \`
CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY, username TEXT NOT NULL,
  username_norm TEXT NOT NULL UNIQUE, display_name TEXT NOT NULL,
  password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'player',
  disabled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), last_login_at TIMESTAMPTZ);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL);
CREATE TABLE IF NOT EXISTS player_progress (
  account_id TEXT PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
  progress JSONB NOT NULL, jobs_total INTEGER NOT NULL DEFAULT 0,
  txn_total INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS contributions (
  id TEXT PRIMARY KEY, place_id TEXT NOT NULL DEFAULT 'taipei101',
  floor TEXT NOT NULL, type TEXT NOT NULL, name TEXT NOT NULL,
  name_norm TEXT NOT NULL, contributor TEXT NOT NULL DEFAULT '訪客',
  status TEXT NOT NULL DEFAULT 'pending', data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), reviewed_at TIMESTAMPTZ);
CREATE TABLE IF NOT EXISTS login_attempts (
  id BIGSERIAL PRIMARY KEY, username_norm TEXT NOT NULL,
  ok BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS mp_rooms (
  code TEXT PRIMARY KEY, host_peer_id TEXT NOT NULL, host_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL, closed BOOLEAN NOT NULL DEFAULT FALSE);
CREATE TABLE IF NOT EXISTS mp_peers (
  room_code TEXT NOT NULL, peer_id TEXT NOT NULL, name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'guest',
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (room_code, peer_id));
CREATE TABLE IF NOT EXISTS mp_signals (
  id BIGSERIAL PRIMARY KEY, room_code TEXT NOT NULL,
  from_peer TEXT NOT NULL, to_peer TEXT NOT NULL, kind TEXT NOT NULL,
  payload TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS mp_signals_room_idx ON mp_signals (room_code, to_peer, id);
CREATE TABLE IF NOT EXISTS player_sites (
  domain TEXT PRIMARY KEY,
  owner_account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  owner_name TEXT NOT NULL, title TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'personal',
  description TEXT NOT NULL DEFAULT '', content TEXT NOT NULL DEFAULT '',
  price_paid INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), reviewed_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ);
\`

func env(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

func main() {
	sessionSecret = env("SESSION_SECRET", "dev-only-change-me")
	dsn := env("DATABASE_URL",
		"postgres://taipei101:taipei101@localhost:5432/taipei101?sslmode=disable")
	var err error
	for i := 0; i < 30; i++ {
		db, err = sql.Open("pgx", dsn)
		if err == nil {
			err = db.Ping()
		}
		if err == nil {
			break
		}
		log.Printf("等 PostgreSQL 中… %v", err)
		time.Sleep(2 * time.Second)
	}
	if err != nil {
		log.Fatalf("連不上 PostgreSQL: %v", err)
	}
	if _, err := db.Exec(schemaSQL); err != nil {
		log.Fatalf("建立 schema 失敗: %v", err)
	}
	bootstrapAdmin()

	mux := http.NewServeMux()
	mux.HandleFunc("/healthz", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, 200, map[string]any{"ok": true})
	})
	mux.HandleFunc("/api/register", handleRegister)
	mux.HandleFunc("/api/login", handleLogin)
	mux.HandleFunc("/api/logout", handleLogout)
	mux.HandleFunc("/api/me", handleMe)
	mux.HandleFunc("/api/progress", handleProgress)
	mux.HandleFunc("/api/contributions", handleContributions)
	mux.HandleFunc("/api/admin/review", handleAdminReview)
	mux.HandleFunc("/api/admin/accounts", handleAdminAccounts)
	mux.HandleFunc("/api/admin/accounts/set", handleAdminSetAccount)
	mux.HandleFunc("/api/admin/stats", handleAdminStats)
	mux.HandleFunc("/api/admin/export", handleAdminExport)
	mux.HandleFunc("/api/mp/rooms", handleMpCreate)
	mux.HandleFunc("/api/mp/join", handleMpJoin)
	mux.HandleFunc("/api/mp/signal", handleMpSignal)
	mux.HandleFunc("/api/mp/poll", handleMpPoll)
	mux.HandleFunc("/api/mp/leave", handleMpLeave)
	mux.HandleFunc("/api/sites", handleSites)
	mux.HandleFunc("/api/sites/check", handleSiteCheck)
	mux.HandleFunc("/api/sites/renew", handleSiteRenew)
	mux.HandleFunc("/api/admin/sites", handleAdminSites)
	mux.HandleFunc("/api/admin/sites/review", handleAdminSiteReview)
	mux.HandleFunc("/api/catalog", handleCatalog)
	mux.HandleFunc("/site/", handleSitePage)
	mux.Handle("/", staticHandler())

	port := env("PORT", "8080")
	log.Printf("台北101伺服器啟動 http://localhost:%s", port)
	log.Fatal(http.ListenAndServe(":"+port, cors(mux)))
}

func bootstrapAdmin() {
	username := env("ADMIN_USERNAME", "")
	password := os.Getenv("ADMIN_PASSWORD")
	if username == "" || len(password) < 8 {
		log.Println("未設定 ADMIN_USERNAME/ADMIN_PASSWORD，略過建立管理員")
		return
	}
	var exists bool
	err := db.QueryRow(
		"SELECT EXISTS(SELECT 1 FROM accounts WHERE username_norm=$1)",
		norm(username)).Scan(&exists)
	if err != nil || exists {
		return
	}
	hash, err := hashPassword(password)
	if err != nil {
		log.Printf("管理員密碼雜湊失敗: %v", err)
		return
	}
	_, err = db.Exec(
		"INSERT INTO accounts(id,username,username_norm,display_name,password_hash,role) VALUES($1,$2,$3,$4,$5,'admin')",
		randomID("a"), username, norm(username),
		env("ADMIN_DISPLAY_NAME", "管理員"), hash)
	if err != nil {
		log.Printf("建立管理員失敗: %v", err)
	} else {
		log.Printf("已建立管理員帳號 %s", username)
	}
}

/* ---------- helpers ---------- */

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

func readJSON(r *http.Request, v any) error {
	defer r.Body.Close()
	dec := json.NewDecoder(http.MaxBytesReader(nil, r.Body, 1<<20))
	return dec.Decode(v)
}

func cors(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS")
		if r.Method == http.MethodOptions {
			w.WriteHeader(204)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func norm(s string) string {
	return strings.ToLower(strings.Join(strings.Fields(strings.TrimSpace(s)), " "))
}

func randomID(prefix string) string {
	b := make([]byte, 12)
	_, _ = rand.Read(b)
	return prefix + base64.RawURLEncoding.EncodeToString(b)[:16]
}

func pbkdf2(password string, salt []byte, iter int) []byte {
	mac := hmac.New(sha256.New, []byte(password))
	mac.Write(salt)
	var block [4]byte
	binary.BigEndian.PutUint32(block[:], 1)
	mac.Write(block[:])
	u := mac.Sum(nil)
	out := make([]byte, len(u))
	copy(out, u)
	for i := 1; i < iter; i++ {
		mac = hmac.New(sha256.New, []byte(password))
		mac.Write(u)
		u = mac.Sum(nil)
		for j := range out {
			out[j] ^= u[j]
		}
	}
	return out
}

const pbkdf2Iter = 120000

func hashPassword(password string) (string, error) {
	salt := make([]byte, 16)
	if _, err := rand.Read(salt); err != nil {
		return "", err
	}
	hash := pbkdf2(password, salt, pbkdf2Iter)
	return fmt.Sprintf("pbkdf2$%d$%s$%s", pbkdf2Iter,
		base64.StdEncoding.EncodeToString(salt),
		base64.StdEncoding.EncodeToString(hash)), nil
}

func verifyPassword(password, stored string) bool {
	parts := strings.Split(stored, "$")
	if len(parts) != 4 || parts[0] != "pbkdf2" {
		return false
	}
	iter, err := strconv.Atoi(parts[1])
	if err != nil || iter < 10000 || iter > 2000000 {
		return false
	}
	salt, err1 := base64.StdEncoding.DecodeString(parts[2])
	expected, err2 := base64.StdEncoding.DecodeString(parts[3])
	if err1 != nil || err2 != nil {
		return false
	}
	actual := pbkdf2(password, salt, iter)
	return subtle.ConstantTimeCompare(actual, expected) == 1
}

func tokenHash(token string) string {
	sum := sha256.Sum256([]byte(sessionSecret + ":" + token))
	return hex.EncodeToString(sum[:])
}

type account struct {
	ID          string     \`json:"id"\`
	Username    string     \`json:"username"\`
	DisplayName string     \`json:"displayName"\`
	Role        string     \`json:"role"\`
	Disabled    bool       \`json:"disabled"\`
	CreatedAt   time.Time  \`json:"createdAt"\`
	LastLoginAt *time.Time \`json:"lastLoginAt"\`
	passwordHash string
}

func scanAccount(row interface{ Scan(...any) error }) (*account, error) {
	var a account
	err := row.Scan(&a.ID, &a.Username, &a.DisplayName, &a.passwordHash,
		&a.Role, &a.Disabled, &a.CreatedAt, &a.LastLoginAt)
	if err != nil {
		return nil, err
	}
	return &a, nil
}

const accountCols = "id, username, display_name, password_hash, role, disabled, created_at, last_login_at"

func accountFromRequest(r *http.Request) *account {
	auth := r.Header.Get("Authorization")
	token := strings.TrimSpace(strings.TrimPrefix(auth, "Bearer "))
	if token == "" {
		token = r.URL.Query().Get("token")
	}
	if token == "" {
		return nil
	}
	row := db.QueryRow(
		"SELECT "+accountCols+" FROM accounts a JOIN sessions s ON s.account_id=a.id "+
			"WHERE s.token_hash=$1 AND s.expires_at>now() AND NOT a.disabled",
		tokenHash(token))
	a, err := scanAccount(row)
	if err != nil {
		return nil
	}
	return a
}

func createSession(accountID string) (string, error) {
	b := make([]byte, 32)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	token := base64.RawURLEncoding.EncodeToString(b)
	_, err := db.Exec(
		"INSERT INTO sessions(token_hash, account_id, expires_at) VALUES($1,$2,now()+interval '30 days')",
		tokenHash(token), accountID)
	return token, err
}

func authResponse(w http.ResponseWriter, a *account, token string) {
	var hasProgress bool
	_ = db.QueryRow(
		"SELECT EXISTS(SELECT 1 FROM player_progress WHERE account_id=$1)",
		a.ID).Scan(&hasProgress)
	writeJSON(w, 200, map[string]any{
		"ok": true, "error": nil, "token": token, "account": a,
		"hasProgress": hasProgress,
	})
}

func fail(w http.ResponseWriter, status int, msg string) {
	writeJSON(w, status, map[string]any{"ok": false, "error": msg})
}

/* ---------- accounts ---------- */

func handleRegister(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Username    string \`json:"username"\`
		DisplayName string \`json:"displayName"\`
		Password    string \`json:"password"\`
	}
	if err := readJSON(r, &in); err != nil {
		fail(w, 400, "格式錯誤")
		return
	}
	in.Username = strings.TrimSpace(in.Username)
	in.DisplayName = strings.TrimSpace(in.DisplayName)
	if len([]rune(in.Username)) < 3 || len([]rune(in.Username)) > 20 ||
		in.DisplayName == "" || len([]rune(in.DisplayName)) > 24 ||
		len(in.Password) < 8 || len(in.Password) > 64 {
		fail(w, 400, "帳號 3-20 字、顯示名稱必填、密碼至少 8 字")
		return
	}
	hash, err := hashPassword(in.Password)
	if err != nil {
		fail(w, 500, "註冊失敗")
		return
	}
	a := &account{ID: randomID("a"), Username: in.Username,
		DisplayName: in.DisplayName, Role: "player", CreatedAt: time.Now()}
	_, err = db.Exec(
		"INSERT INTO accounts(id,username,username_norm,display_name,password_hash) VALUES($1,$2,$3,$4,$5)",
		a.ID, a.Username, norm(a.Username), a.DisplayName, hash)
	if err != nil {
		fail(w, 409, "這個帳號名稱已經被註冊了，換一個試試")
		return
	}
	token, err := createSession(a.ID)
	if err != nil {
		fail(w, 500, "註冊失敗")
		return
	}
	authResponse(w, a, token)
}

func handleLogin(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Username string \`json:"username"\`
		Password string \`json:"password"\`
	}
	if err := readJSON(r, &in); err != nil {
		fail(w, 400, "格式錯誤")
		return
	}
	usernameNorm := norm(in.Username)
	var fails int
	_ = db.QueryRow(
		"SELECT count(*) FROM login_attempts WHERE username_norm=$1 AND NOT ok AND created_at>now()-interval '15 minutes'",
		usernameNorm).Scan(&fails)
	if fails >= 8 {
		fail(w, 429, "登入嘗試太多次，請等 15 分鐘再試")
		return
	}
	row := db.QueryRow("SELECT "+accountCols+" FROM accounts WHERE username_norm=$1",
		usernameNorm)
	a, err := scanAccount(row)
	ok := false
	if err == nil {
		ok = verifyPassword(in.Password, a.passwordHash)
	} else {
		verifyPassword(in.Password, "pbkdf2$120000$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=")
	}
	_, _ = db.Exec("INSERT INTO login_attempts(username_norm, ok) VALUES($1,$2)",
		usernameNorm, ok && err == nil)
	if err != nil || !ok {
		time.Sleep(350 * time.Millisecond)
		fail(w, 401, "帳號或密碼錯誤，請再確認一次")
		return
	}
	if a.Disabled {
		fail(w, 403, "這個帳號已被停用，請聯絡管理員")
		return
	}
	_, _ = db.Exec("UPDATE accounts SET last_login_at=now() WHERE id=$1", a.ID)
	token, err := createSession(a.ID)
	if err != nil {
		fail(w, 500, "登入失敗")
		return
	}
	authResponse(w, a, token)
}

func handleLogout(w http.ResponseWriter, r *http.Request) {
	auth := r.Header.Get("Authorization")
	token := strings.TrimSpace(strings.TrimPrefix(auth, "Bearer "))
	if token != "" {
		_, _ = db.Exec("DELETE FROM sessions WHERE token_hash=$1", tokenHash(token))
	}
	writeJSON(w, 200, map[string]any{"ok": true})
}

func handleMe(w http.ResponseWriter, r *http.Request) {
	a := accountFromRequest(r)
	if a == nil {
		writeJSON(w, 200, map[string]any{"ok": false, "account": nil})
		return
	}
	authResponse(w, a, "")
}

/* ---------- progress (JSONB) ---------- */

func handleProgress(w http.ResponseWriter, r *http.Request) {
	a := accountFromRequest(r)
	if a == nil {
		fail(w, 401, "請先登入")
		return
	}
	if r.Method == http.MethodGet {
		var raw []byte
		var updated time.Time
		err := db.QueryRow(
			"SELECT progress, updated_at FROM player_progress WHERE account_id=$1",
			a.ID).Scan(&raw, &updated)
		if errors.Is(err, sql.ErrNoRows) {
			writeJSON(w, 200, map[string]any{"ok": true, "progress": nil})
			return
		}
		if err != nil {
			fail(w, 500, "讀取進度失敗")
			return
		}
		writeJSON(w, 200, map[string]any{
			"ok": true, "progress": json.RawMessage(raw), "updatedAt": updated,
		})
		return
	}
	var in struct {
		Progress json.RawMessage \`json:"progress"\`
	}
	if err := readJSON(r, &in); err != nil || len(in.Progress) == 0 ||
		len(in.Progress) > 65536 {
		fail(w, 400, "進度格式錯誤")
		return
	}
	var parsed struct {
		Phone struct {
			Txns []json.RawMessage \`json:"txns"\`
			Jobs struct {
				Done int \`json:"done"\`
			} \`json:"jobs"\`
		} \`json:"phone"\`
	}
	_ = json.Unmarshal(in.Progress, &parsed)
	_, err := db.Exec(\`
		INSERT INTO player_progress(account_id, progress, jobs_total, txn_total, updated_at)
		VALUES($1,$2,$3,$4,now())
		ON CONFLICT(account_id) DO UPDATE SET progress=$2, jobs_total=$3,
		  txn_total=$4, updated_at=now()\`,
		a.ID, string(in.Progress), parsed.Phone.Jobs.Done, len(parsed.Phone.Txns))
	if err != nil {
		fail(w, 500, "保存進度失敗")
		return
	}
	writeJSON(w, 200, map[string]any{"ok": true})
}

/* ---------- contributions ---------- */

func handleContributions(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodPost {
		var in map[string]any
		if err := readJSON(r, &in); err != nil {
			fail(w, 400, "格式錯誤")
			return
		}
		name, _ := in["name"].(string)
		floor, _ := in["floor"].(string)
		typ, _ := in["type"].(string)
		if strings.TrimSpace(name) == "" || strings.TrimSpace(floor) == "" {
			fail(w, 400, "請填樓層和名稱")
			return
		}
		contributor, _ := in["contributor"].(string)
		if a := accountFromRequest(r); a != nil {
			contributor = a.DisplayName
		} else if strings.TrimSpace(contributor) == "" {
			contributor = "訪客"
		}
		in["contributor"] = contributor
		in["status"] = "pending"
		id := randomID("c")
		in["id"] = id
		raw, _ := json.Marshal(in)
		_, err := db.Exec(
			"INSERT INTO contributions(id,floor,type,name,name_norm,contributor,data) VALUES($1,$2,$3,$4,$5,$6,$7)",
			id, floor, typ, name, norm(name), contributor, string(raw))
		if err != nil {
			fail(w, 500, "送出失敗")
			return
		}
		writeJSON(w, 200, map[string]any{"ok": true, "id": id})
		return
	}
	status := r.URL.Query().Get("status")
	if status == "" {
		status = "pending"
	}
	a := accountFromRequest(r)
	if status != "approved" && (a == nil || a.Role != "admin") {
		status = "approved"
	}
	page, _ := strconv.Atoi(r.URL.Query().Get("page"))
	if page < 0 {
		page = 0
	}
	rows, err := db.Query(
		"SELECT data FROM contributions WHERE ($1='all' OR status=$1) ORDER BY created_at DESC LIMIT 20 OFFSET $2",
		status, page*20)
	if err != nil {
		fail(w, 500, "讀取失敗")
		return
	}
	defer rows.Close()
	items := []json.RawMessage{}
	for rows.Next() {
		var raw []byte
		if err := rows.Scan(&raw); err == nil {
			items = append(items, json.RawMessage(raw))
		}
	}
	writeJSON(w, 200, map[string]any{"ok": true, "items": items, "page": page})
}

func requireAdmin(w http.ResponseWriter, r *http.Request) *account {
	a := accountFromRequest(r)
	if a == nil || a.Role != "admin" {
		fail(w, 403, "只有管理員可以操作")
		return nil
	}
	return a
}

func handleAdminReview(w http.ResponseWriter, r *http.Request) {
	if requireAdmin(w, r) == nil {
		return
	}
	var in struct {
		ID       string \`json:"id"\`
		Decision string \`json:"decision"\`
	}
	if err := readJSON(r, &in); err != nil ||
		(in.Decision != "approved" && in.Decision != "rejected") {
		fail(w, 400, "格式錯誤")
		return
	}
	_, err := db.Exec(\`
		UPDATE contributions SET status=$2, reviewed_at=now(),
		  data=jsonb_set(data,'{status}',to_jsonb($2::text))
		WHERE id=$1\`, in.ID, in.Decision)
	if err != nil {
		fail(w, 500, "審核失敗")
		return
	}
	writeJSON(w, 200, map[string]any{"ok": true})
}

func handleAdminAccounts(w http.ResponseWriter, r *http.Request) {
	if requireAdmin(w, r) == nil {
		return
	}
	rows, err := db.Query(
		"SELECT "+accountCols+" FROM accounts ORDER BY created_at DESC LIMIT 100")
	if err != nil {
		fail(w, 500, "讀取失敗")
		return
	}
	defer rows.Close()
	items := []*account{}
	for rows.Next() {
		if a, err := scanAccount(rows); err == nil {
			items = append(items, a)
		}
	}
	writeJSON(w, 200, map[string]any{"ok": true, "items": items})
}

func handleAdminSetAccount(w http.ResponseWriter, r *http.Request) {
	admin := requireAdmin(w, r)
	if admin == nil {
		return
	}
	var in struct {
		AccountID string  \`json:"accountId"\`
		Disabled  *bool   \`json:"disabled"\`
		Role      *string \`json:"role"\`
	}
	if err := readJSON(r, &in); err != nil {
		fail(w, 400, "格式錯誤")
		return
	}
	row := db.QueryRow("SELECT "+accountCols+" FROM accounts WHERE id=$1", in.AccountID)
	target, err := scanAccount(row)
	if err != nil {
		fail(w, 404, "找不到這個帳號")
		return
	}
	losingAdmin := target.Role == "admin" && !target.Disabled &&
		((in.Role != nil && *in.Role == "player") ||
			(in.Disabled != nil && *in.Disabled))
	if losingAdmin {
		var admins int
		_ = db.QueryRow(
			"SELECT count(*) FROM accounts WHERE role='admin' AND NOT disabled").
			Scan(&admins)
		if admins <= 1 {
			fail(w, 400, "這是最後一位管理員，不能移除或停用")
			return
		}
		if target.ID == admin.ID {
			fail(w, 400, "不能停用或降級自己的管理員帳號")
			return
		}
	}
	if in.Disabled != nil {
		_, _ = db.Exec("UPDATE accounts SET disabled=$2 WHERE id=$1",
			in.AccountID, *in.Disabled)
		if *in.Disabled {
			_, _ = db.Exec("DELETE FROM sessions WHERE account_id=$1", in.AccountID)
		}
	}
	if in.Role != nil && (*in.Role == "player" || *in.Role == "admin") {
		_, _ = db.Exec("UPDATE accounts SET role=$2 WHERE id=$1",
			in.AccountID, *in.Role)
	}
	writeJSON(w, 200, map[string]any{"ok": true})
}

func handleAdminStats(w http.ResponseWriter, r *http.Request) {
	if requireAdmin(w, r) == nil {
		return
	}
	count := func(query string, args ...any) int {
		var n int
		_ = db.QueryRow(query, args...).Scan(&n)
		return n
	}
	writeJSON(w, 200, map[string]any{
		"ok": true,
		"accounts": count("SELECT count(*) FROM accounts"),
		"admins": count("SELECT count(*) FROM accounts WHERE role='admin'"),
		"pending": count("SELECT count(*) FROM contributions WHERE status='pending'"),
		"approved": count("SELECT count(*) FROM contributions WHERE status='approved'"),
		"rejected": count("SELECT count(*) FROM contributions WHERE status='rejected'"),
		"jobsTotal": count("SELECT coalesce(sum(jobs_total),0) FROM player_progress"),
		"txnTotal": count("SELECT coalesce(sum(txn_total),0) FROM player_progress"),
	})
}

func handleAdminExport(w http.ResponseWriter, r *http.Request) {
	if requireAdmin(w, r) == nil {
		return
	}
	rows, err := db.Query("SELECT data FROM contributions ORDER BY created_at DESC")
	if err != nil {
		fail(w, 500, "匯出失敗")
		return
	}
	defer rows.Close()
	items := []json.RawMessage{}
	for rows.Next() {
		var raw []byte
		if err := rows.Scan(&raw); err == nil {
			items = append(items, json.RawMessage(raw))
		}
	}
	w.Header().Set("Content-Disposition",
		"attachment; filename=taipei101-contributions.json")
	writeJSON(w, 200, items)
}

/* ---------- multiplayer signaling (local host, P2P state) ---------- */

func handleMpCreate(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Name string \`json:"name"\`
	}
	_ = readJSON(r, &in)
	name := strings.TrimSpace(in.Name)
	if a := accountFromRequest(r); a != nil {
		name = a.DisplayName
	}
	if name == "" {
		name = "房主"
	}
	_, _ = db.Exec("DELETE FROM mp_rooms WHERE expires_at<now()")
	alphabet := "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
	code := ""
	for attempt := 0; attempt < 12 && code == ""; attempt++ {
		b := make([]byte, 6)
		_, _ = rand.Read(b)
		candidate := ""
		for _, v := range b {
			candidate += string(alphabet[int(v)%len(alphabet)])
		}
		var exists bool
		_ = db.QueryRow("SELECT EXISTS(SELECT 1 FROM mp_rooms WHERE code=$1)",
			candidate).Scan(&exists)
		if !exists {
			code = candidate
		}
	}
	if code == "" {
		fail(w, 500, "房間碼產生失敗")
		return
	}
	peerID := randomID("p")
	_, err := db.Exec(
		"INSERT INTO mp_rooms(code,host_peer_id,host_name,expires_at) VALUES($1,$2,$3,now()+interval '2 hours')",
		code, peerID, name)
	if err != nil {
		fail(w, 500, "建立房間失敗")
		return
	}
	_, _ = db.Exec(
		"INSERT INTO mp_peers(room_code,peer_id,name,role) VALUES($1,$2,$3,'host')",
		code, peerID, name)
	writeJSON(w, 200, map[string]any{
		"ok": true, "code": code, "peerId": peerID, "name": name,
	})
}

func handleMpJoin(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Code string \`json:"code"\`
		Name string \`json:"name"\`
	}
	if err := readJSON(r, &in); err != nil {
		fail(w, 400, "格式錯誤")
		return
	}
	code := strings.ToUpper(strings.TrimSpace(in.Code))
	var hostPeerID, hostName string
	var closed bool
	err := db.QueryRow(
		"SELECT host_peer_id, host_name, closed OR expires_at<now() FROM mp_rooms WHERE code=$1",
		code).Scan(&hostPeerID, &hostName, &closed)
	if err != nil || closed {
		fail(w, 404, "找不到這個房間，房間碼可能打錯，或房主已離開/房間已過期")
		return
	}
	var peers int
	_ = db.QueryRow("SELECT count(*) FROM mp_peers WHERE room_code=$1", code).
		Scan(&peers)
	if peers >= 8 {
		fail(w, 409, "房間已滿（最多 8 人）")
		return
	}
	name := strings.TrimSpace(in.Name)
	if a := accountFromRequest(r); a != nil {
		name = a.DisplayName
	}
	if name == "" {
		name = "訪客玩家"
	}
	peerID := randomID("p")
	_, err = db.Exec(
		"INSERT INTO mp_peers(room_code,peer_id,name,role) VALUES($1,$2,$3,'guest')",
		code, peerID, name)
	if err != nil {
		fail(w, 500, "加入失敗")
		return
	}
	writeJSON(w, 200, map[string]any{
		"ok": true, "code": code, "peerId": peerID,
		"hostPeerId": hostPeerID, "hostName": hostName, "name": name,
	})
}

func handleMpSignal(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Code     string \`json:"code"\`
		FromPeer string \`json:"fromPeer"\`
		ToPeer   string \`json:"toPeer"\`
		Kind     string \`json:"kind"\`
		Payload  string \`json:"payload"\`
	}
	if err := readJSON(r, &in); err != nil || len(in.Payload) > 16384 ||
		(in.Kind != "offer" && in.Kind != "answer" && in.Kind != "ice") {
		fail(w, 400, "格式錯誤")
		return
	}
	code := strings.ToUpper(in.Code)
	var members int
	_ = db.QueryRow(
		"SELECT count(*) FROM mp_peers WHERE room_code=$1 AND peer_id IN ($2,$3)",
		code, in.FromPeer, in.ToPeer).Scan(&members)
	if members < 2 {
		fail(w, 403, "不在這個房間裡")
		return
	}
	_, err := db.Exec(
		"INSERT INTO mp_signals(room_code,from_peer,to_peer,kind,payload) VALUES($1,$2,$3,$4,$5)",
		code, in.FromPeer, in.ToPeer, in.Kind, in.Payload)
	if err != nil {
		fail(w, 500, "信令失敗")
		return
	}
	writeJSON(w, 200, map[string]any{"ok": true})
}

func handleMpPoll(w http.ResponseWriter, r *http.Request) {
	code := strings.ToUpper(r.URL.Query().Get("code"))
	peerID := r.URL.Query().Get("peerId")
	sinceID, _ := strconv.ParseInt(r.URL.Query().Get("sinceId"), 10, 64)
	var closed bool
	err := db.QueryRow(
		"SELECT closed OR expires_at<now() FROM mp_rooms WHERE code=$1", code).
		Scan(&closed)
	if err != nil {
		writeJSON(w, 200, map[string]any{
			"ok": false, "closed": true, "signals": []any{}, "peers": []any{},
			"lastId": sinceID,
		})
		return
	}
	_, _ = db.Exec(
		"UPDATE mp_peers SET last_seen=now() WHERE room_code=$1 AND peer_id=$2",
		code, peerID)
	rows, err := db.Query(
		"SELECT id, from_peer, kind, payload FROM mp_signals "+
			"WHERE room_code=$1 AND to_peer=$2 AND id>$3 ORDER BY id LIMIT 50",
		code, peerID, sinceID)
	if err != nil {
		fail(w, 500, "讀取信令失敗")
		return
	}
	defer rows.Close()
	signals := []map[string]any{}
	lastID := sinceID
	for rows.Next() {
		var id int64
		var fromPeer, kind, payload string
		if err := rows.Scan(&id, &fromPeer, &kind, &payload); err == nil {
			signals = append(signals, map[string]any{
				"id": id, "fromPeer": fromPeer, "kind": kind, "payload": payload,
			})
			lastID = id
		}
	}
	peerRows, _ := db.Query(
		"SELECT name, role FROM mp_peers WHERE room_code=$1 ORDER BY joined_at", code)
	peers := []map[string]any{}
	if peerRows != nil {
		defer peerRows.Close()
		for peerRows.Next() {
			var name, role string
			if err := peerRows.Scan(&name, &role); err == nil {
				peers = append(peers, map[string]any{"name": name, "role": role})
			}
		}
	}
	writeJSON(w, 200, map[string]any{
		"ok": true, "closed": closed, "signals": signals,
		"peers": peers, "lastId": lastID,
	})
}

func handleMpLeave(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Code   string \`json:"code"\`
		PeerID string \`json:"peerId"\`
	}
	if err := readJSON(r, &in); err != nil {
		fail(w, 400, "格式錯誤")
		return
	}
	code := strings.ToUpper(in.Code)
	var hostPeerID string
	err := db.QueryRow("SELECT host_peer_id FROM mp_rooms WHERE code=$1", code).
		Scan(&hostPeerID)
	if err == nil && hostPeerID == in.PeerID {
		_, _ = db.Exec("UPDATE mp_rooms SET closed=true WHERE code=$1", code)
		_, _ = db.Exec("DELETE FROM mp_peers WHERE room_code=$1", code)
		_, _ = db.Exec("DELETE FROM mp_signals WHERE room_code=$1", code)
		writeJSON(w, 200, map[string]any{"ok": true, "closedRoom": true})
		return
	}
	_, _ = db.Exec("DELETE FROM mp_peers WHERE room_code=$1 AND peer_id=$2",
		code, in.PeerID)
	writeJSON(w, 200, map[string]any{"ok": true, "closedRoom": false})
}

/* ---------- player virtual sites (.capy) + catalog ---------- */

var siteDomainRe = regexp.MustCompile(\`^[a-z0-9][a-z0-9-]{2,29}\.capy$\`)

var siteBlocklist = []string{"bank", "gov", "police", "taipei101",
	"google", "apple", "meta", "facebook", "instagram", "line",
	"youtube", "thsrc", "mrt", "7eleven", "familymart", "capyhome",
	"capyfurniture", "admin", "official", "support", "login", "pay",
	"wallet"}

func sitePrice(domain string) int {
	name := strings.TrimSuffix(domain, ".capy")
	switch {
	case len(name) <= 4:
		return 50000
	case len(name) <= 6:
		return 20000
	default:
		return 8000
	}
}

func validSite(domain, title string) string {
	if !siteDomainRe.MatchString(domain) {
		return "虛擬網址格式：3-30 字英文/數字/連字號 + .capy"
	}
	name := strings.TrimSuffix(domain, ".capy")
	for _, bad := range siteBlocklist {
		if strings.Contains(name, bad) {
			return "這個網址可能冒充現實品牌/政府/銀行，不能使用"
		}
	}
	for _, bad := range []string{"銀行", "政府", "警察", "官方", "客服", "登入", "付款"} {
		if strings.Contains(title, bad) {
			return "標題不可冒充銀行/政府/官方客服"
		}
	}
	return ""
}

type siteRow struct {
	Domain      string    \`json:"domain"\`
	OwnerName   string    \`json:"ownerName"\`
	Title       string    \`json:"title"\`
	Kind        string    \`json:"kind"\`
	Description string    \`json:"description"\`
	Content     string    \`json:"content"\`
	PricePaid   int       \`json:"pricePaid"\`
	Status      string    \`json:"status"\`
	CreatedAt   time.Time  \`json:"createdAt"\`
	ExpiresAt   *time.Time \`json:"expiresAt"\`
	ownerID     string
}

const siteCols = "domain, owner_account_id, owner_name, title, kind, description, content, price_paid, status, created_at, expires_at"

func scanSite(row interface{ Scan(...any) error }) (*siteRow, error) {
	var v siteRow
	err := row.Scan(&v.Domain, &v.ownerID, &v.OwnerName, &v.Title,
		&v.Kind, &v.Description, &v.Content, &v.PricePaid, &v.Status,
		&v.CreatedAt, &v.ExpiresAt)
	if err != nil {
		return nil, err
	}
	return &v, nil
}

func handleSites(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		domain := strings.ToLower(strings.TrimSpace(r.URL.Query().Get("domain")))
		if domain != "" {
			v, err := scanSite(db.QueryRow(
				"SELECT "+siteCols+" FROM player_sites WHERE domain=$1", domain))
			if err != nil {
				fail(w, 404, "找不到這個虛擬網站")
				return
			}
			me := accountFromRequest(r)
			if v.Status != "approved" &&
				(me == nil || (me.ID != v.ownerID && me.Role != "admin")) {
				fail(w, 404, "找不到這個虛擬網站")
				return
			}
			writeJSON(w, 200, map[string]any{"ok": true, "site": v})
			return
		}
		me := accountFromRequest(r)
		rows, err := db.Query("SELECT "+siteCols+
			" FROM player_sites ORDER BY created_at DESC LIMIT 200")
		if err != nil {
			fail(w, 500, "讀取失敗")
			return
		}
		defer rows.Close()
		items := []siteRow{}
		for rows.Next() {
			v, err := scanSite(rows)
			if err != nil {
				continue
			}
			expired := v.ExpiresAt != nil && v.ExpiresAt.Before(time.Now())
			if (v.Status == "approved" && !expired) ||
				(me != nil && (me.ID == v.ownerID || me.Role == "admin")) {
				items = append(items, *v)
			}
		}
		writeJSON(w, 200, map[string]any{"ok": true, "items": items})
	case http.MethodPost:
		me := accountFromRequest(r)
		if me == nil {
			fail(w, 401, "請先登入帳號再買虛擬網址")
			return
		}
		var in struct {
			Domain      string \`json:"domain"\`
			Title       string \`json:"title"\`
			Kind        string \`json:"kind"\`
			Description string \`json:"description"\`
			Content     string \`json:"content"\`
		}
		if err := readJSON(r, &in); err != nil {
			fail(w, 400, "格式錯誤")
			return
		}
		in.Domain = strings.ToLower(strings.TrimSpace(in.Domain))
		in.Title = strings.TrimSpace(in.Title)
		if msg := validSite(in.Domain, in.Title); msg != "" {
			fail(w, 400, msg)
			return
		}
		if in.Kind != "shop" && in.Kind != "realestate" &&
			in.Kind != "furniture" && in.Kind != "personal" {
			in.Kind = "personal"
		}
		var mine int
		_ = db.QueryRow("SELECT count(*) FROM player_sites WHERE owner_account_id=$1",
			me.ID).Scan(&mine)
		if mine >= 5 {
			fail(w, 400, "每個帳號最多 5 個虛擬網站")
			return
		}
		price := sitePrice(in.Domain)
		_, err := db.Exec("INSERT INTO player_sites(domain,owner_account_id,"+
			"owner_name,title,kind,description,content,price_paid,status,expires_at) "+
			"VALUES($1,$2,$3,$4,$5,$6,$7,$8,'pending',now()+interval '1 year')",
			in.Domain, me.ID, me.DisplayName, in.Title, in.Kind,
			in.Description, in.Content, price)
		if err != nil {
			fail(w, 409, "這個虛擬網址已經被買走了")
			return
		}
		writeJSON(w, 200, map[string]any{"ok": true, "price": price,
			"domain": in.Domain, "status": "pending"})
	case http.MethodPut:
		me := accountFromRequest(r)
		if me == nil {
			fail(w, 401, "請先登入")
			return
		}
		var in struct {
			Domain      string \`json:"domain"\`
			Title       string \`json:"title"\`
			Description string \`json:"description"\`
			Content     string \`json:"content"\`
		}
		if err := readJSON(r, &in); err != nil {
			fail(w, 400, "格式錯誤")
			return
		}
		in.Domain = strings.ToLower(strings.TrimSpace(in.Domain))
		if msg := validSite(in.Domain, in.Title); msg != "" {
			fail(w, 400, msg)
			return
		}
		res, err := db.Exec("UPDATE player_sites SET title=$1,description=$2,"+
			"content=$3,status='pending',reviewed_at=NULL "+
			"WHERE domain=$4 AND owner_account_id=$5",
			strings.TrimSpace(in.Title), in.Description, in.Content,
			in.Domain, me.ID)
		if err != nil {
			fail(w, 500, "儲存失敗")
			return
		}
		if n, _ := res.RowsAffected(); n == 0 {
			fail(w, 404, "找不到你的這個網站")
			return
		}
		writeJSON(w, 200, map[string]any{"ok": true, "status": "pending"})
	default:
		fail(w, 405, "method not allowed")
	}
}

/* Registrar (url.gov.capy): availability + yearly price, and renew. */
func handleSiteCheck(w http.ResponseWriter, r *http.Request) {
	domain := strings.ToLower(strings.TrimSpace(r.URL.Query().Get("domain")))
	done := func(available bool, price int, reason string) {
		writeJSON(w, 200, map[string]any{"ok": true,
			"available": available, "domain": domain,
			"price": price, "reason": reason})
	}
	if domain == "url.gov.capy" || domain == "gov.capy" {
		done(false, 0, "這是遊戲官方網址註冊入口，不能購買")
		return
	}
	if !siteDomainRe.MatchString(domain) {
		done(false, 0, "格式：3-30 字英文/數字/連字號 + .capy")
		return
	}
	if msg := validSite(domain, ""); msg != "" {
		done(false, 0, msg)
		return
	}
	price := sitePrice(domain)
	var exists bool
	_ = db.QueryRow("SELECT EXISTS(SELECT 1 FROM player_sites WHERE domain=$1)",
		domain).Scan(&exists)
	if exists {
		done(false, price, "這個虛擬網址已被買走了")
		return
	}
	done(true, price, "")
}

func handleSiteRenew(w http.ResponseWriter, r *http.Request) {
	me := accountFromRequest(r)
	if me == nil {
		fail(w, 401, "請先登入帳號再續費")
		return
	}
	var in struct {
		Domain string \`json:"domain"\`
	}
	if err := readJSON(r, &in); err != nil {
		fail(w, 400, "格式錯誤")
		return
	}
	domain := strings.ToLower(strings.TrimSpace(in.Domain))
	v, err := scanSite(db.QueryRow(
		"SELECT "+siteCols+" FROM player_sites WHERE domain=$1", domain))
	if err != nil {
		fail(w, 404, "找不到這個虛擬網址")
		return
	}
	if v.ownerID != me.ID {
		fail(w, 403, "這不是你的網站")
		return
	}
	price := sitePrice(domain)
	var expiresAt time.Time
	err = db.QueryRow("UPDATE player_sites SET "+
		"expires_at=GREATEST(COALESCE(expires_at,now()),now())+interval '1 year', "+
		"price_paid=price_paid+$1 WHERE domain=$2 RETURNING expires_at",
		price, domain).Scan(&expiresAt)
	if err != nil {
		fail(w, 500, "續費失敗")
		return
	}
	writeJSON(w, 200, map[string]any{"ok": true, "price": price,
		"expiresAt": expiresAt})
}

func handleAdminSites(w http.ResponseWriter, r *http.Request) {
	if requireAdmin(w, r) == nil {
		return
	}
	status := r.URL.Query().Get("status")
	rows, err := db.Query("SELECT "+siteCols+" FROM player_sites "+
		"WHERE ($1='' OR status=$1) ORDER BY created_at DESC LIMIT 100", status)
	if err != nil {
		fail(w, 500, "讀取失敗")
		return
	}
	defer rows.Close()
	items := []siteRow{}
	for rows.Next() {
		if v, err := scanSite(rows); err == nil {
			items = append(items, *v)
		}
	}
	writeJSON(w, 200, map[string]any{"ok": true, "items": items})
}

func handleAdminSiteReview(w http.ResponseWriter, r *http.Request) {
	if requireAdmin(w, r) == nil {
		return
	}
	var in struct {
		Domain   string \`json:"domain"\`
		Decision string \`json:"decision"\`
	}
	if err := readJSON(r, &in); err != nil ||
		(in.Decision != "approved" && in.Decision != "rejected") {
		fail(w, 400, "格式錯誤")
		return
	}
	_, err := db.Exec("UPDATE player_sites SET status=$1,reviewed_at=now() "+
		"WHERE domain=$2", in.Decision,
		strings.ToLower(strings.TrimSpace(in.Domain)))
	if err != nil {
		fail(w, 500, "審核失敗")
		return
	}
	writeJSON(w, 200, map[string]any{"ok": true})
}

/* Public page for an approved site. All player text is escaped and
   scripts are disabled by CSP: a site can never run code. */
func handleSitePage(w http.ResponseWriter, r *http.Request) {
	domain := strings.ToLower(strings.TrimPrefix(r.URL.Path, "/site/"))
	v, err := scanSite(db.QueryRow(
		"SELECT "+siteCols+" FROM player_sites WHERE domain=$1", domain))
	w.Header().Set("Content-Security-Policy",
		"default-src 'none'; style-src 'unsafe-inline'; img-src data:")
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	if err != nil || v.Status != "approved" ||
		(v.ExpiresAt != nil && v.ExpiresAt.Before(time.Now())) {
		w.WriteHeader(404)
		fmt.Fprint(w, "<h1>找不到這個網站</h1><p>可能還在審核中。</p>")
		return
	}
	body := strings.ReplaceAll(html.EscapeString(v.Content), "\n", "<br>")
	fmt.Fprintf(w, "<!doctype html><html lang=\"zh-Hant\"><head>"+
		"<meta charset=\"utf-8\"><meta name=\"viewport\" "+
		"content=\"width=device-width,initial-scale=1\">"+
		"<title>%s</title><style>body{font-family:system-ui,sans-serif;"+
		"max-width:720px;margin:24px auto;padding:0 16px;line-height:1.7}"+
		".meta{color:#666;font-size:14px}</style></head><body>"+
		"<h1>%s</h1><p class=\"meta\">%s · 站主 %s · 遊戲內虛擬網站</p>"+
		"<p>%s</p><div>%s</div></body></html>",
		html.EscapeString(v.Title), html.EscapeString(v.Title),
		html.EscapeString(v.Domain), html.EscapeString(v.OwnerName),
		html.EscapeString(v.Description), body)
}

const catalogJSON = \`{
  "note": "遊戲內目錄資料（水豚台幣）。待售屋門牌為遊戲生成，非真實住家。",
  "realestate": [
    {"id":"huatan-townhouse","name":"花壇市區透天","addr":"花壇鄉中正路128號（遊戲生成門牌）","type":"透天厝","ping":42,"rooms":"4房2廳3衛","price":8800000,"mgmtMonthly":0},
    {"id":"huatan-oldhouse","name":"花壇老屋翻新","addr":"花壇鄉花壇街66號（遊戲生成門牌）","type":"透天厝","ping":28,"rooms":"3房2廳2衛","price":4600000,"mgmtMonthly":0},
    {"id":"huatan-dongzhang","name":"東彰路大透天","addr":"花壇鄉東彰路210號（遊戲生成門牌）","type":"透天厝","ping":55,"rooms":"5房2廳4衛","price":12800000,"mgmtMonthly":0},
    {"id":"changhua-apartment","name":"彰化市區公寓","addr":"彰化市中正路二段88號（遊戲生成門牌）","type":"公寓","ping":32,"rooms":"3房2廳2衛","price":6800000,"mgmtMonthly":1800},
    {"id":"changhua-studio","name":"彰化小資套房","addr":"彰化市民生路45號（遊戲生成門牌）","type":"套房","ping":15,"rooms":"1房1廳1衛","price":2980000,"mgmtMonthly":900},
    {"id":"changhua-guashan","name":"卦山路景觀宅","addr":"彰化市卦山路120號（遊戲生成門牌）","type":"透天厝","ping":48,"rooms":"4房2廳3衛","price":11600000,"mgmtMonthly":0}
  ],
  "furniture": [
    {"id":"sofa","name":"三人布沙發","price":25800,"dims":"寬220×深95×高85cm"},
    {"id":"armchair","name":"單人扶手椅","price":8900,"dims":"寬85×深90×高95cm"},
    {"id":"table","name":"實木餐桌椅組","price":16800,"dims":"桌160×90×高74cm＋4椅"},
    {"id":"bed","name":"雙人床組","price":32800,"dims":"160×210cm＋床頭櫃"},
    {"id":"wardrobe","name":"四門衣櫃","price":28900,"dims":"寬180×深60×高210cm"},
    {"id":"bookshelf","name":"實木書櫃","price":12400,"dims":"寬120×深32×高180cm"},
    {"id":"desk","name":"書桌椅組","price":9800,"dims":"桌140×70×高75cm"},
    {"id":"lamp","name":"立燈","price":3600,"dims":"高160cm"},
    {"id":"fridge","name":"雙門冰箱","price":34900,"dims":"寬90×深70×高190cm"},
    {"id":"tv","name":"電視＋電視櫃","price":42900,"dims":"55吋電視＋櫃180cm"},
    {"id":"plant","name":"室內盆栽","price":1280,"dims":"高120cm"},
    {"id":"rug","name":"客廳地毯","price":5600,"dims":"200×290cm"}
  ],
  "furnitureStores": [
    {"id":"changhua","name":"水豚家具 CapyHome 彰化店","delivery":true,"deliveryFee":800,"etaSec":90,"installIncluded":true},
    {"id":"huatan","name":"水豚家具 CapyHome 花壇店","delivery":false,"note":"僅自取，大型家具要自己開車載"}
  ],
  "shops": [
    {"name":"C-ELEVEN","note":"Capycash 唯一儲值點（原創戲仿品牌）"},
    {"name":"水豚家 CapyFamily-Mart","note":"原創戲仿品牌"},
    {"name":"阿美素食","addr":"彰化市陳稜路231號","note":"只收現金，週三休息"}
  ]
}\`

func handleCatalog(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	fmt.Fprint(w, catalogJSON)
}

func staticHandler() http.Handler {
	fileServer := http.FileServer(http.Dir("public"))
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if _, err := os.Stat("public/index.html"); err != nil {
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			fmt.Fprint(w, "<h1>台北101自架伺服器運作中</h1>"+
				"<p>API 在 /api/*，健康檢查 /healthz。"+
				"把遊戲前端 build 放進 public/ 後重新 build，即可在這裡玩。</p>")
			return
		}
		fileServer.ServeHTTP(w, r)
	})
}
`;

const websiteReadme = `# 遊戲專用架網站包 — 說明

這是台北101實景散步的**遊戲專用架網站包**（Go + PostgreSQL/Docker）：
玩家虛擬網址（.capy）、網站頁面、商店/房仲/家具目錄 API、
後台審核與備份都在同一包。預設不公開下載，只有管理員登入
遊戲後台才能下載，或由管理員在後台公開後一般玩家才能下載。
包內沒有真密碼或使用者資料，.env.example 只有佔位符。

## 啟動

1. cp .env.example .env，改掉所有 CHANGE_ME（資料庫密碼、
   管理員帳號密碼、SESSION_SECRET 用 openssl rand -hex 32）。
2. docker compose up -d --build
3. 開 http://localhost:8080/healthz 確認 ok。
   PostgreSQL 只在 Docker 內網，**不要**把 5432 公開到網路。

## 玩家網站怎麼運作

- 玩家在遊戲手機瀏覽器用**水豚台幣**買 .capy 虛擬網址
  （7 字以上 8,000；5-6 字 20,000；4 字以下 50,000），
  建立商店/房仲/家具/個人頁；每帳號最多 5 個，買下後一年期，
  到期前可在 url.gov.capy 續費（同年費），到期未續費其他玩家打不開。
- 註冊入口：遊戲瀏覽器首頁「買網址」或輸入 url.gov.capy，
  可查可用性、年費、購買、續費與管理自己的網站。
- 新網站與每次編輯都是 **pending（待審）**，管理員在後台
  「虛擬網站審核」核准後，其他玩家才能用手機瀏覽器開啟；
  站主自己可先預覽。冒充現實品牌/政府/銀行的網址與標題
  會被 server 直接拒絕。
- .capy 是遊戲內虛擬網址，**不會真的註冊現實網域**，
  也不會出現在現實 DNS。現實中已存在的網址在遊戲瀏覽器
  輸入時，會走現實網站流程（可嵌入則嵌入，否則外部開啟）。
- 公開頁面：GET /site/你的網址.capy（僅已核准網站）。
  玩家文字一律跳脫、CSP 禁止 script，網站不能跑程式碼、
  不能放登入表單騙帳密。

## API

- GET  /api/sites                     已核准網站目錄
- GET  /api/sites?domain=myshop.capy  單一網站
- POST /api/sites                     建立（登入，待審）
- PUT  /api/sites                     站主編輯（重新送審）
- GET  /api/admin/sites?status=pending        後台審核清單
- POST /api/admin/sites/review {domain,decision}  核准/拒絕
- GET  /api/catalog                   商店/房仲/家具目錄 JSON
                                      （同 data/catalog.json）
- GET  /site/myshop.capy              已核准網站公開頁

帳號/進度/貢獻/多人信令 API 見 README.md。

## 用自己的網域對應到現實網站

想讓現實網址（例如 game.你的網域）打開這台 server：

1. Cloudflare Tunnel（推薦，不公開家裡 IP）：在既有 tunnel
   新增 public hostname（例如 game.你的網域），service 指向
   http://localhost:8080，和 drive/ami 子網域同一條 tunnel 即可。
2. 或反向代理（Caddy/Nginx）+ Let's Encrypt 憑證，
   把網域指向 localhost:8080；防火牆只開 80/443，
   不要開 PostgreSQL 5432。
3. 之後 https://game.你的網域/site/myshop.capy 就能在
   現實瀏覽器打開已核准的玩家網站；/api/* 也同網域可用。
   注意：這是把**你的 server** 對應到你的網域，
   玩家買的 .capy 仍只是遊戲內虛擬網址，不是現實 DNS 紀錄。

## 審核與安全

- 管理員帳號由 .env 第一次啟動建立；密碼只存 PBKDF2 雜湊，
  session 只存 token 雜湊。不要把 .env 上傳 GitHub 或公開。
- 審核時注意冒充商店/銀行/政府、詐騙連結、要求輸入真實
  帳密或信用卡的內容，一律拒絕。
- 定期備份：sh scripts/backup.sh；還原見 README.md。
  玩家網站、帳號、進度都在 PostgreSQL，備份一檔全包。
- 樹莓派 1GB 同時跑 Nextcloud + PostgreSQL 可能吃緊，
  compose 已調低 PostgreSQL 記憶體；長期建議 ATC-220/Oracle。
`;

const catalogJson = `{
  "note": "遊戲內目錄資料（水豚台幣）。待售屋門牌為遊戲生成，非真實住家。",
  "realestate": [
    {"id":"huatan-townhouse","name":"花壇市區透天","addr":"花壇鄉中正路128號（遊戲生成門牌）","type":"透天厝","ping":42,"rooms":"4房2廳3衛","price":8800000,"mgmtMonthly":0},
    {"id":"huatan-oldhouse","name":"花壇老屋翻新","addr":"花壇鄉花壇街66號（遊戲生成門牌）","type":"透天厝","ping":28,"rooms":"3房2廳2衛","price":4600000,"mgmtMonthly":0},
    {"id":"huatan-dongzhang","name":"東彰路大透天","addr":"花壇鄉東彰路210號（遊戲生成門牌）","type":"透天厝","ping":55,"rooms":"5房2廳4衛","price":12800000,"mgmtMonthly":0},
    {"id":"changhua-apartment","name":"彰化市區公寓","addr":"彰化市中正路二段88號（遊戲生成門牌）","type":"公寓","ping":32,"rooms":"3房2廳2衛","price":6800000,"mgmtMonthly":1800},
    {"id":"changhua-studio","name":"彰化小資套房","addr":"彰化市民生路45號（遊戲生成門牌）","type":"套房","ping":15,"rooms":"1房1廳1衛","price":2980000,"mgmtMonthly":900},
    {"id":"changhua-guashan","name":"卦山路景觀宅","addr":"彰化市卦山路120號（遊戲生成門牌）","type":"透天厝","ping":48,"rooms":"4房2廳3衛","price":11600000,"mgmtMonthly":0}
  ],
  "furniture": [
    {"id":"sofa","name":"三人布沙發","price":25800,"dims":"寬220×深95×高85cm"},
    {"id":"armchair","name":"單人扶手椅","price":8900,"dims":"寬85×深90×高95cm"},
    {"id":"table","name":"實木餐桌椅組","price":16800,"dims":"桌160×90×高74cm＋4椅"},
    {"id":"bed","name":"雙人床組","price":32800,"dims":"160×210cm＋床頭櫃"},
    {"id":"wardrobe","name":"四門衣櫃","price":28900,"dims":"寬180×深60×高210cm"},
    {"id":"bookshelf","name":"實木書櫃","price":12400,"dims":"寬120×深32×高180cm"},
    {"id":"desk","name":"書桌椅組","price":9800,"dims":"桌140×70×高75cm"},
    {"id":"lamp","name":"立燈","price":3600,"dims":"高160cm"},
    {"id":"fridge","name":"雙門冰箱","price":34900,"dims":"寬90×深70×高190cm"},
    {"id":"tv","name":"電視＋電視櫃","price":42900,"dims":"55吋電視＋櫃180cm"},
    {"id":"plant","name":"室內盆栽","price":1280,"dims":"高120cm"},
    {"id":"rug","name":"客廳地毯","price":5600,"dims":"200×290cm"}
  ],
  "furnitureStores": [
    {"id":"changhua","name":"水豚家具 CapyHome 彰化店","delivery":true,"deliveryFee":800,"etaSec":90,"installIncluded":true},
    {"id":"huatan","name":"水豚家具 CapyHome 花壇店","delivery":false,"note":"僅自取，大型家具要自己開車載"}
  ],
  "shops": [
    {"name":"C-ELEVEN","note":"Capycash 唯一儲值點（原創戲仿品牌）"},
    {"name":"水豚家 CapyFamily-Mart","note":"原創戲仿品牌"},
    {"name":"阿美素食","addr":"彰化市陳稜路231號","note":"只收現金，週三休息"}
  ]
}`;

export const DOCKER_PACK_FILES: PackFile[] = [
  { path: "docker-compose.yml", content: compose },
  { path: "Dockerfile", content: dockerfile },
  { path: ".env.example", content: envExample },
  { path: "README.md", content: readme },
  { path: "go.mod", content: goMod },
  { path: "main.go", content: mainGo },
  { path: "db/init.sql", content: initSql },
  { path: "scripts/backup.sh", content: backupSh },
  { path: "scripts/restore.sh", content: restoreSh },
  { path: "public/README.txt", content: publicReadme },
  { path: "WEBSITE-README.md", content: websiteReadme },
  { path: "data/catalog.json", content: catalogJson },
];

