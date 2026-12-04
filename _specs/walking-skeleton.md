# Spec for walking-skeleton

branch: claude/feature/walking-skeleton
ownership: 🤖 AI may implement (setup, config, embed wiring ใน `web/embed.go` และ `cmd/portfolio/main.go`, handler `/api/health` และการเสิร์ฟไฟล์ใน `internal/handler/`, Vite scaffold, build script) ไม่แตะ `internal/github/`, `web/src/components/`, `web/src/hooks/`

## Summary
- ทำโครงที่รันได้ครบตั้งแต่ต้นจนจบ (walking skeleton): ไบนารี Go ไฟล์เดียวที่ใช้ Gin เสิร์ฟหน้า React เปล่า (Vite + TypeScript) ซึ่งฝังไว้ด้วย `go:embed` และมี endpoint `GET /api/health`
- รอบนี้ยังไม่มีเนื้อหา portfolio และยังไม่มี `/api/repos` เป้าหมายคือพิสูจน์ว่า embed, routing, SPA fallback, dev proxy และ build pipeline ทำงานได้
- ต้องอธิบายให้ developer เข้าใจว่า `go:embed` ทำงานอย่างไร (ตามที่ CLAUDE.md กำหนด)

## Functional Requirements
- `web/embed.go` (package `web`) ใช้ `//go:embed all:dist` แล้วเก็บไว้ในตัวแปร `FS`
- มี `web/dist/.gitkeep` อยู่ใน git ส่วนไฟล์อื่นใน `web/dist/` ให้ gitignore เพื่อให้ `go vet` และ `go test ./...` ผ่านได้แม้ยังไม่ได้ build frontend
- มี `web/public/.gitkeep` ด้วย เพื่อให้ Vite copy `.gitkeep` กลับไปใน `web/dist/` ทุกครั้งที่ build (ไม่ปิด `emptyOutDir`)
- scaffold Vite + React + TS ลงใน `web/` โดยห้ามลบ `web/embed.go` และ `web/dist/.gitkeep`
- `cmd/portfolio/main.go` ใช้ `fs.Sub(web.FS, "dist")` แล้วส่ง `fs.FS` ที่ได้เข้าไปให้ handler และลงทะเบียน route ของ API แยกไว้ใต้ `/api/...` ส่วนเส้นทางที่ไม่ match ให้ไปที่ `r.NoRoute`
- handler ที่เสิร์ฟไฟล์ใน `internal/handler/` ต้องรับ `fs.FS` เป็น parameter และห้าม import หรืออ้างถึง `web.FS` เองโดยตรง เพื่อให้เทสต์ส่ง FS จำลองเข้าไปได้
- `GET /api/health` → 200, body `{"status":"ok"}`, content-type JSON
- `GET /api/<อะไรก็ได้ที่ไม่มี>` → 404, body `{"error":"not found"}`, content-type JSON ไม่ใช่ HTML
- `GET /` → `index.html` ของ React
- `GET /some/client/route` (path ที่ไม่ใช่ไฟล์จริงและไม่ได้อยู่ใต้ `/api`) → `index.html` สถานะ 200 (SPA fallback) ใช้กับ GET/HEAD เท่านั้น
- `GET /assets/<ไฟล์จริง>` → ไฟล์นั้น พร้อม content-type ที่ถูกต้อง (เช่น `.js` → JavaScript, `.css` → CSS)
- `GET /assets/<ไฟล์ที่ไม่มีอยู่จริง>` → 404 ไม่ fallback ไป `index.html`
- ไบนารีที่ build แล้วย้ายไปรันในโฟลเดอร์อื่น (ไม่มี `web/dist` อยู่ข้างๆ) ยังเสิร์ฟหน้าเว็บได้ เพราะไฟล์ฝังอยู่ในไบนารี
- Go server อ่าน port จาก env `PORT` ถ้าไม่มีให้ใช้ `8080`
- Dev: `vite.config` ตั้ง proxy ให้ `/api` ชี้ไป `http://localhost:8080` เพื่อรัน `npm run dev` คู่กับ Go server ได้
- มี `package.json` ที่ root ซึ่งมี script `build` คำสั่งเดียว: `npm --prefix web run build && go build -o bin/ ./cmd/portfolio` รันได้ทั้ง Windows และ Linux (CI)
- ไบนารีออกมาที่ `bin/portfolio.exe` (Windows) / `bin/portfolio` (Linux) และ gitignore `bin/`

## Possible Edge Cases
- ตอน scaffold Vite ลงในโฟลเดอร์ `web/` ที่มีไฟล์อยู่แล้ว `create-vite` อาจถามว่าจะลบไฟล์เดิมหรือไม่ ต้องไม่ให้ `embed.go` และ `dist/.gitkeep` หายไป
- `vite build` ปกติจะล้าง `web/dist/` ทั้งโฟลเดอร์ (`emptyOutDir`) ทำให้ `.gitkeep` หายหลัง build → แก้ด้วย `web/public/.gitkeep`
- ถ้าปิด `emptyOutDir` ไฟล์ asset ที่มี hash จาก build รอบก่อนจะค้างใน dist และถูก embed เข้าไบนารีด้วย → ห้ามปิด
- `/api` และ `/api/` (ไม่มี path ต่อท้าย) ควรได้ 404 JSON เหมือน path อื่นใต้ `/api` ไม่ใช่ `index.html`
- method อื่นบน route ที่มีอยู่ เช่น `POST /api/health` → 404 JSON
- method อื่นที่ไม่ใช่ GET/HEAD บน path ที่ไม่ใช่ `/api` เช่น `POST /some/client/route` → 404 ไม่ใช่ `index.html`
- ไฟล์ใต้ `/assets/` ที่ไม่มีอยู่จริง: ถ้าตอบเป็น `index.html` สถานะ 200 เบราว์เซอร์จะได้ HTML แทน JS แล้ว error ที่ดูยาก → ต้องตอบ 404
- รัน `go build` ก่อน `npm run build`: ไบนารีจะมีแค่ `.gitkeep` จึงเสิร์ฟหน้าเว็บไม่ได้ → ใช้ `npm run build` ที่ root เสมอ
- request `/index.html` ตรงๆ: `http.FileServer` จะ redirect ไป `/`
- content-type ของ `.js` บน Windows อาจขึ้นกับ registry ของเครื่องเมื่อใช้ `mime.TypeByExtension` → เทสต์ content-type ต้องจับได้ ถ้าเจอค่อยแก้

