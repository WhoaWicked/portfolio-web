# Plan: Walking Skeleton (Gin เสิร์ฟ React เปล่าจาก go:embed + /api/health)

spec: `_specs/walking-skeleton.md` · branch: `claude/feature/walking-skeleton` · ownership: 🤖

## Context
repo ตอนนี้มีแค่ `go.mod`, `.gitignore`, `CLAUDE.md` ยังไม่มีโค้ด รอบนี้ทำโครงที่รันได้ครบทั้งเส้น
คือไบนารี Go ไฟล์เดียวที่ฝัง React build ไว้และเสิร์ฟเอง เพื่อพิสูจน์ embed, routing, SPA fallback,
dev proxy และ build pipeline ก่อนจะเริ่มทำ `/api/repos` และเนื้อหา
ไม่แตะ `internal/github/`, `web/src/components/`, `web/src/hooks/`

สภาพเครื่อง: Go 1.26.1, Node 25.2.1, npm 11.6.2, Windows. `_plans/` มีอยู่แล้ว (ว่าง)

## Step 0 — บันทึก plan
- copy plan นี้ไปที่ `_plans/walking-skeleton.md` (plan mode เขียนได้แค่ไฟล์ plan จึงทำเป็นขั้นแรกหลังอนุมัติ)

## Step 1 — Go เสิร์ฟ dist เปล่าจาก embed (รันได้)
- `web/embed.go` (package `web`): `//go:embed all:dist` → `var FS embed.FS` พร้อม comment อธิบายว่าทำไมต้องอยู่ใน `web/` และทำไมใช้ `all:`
- `web/dist/.gitkeep` (root `.gitignore` มี `web/dist/*` + `!web/dist/.gitkeep` อยู่แล้ว)
- `go get github.com/gin-gonic/gin`
- `internal/handler/health.go`: `Health(c *gin.Context)` → 200 `{"status":"ok"}`
- `internal/handler/static.go`: `Static(fsys fs.FS) gin.HandlerFunc` ใช้เป็น `NoRoute` (รับ `fs.FS` ไม่ import `web`) ลำดับการตัดสิน:
  1. path เป็น `/api` หรือขึ้นต้น `/api/` → 404 `{"error":"not found"}`
  2. method ไม่ใช่ GET/HEAD → 404
  3. ไฟล์มีจริงใน fsys (`fs.Stat`, ไม่ใช่ directory) → `http.FileServer(http.FS(fsys))` (ได้ content-type ตามนามสกุล, จัดการ HEAD ให้)
  4. ไม่มีไฟล์และ path ขึ้นต้น `/assets/` → 404
  5. ที่เหลือ → อ่าน `index.html` ส่ง 200 `text/html; charset=utf-8` (ถ้าไม่มี index.html เช่นยังไม่ build → 404 พร้อมข้อความบอกให้ build)
- `internal/handler/router.go`: `NewRouter(fsys fs.FS) *gin.Engine` ลงทะเบียน `GET /api/health` + `NoRoute(Static(fsys))`, `SetTrustedProxies(nil)` — แยกออกมาเพื่อให้เทสต์ทดสอบ routing ทั้งชุดได้
  - หมายเหตุ: Gin ตั้ง `HandleMethodNotAllowed=false` เป็นค่าเริ่มต้น ดังนั้น `POST /api/health` จะตกไป `NoRoute` แล้วได้ 404 JSON ตามข้อ 1
- `cmd/portfolio/main.go`: `fs.Sub(web.FS, "dist")` → `handler.NewRouter(sub)` → `Run(":" + port)` โดย port จาก env `PORT` ค่าเริ่มต้น `8080`
- ตรวจ: `go vet ./...`, `go run ./cmd/portfolio` → `/api/health` ได้ 200, `/` ได้ 404 แบบ "ยังไม่ build"

