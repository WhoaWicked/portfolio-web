# เว็บ Portfolio ส่วนตัว (Go + Gin + React)

## เป้าหมาย
เว็บ portfolio หน้าเดียว (single page) ของผม (Somkiad Chueyked) สำหรับสมัครงาน
Junior Full Stack / Backend Developer ให้ผู้สัมภาษณ์เห็นผลงานและเปิดลิงก์ได้เร็ว
เป้าหมายรองคือฝึก React ให้กลับมาคล่อง และฝึก Go (Gin, embed)
ผมต้องอธิบายโค้ดได้ทุกส่วนในสัมภาษณ์

## Stack
- Backend: Go + Gin, ไม่ใช้ database
- Frontend: Vite + React + TypeScript (ไม่ใช้ Next.js) อยู่ใน web/
- Go ฝังผลลัพธ์ที่ build แล้ว (web/dist) ลงไบนารีด้วย embed และ Gin เสิร์ฟเอง
  ผลคือ deploy เป็นไฟล์เดียว
- CSS: เขียนเอง (หรือ Tailwind ถ้าตกลงกันใน spec) ไม่ใช้ UI library หนัก
- เอฟเฟกต์พื้นหลัง (ถ้าเอา): เบาๆ เช่น tsParticles ต้องเคารพ prefers-reduced-motion

## ฟีเจอร์ backend (ส่วนที่ผมเขียนเอง)
GET /api/repos ดึงรายชื่อ public repo จาก GitHub API (user WhoaWicked)
- cache ในหน่วยความจำ มีเวลาหมดอายุ (TTL)
- มี timeout และถ้าเรียก API ล้มเหลว ให้คืนข้อมูลเก่าที่ cache ไว้
  หรือรายการสำรองที่เขียนไว้ในโค้ด
- token (ถ้ามี) อ่านจาก env เท่านั้น ห้าม commit
ฝั่ง React เรียก /api/repos ด้วย fetch แล้วแสดงรายการ
(ต้องมี loading, error และ fallback เมื่อ API ล้ม)

## การเสิร์ฟหน้าเว็บ
- web/embed.go (package web) ใช้ //go:embed all:dist เก็บไว้ในตัวแปร FS
  (embed อ้าง path ขึ้นไปโฟลเดอร์แม่ไม่ได้ จึงต้องวางไฟล์นี้ใน web/)
- เก็บ web/dist/.gitkeep ไว้ใน git (ใช้ all: เพื่อให้ไฟล์ที่ขึ้นต้นด้วยจุดถูกนับ)
  เพื่อให้ go vet / go test รันได้แม้ยังไม่ได้ build frontend ส่วนไฟล์อื่นใน dist ให้ gitignore
- cmd/portfolio/main.go: fs.Sub(web.FS, "dist") แล้วให้ r.NoRoute เสิร์ฟไฟล์ด้วย
  http.FileServer(http.FS(sub)) ส่วน route ของ API ลงทะเบียนแยก (/api/...)
- ต้องอธิบายผมให้เข้าใจว่า embed ทำงานยังไงเมื่อเขียนส่วนนี้ให้

## Dev / Build
- Dev: รัน Go ที่ :8080 และ Vite dev server (npm run dev) แยกกัน
  ตั้ง proxy ใน vite.config ให้ /api ชี้ไป localhost:8080
- Build: `npm run build` ที่ root คำสั่งเดียว (build Vite ใน web/ ก่อน แล้วต่อด้วย go build
  ได้ bin/portfolio.exe บน Windows / bin/portfolio บน Linux)
- Deploy: ยังไม่กำหนด ถามผมก่อนเลือก (ห้ามตัดสินใจเอง)

## Design
- เรียบง่าย อ่านง่าย รองรับมือถือ มีโหมด light/dark
- พื้นหลังขยับเบาๆ ได้ แต่ต้องไม่บังข้อความและปิดได้
- ห้ามใส่รูปสต็อก ห้ามใส่ badge สถิติ/GIF

## โครงโฟลเดอร์
cmd/portfolio/main.go
internal/handler/         # handler /api/repos และการเสิร์ฟไฟล์
internal/github/          # client + cache (ผมเขียนเอง)
web/                      # Vite + React + TS
  embed.go
  dist/.gitkeep
  src/components/         # (ผมเขียนเอง)
  src/hooks/              # (ผมเขียนเอง)
  src/styles/

## กติกาการช่วยเขียนโค้ด (สำคัญที่สุด)
- เขียนได้: setup, config (Vite, tsconfig, proxy), web/embed.go,
  การผูกใน cmd/portfolio/main.go, CSS/styles, Dockerfile, CI
- ห้ามเขียนหรือแก้ logic ใน internal/github/, web/src/components/,
  web/src/hooks/ และไฟล์เทส (*_test.go, *.test.tsx) ของส่วนเหล่านี้
  ถ้าถูกขอ ให้ตอบเป็น hint หรือคำถามนำเท่านั้น ห้ามให้โค้ดที่วางได้ทันที
- logic การดึง GitHub / cache / TTL / timeout / fallback เป็นส่วนที่ผมเขียนเอง
  ไม่ว่าจะวางไฟล์ไว้ที่ไหน
- ถ้าไฟล์ที่จะแตะไม่อยู่ในรายการ "เขียนได้" หรือ "ห้ามเขียน" ข้างบน ให้ถามก่อน
- ห้ามใส่เบอร์โทร ห้ามใส่ข้อมูลส่วนตัวอื่น
- ถ้า plan ไหนต้องแตะส่วนต้องห้าม ให้หยุดและบอกผมก่อน
- อธิบายสั้นๆ ว่าโค้ดที่เขียนให้แต่ละส่วนทำอะไร
- รีวิวเมื่อถูกขอ: รีวิวอย่างเดียว ห้ามแก้ไฟล์
- ห้ามอ่านหรือพิมพ์ค่าใน .env ห้ามใส่ key ในไฟล์ที่ commit ได้
- ห้ามแต่งตัวเลข ผลลัพธ์ หรือฟีเจอร์ที่ไม่ได้อยู่ในส่วน "เนื้อหา"