## Acceptance Criteria
- `GET /api/health` ได้ 200 และ `{"status":"ok"}`
- `GET /api/unknown` ได้ 404, `{"error":"not found"}` และ content-type เป็น JSON
- `GET /` ได้ 200 และเป็น HTML ของ React (มี root element ของ Vite)
- `GET /some/client/route` ได้ 200 และเป็น `index.html` ตัวเดียวกับ `/`
- `GET /assets/<ไฟล์จริงจาก build>` ได้ 200 และ content-type ตรงกับนามสกุลไฟล์
- `GET /assets/<ไฟล์ที่ไม่มี>` ได้ 404
- copy ไบนารีไปโฟลเดอร์อื่นแล้วรัน ข้อข้างบนยังผ่านทั้งหมด
- ตั้ง env `PORT` เป็นค่าอื่นแล้ว server ฟังที่ port นั้น
- `npm run dev` + Go server: เปิดหน้า Vite แล้วเรียก `/api/health` ผ่าน proxy ได้
- `npm run build` ที่ root รันบน Windows ได้และได้ `bin/portfolio.exe` ที่ใช้งานได้
- `web/embed.go` และ `web/dist/.gitkeep` ยังอยู่ใน git หลัง scaffold และหลัง build (`git status` ไม่ขึ้นว่า `.gitkeep` ถูกลบ)
- `go vet ./...`, `go test ./...` และ `npm run build` ผ่าน และ `go vet` / `go test` ผ่านได้แม้ยังไม่ได้ build frontend

## Open Questions
- ไม่มี (ตัดสินใจแล้ว ดู Decisions)

## Decisions
- Build: root `package.json` มี script `"build": "npm --prefix web run build && go build -o bin/ ./cmd/portfolio"` → รันได้ทั้ง Windows และ Linux (CI) เพราะ npm script ใช้ `&&` ได้ทั้ง cmd และ sh
- ไบนารี: `bin/portfolio.exe` (Windows) / `bin/portfolio` (Linux) — Go เติม .exe ให้เองเมื่อ `-o` เป็นโฟลเดอร์; gitignore `bin/`
- `.gitkeep`: ใส่ไว้ที่ `web/public/.gitkeep` ให้ Vite copy ไป dist ทุกครั้งที่ build (ไม่ปิด `emptyOutDir`)
- `/assets/` ที่ไม่มีไฟล์จริง → 404
- Port: อ่านจาก env `PORT` ถ้าไม่มีใช้ `8080`
- 404 body ใต้ `/api`: `{"error":"not found"}`
- Package manager: npm
- SPA fallback ใช้กับ GET/HEAD เท่านั้น method อื่นที่ไม่ match → 404
- handler เสิร์ฟไฟล์รับ `fs.FS` เป็น parameter (ไม่อ้าง `web.FS` ตรงๆ) เพื่อให้เทสต์ได้

## Testing Guidelines
List the test cases only.
- Do NOT write test code for internal/github/ and web/src/components/, web/src/hooks/ — the developer writes those.
- Go tests live next to the file they test (xxx_test.go), React tests as xxx.test.tsx next to the component. No separate tests/ folder.
- `GET /api/health` → 200, `{"status":"ok"}`, content-type JSON
- `POST /api/health` → 404 JSON
- `GET /api/unknown` → 404, `{"error":"not found"}`, content-type JSON (ไม่ใช่ HTML)
- `GET /api` และ `GET /api/` → 404 JSON
- `GET /` → 200, ได้ `index.html`
- `GET /some/client/route` → 200, ได้ `index.html`
- `HEAD /some/client/route` → 200
- `POST /some/client/route` → 404
- `GET /assets/app.js` (ไฟล์มีอยู่) → 200 และ content-type เป็น JavaScript
- `GET /assets/app.css` (ไฟล์มีอยู่) → 200 และ content-type เป็น CSS
- `GET /assets/missing.js` → 404
- เทสต์ฝั่ง Go ส่งระบบไฟล์จำลองในหน่วยความจำเข้า handler (ไม่พึ่ง `web/dist` ที่ build จริง) เพื่อให้ `go test ./...` ผ่านโดยไม่ต้อง build frontend
- ตรวจด้วยมือ: ย้ายไบนารีไปโฟลเดอร์อื่นแล้วเปิด `/`, `/some/client/route`, `/api/health`
- ตรวจด้วยมือ: ตั้ง `PORT` เป็นค่าอื่นแล้วรัน
- ตรวจด้วยมือ: dev proxy `/api/health` ผ่าน Vite dev server