## Step 2 — เทสต์ handler (Go)
- `internal/handler/router_test.go` ใช้ `fstest.MapFS` (`index.html`, `assets/app.js`, `assets/app.css`) + `httptest` + `gin.SetMode(gin.TestMode)`, table-driven ครอบทุกเคสใน Testing Guidelines ของ spec
- เคส content-type `.js`: ถ้าบน Windows registry ทำให้ได้ค่าผิด → เพิ่ม `mime.AddExtensionType` สำหรับ `.js`/`.css` ใน `internal/handler` (แก้เมื่อเทสต์ fail เท่านั้นตาม spec)
- ตรวจ: `go test ./...` ผ่านโดยยังไม่ build frontend

## Step 3 — Scaffold React (Vite + TS) โดยไม่ลบไฟล์เดิม
- รัน `npm create vite@latest` template `react-ts` ลงโฟลเดอร์ชั่วคราวใน scratchpad (ไม่รันใน `web/` ตรงๆ เพื่อเลี่ยง prompt ลบไฟล์) แล้ว copy เข้า `web/`; ถ้ามี prompt rolldown/install-now ตอบ no
- แก้ `web/.gitignore` ของ template: ลบบรรทัด `dist` ออก (ไม่งั้นจะ ignore `web/dist/.gitkeep`) ให้ root `.gitignore` คุมแทน
- เพิ่ม `web/public/.gitkeep` เพื่อให้ Vite copy กลับไป dist ทุก build (ไม่ปิด `emptyOutDir`)
- ทำให้เป็นหน้าเปล่า: `web/src/App.tsx` เหลือ heading placeholder, ลบ demo (`App.css`, `assets/react.svg`, `public/vite.svg`, counter); CSS ย้าย/วางใน `web/src/styles/` (ไม่เพิ่มเนื้อหาที่ไม่อยู่ใน CLAUDE.md)
- `web/vite.config.ts`: `server.proxy['/api'] = 'http://localhost:8080'`
- `cd web && npm install`
- ตรวจ: `npm run build` ใน `web/` ผ่าน, `git status` ยังเห็น `web/embed.go` และ `web/dist/.gitkeep` ไม่ถูกลบ

## Step 4 — คำสั่ง build เดียว
- root `package.json` (`"private": true`): script `"build": "npm --prefix web run build && go build -o bin/ ./cmd/portfolio"`
- เพิ่ม `bin/` ใน root `.gitignore`
- ตรวจ: `npm run build` ที่ root ได้ `bin/portfolio.exe`

## Step 5 — อธิบาย embed ให้ผู้พัฒนา
- สรุปสั้นๆ: `go:embed` อ่านไฟล์ตอน compile, path ห้ามขึ้นโฟลเดอร์แม่ → ต้องมี `web/embed.go`, `all:` เพื่อรวม `.gitkeep`, `fs.Sub` ตัด prefix `dist`, ทำไมต้อง build frontend ก่อน go build, และทำไม handler รับ `fs.FS`

## ไฟล์ที่สร้าง/แก้
`_plans/walking-skeleton.md`, `web/embed.go`, `web/dist/.gitkeep`, `web/public/.gitkeep`, `internal/handler/{health,static,router,router_test}.go`, `cmd/portfolio/main.go`, `go.mod`/`go.sum`, `web/*` (Vite scaffold, `vite.config.ts`, `.gitignore`, `src/App.tsx`, `src/styles/`), root `package.json`, `.gitignore`

## Verification (end-to-end)
1. `go vet ./...` และ `go test ./...` ผ่าน ทั้งก่อนและหลัง build frontend
2. `npm run build` ที่ root → `bin/portfolio.exe`; `git status` ไม่ขึ้นว่า `.gitkeep` ถูกลบ
3. copy `bin/portfolio.exe` ไปโฟลเดอร์ชั่วคราวแล้วรัน → curl:
   `/api/health` 200 JSON, `/api/unknown` 404 JSON, `/api` 404 JSON, `/` 200 HTML,
   `/some/client/route` 200 HTML, `/assets/<ไฟล์จริง>.js` content-type JavaScript, `/assets/missing.js` 404,
   `POST /some/client/route` 404
4. รันด้วย `PORT=9090` แล้ว `/api/health` ตอบที่ 9090
5. รัน Go server + `npm run dev` ใน `web/` → curl `http://localhost:5173/api/health` ผ่าน proxy ได้ 200
6. ไม่ commit จนกว่าผู้ใช้สั่ง