## วิธีทำงาน
1. เขียน spec ลง _specs/ ก่อน แล้วให้ผมอ่านและยืนยัน
2. เขียน plan ลง _plans/ แบ่งเป็นรอบเล็กๆ (เริ่มจาก Go เสิร์ฟหน้าเปล่าจาก embed
   ให้เห็นว่าทำงาน → React หน้าเปล่า → /api/repos → เนื้อหา → ตกแต่ง)
3. ลงมือทีละรอบ รันได้ทุกรอบ ถ้าไม่แน่ใจให้ถามก่อน
4. ก่อนจบ: go vet, go test ./... และ npm run build (ใน web/) ต้องผ่าน

## เนื้อหา (ภาษาอังกฤษ ใช้ตามนี้ตรงตัว ห้ามแต่งเพิ่ม)

### Profile
- Name: Somkiad Chueyked
- Role: Junior Full Stack / Backend Developer
- Email: somkiad.chueyked@gmail.com
- GitHub: https://github.com/WhoaWicked
- LinkedIn: https://www.linkedin.com/in/somkiad-chueyked-6b1709393

### Summary
Information Technology graduate (First Class Honors, GPA 3.61) seeking a junior Full Stack/Backend role. Built REST APIs with NestJS, Node.js and Go on PostgreSQL, covering transactional business logic, JWT authentication, integration tests and an LLM-powered feature, with React/Next.js frontends. Internship experience building IoT dashboards on InfluxDB; comfortable deploying with Docker, Linux VPS and Vercel.

### Projects (ตามลำดับนี้)

#### Real-Time Log Monitoring & Alerting Service
- Repos: Backend https://github.com/WhoaWicked/log-monitors-be | Frontend https://github.com/WhoaWicked/log-monitors-fe
- Tech: Go, Gin, PostgreSQL, Redis, WebSocket, React, Tailwind CSS, Docker
- Built a concurrent log-ingestion pipeline in Go using a worker pool and buffered channels, decoupling API writes from database inserts, with retries on failed inserts
- Implemented per-rule alert windows using Redis INCR counters with expiry, broadcasting WebSocket alerts when a service's error count crosses a configurable threshold
- Added JWT authentication (bcrypt, golang-jwt) to the ingestion and alert-rule endpoints
- Tested the WebSocket hub with go test -race (concurrent broadcast and register/unregister); benchmarked POST /logs locally at 2,860 req/s (p50=16.3ms, p95=23.5ms, p99=53.2ms) with 50 concurrent clients
- Deployed to a DigitalOcean VPS with Docker Compose, systemd and Nginx reverse proxy (Let's Encrypt HTTPS)

#### Fashion E-commerce Platform
- Repos: Backend https://github.com/WhoaWicked/be-clothing-store | Frontend https://github.com/WhoaWicked/fe-clothing-store
- Tech: Next.js, TypeScript, Tailwind CSS, Node.js, Express, Supabase, Stripe
- Designed 3-tier RBAC (Admin, Staff, User) with role-scoped panels and an audit trail of critical actions (stock updates, order status changes, logins)
- Implemented Stripe checkout where the Next.js frontend triggers Express.js Payment Intent creation and confirms orders via Stripe Webhook events
- Built cart, catalog filtering, coupon codes, and post-purchase reviews

#### Pet Adoption Platform
- Repo: https://github.com/WhoaWicked/pet-adoption
- Tech: NestJS, TypeScript, PostgreSQL, React, Jest, Gemini API
- Built a layered NestJS REST API (controller, service, repository) with raw SQL via pg, JWT authentication, and a global exception filter with a consistent error format
- Implemented adoption approval as a single transaction with row-level locking (SELECT … FOR UPDATE): approving one application rejects the others, marks the pet adopted and creates notifications atomically; an integration test on PostgreSQL confirms only one of two concurrent approvals succeeds
- Added on-demand AI summaries of adoption applications for pet owners (Gemini API) with request timeout and validated output, stored per application
- Wrote unit and integration tests with Jest; deployed to Vercel with Neon PostgreSQL

### Experience
Full-Stack Developer Intern — MS Track (remote), Apr - Jun 2025
- Built IoT monitoring dashboards (agriculture, weather, water) on an existing Node-RED to InfluxDB pipeline, with Flux queries for custom time ranges and aggregation windows, Recharts charts and a Leaflet device map
- Implemented JWT authentication with per-user device ownership checks, and validated InfluxDB measurements before registering a device
- Built a vehicle-sensor monitoring app with driver management, threshold alerts (speed, RPM, coolant temperature) and CSV export

### Education
Kasetsart University, 2022 - 2025
Bachelor of Information Technology, Faculty of Liberal Arts and Science
GPA: 3.61 (First Class Honors) | Completed in 3.5 years

### Technical Skills
- Languages: Go, TypeScript, JavaScript, SQL, HTML, CSS
- Backend: Go (Gin, Fiber), Node.js, Express.js, NestJS, RESTful APIs, WebSocket
- Frontend: Next.js, React, Tailwind CSS
- Databases: PostgreSQL, Redis, MySQL, Supabase
- Tools & Infra: Docker, Git/GitHub, Postman, Claude Code (agentic/spec-driven workflows)