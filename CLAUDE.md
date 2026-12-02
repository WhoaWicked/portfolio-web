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

## เนื้อหา (ใช้ตามนี้เท่านั้น ห้ามเพิ่มเอง)
- ชื่อ: Somkiad Chueyked | Junior Full Stack / Backend Developer
- แนะนำตัว: IT graduate (First Class Honors) สร้าง REST APIs ด้วย NestJS, Node.js
  และ Go บน PostgreSQL เน้นงาน backend: transaction, concurrency และเทสต์
- โปรเจกต์ 3 ตัว (แต่ละตัวมี ชื่อ, 2-3 บรรทัดอธิบาย, tech stack, ลิงก์ GitHub,
  ลิงก์ demo ถ้ามี):
  1. Pet Adoption Platform: NestJS, PostgreSQL (raw SQL), React, Jest, Gemini API;
     อนุมัติคำขอเป็น transaction + row locking, มีเทสต์ยืนยันว่าอนุมัติพร้อมกัน
     สำเร็จได้แค่ 1; AI สรุปคำขอให้เจ้าของอ่าน; demo: [ใส่ URL]
  2. Real-Time Log Monitoring & Alerting: Go, Gin, PostgreSQL, Redis, WebSocket;
     worker pool + buffered channels; benchmark บนเครื่องตัวเอง 2,860 req/s
     (ระบุว่า locally)
  3. Fashion E-commerce Platform: Next.js, Express, Supabase, Stripe;
     RBAC 3 ระดับ, Stripe Payment Intent + webhook
- ประสบการณ์: Full-Stack Developer Intern, MS Track (remote), Apr–Jun 2025,
  สร้าง IoT dashboard บน InfluxDB
- การศึกษา: Kasetsart University, B.IT 2022–2025, GPA 3.61 (First Class Honors)
- ติดต่อ: somkiad.chueyked@gmail.com, github.com/WhoaWicked,
  linkedin.com/in/somkiad-chueyked-6b1709393
- ห้ามใส่เบอร์โทร ห้ามใส่ข้อมูลส่วนตัวอื่น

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
- cmd/main.go: fs.Sub(web.FS, "dist") แล้วให้ r.NoRoute เสิร์ฟไฟล์ด้วย
  http.FileServer(http.FS(sub)) ส่วน route ของ API ลงทะเบียนแยก (/api/...)
- ต้องอธิบายผมให้เข้าใจว่า embed ทำงานยังไงเมื่อเขียนส่วนนี้ให้

## Dev / Build
- Dev: รัน Go ที่ :8080 และ Vite dev server (npm run dev) แยกกัน
  ตั้ง proxy ใน vite.config ให้ /api ชี้ไป localhost:8080
- Build: npm run build (ใน web/) ก่อน แล้วค่อย go build
- Deploy: ยังไม่กำหนด ถามผมก่อนเลือก (ห้ามตัดสินใจเอง)

## Design
- เรียบง่าย อ่านง่าย รองรับมือถือ มีโหมด light/dark
- พื้นหลังขยับเบาๆ ได้ แต่ต้องไม่บังข้อความและปิดได้
- ห้ามใส่รูปสต็อก ห้ามใส่ badge สถิติ/GIF

## โครงโฟลเดอร์
cmd/main.go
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
  การผูกใน cmd/main.go, CSS/styles, Dockerfile, CI
- ห้ามเขียนหรือแก้ logic ใน internal/github/, web/src/components/,
  web/src/hooks/ และไฟล์เทส (*_test.go, *.test.tsx) ของส่วนเหล่านี้
  ถ้าถูกขอ ให้ตอบเป็น hint หรือคำถามนำเท่านั้น ห้ามให้โค้ดที่วางได้ทันที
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