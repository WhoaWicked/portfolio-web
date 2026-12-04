# Plan: Static One-Page Portfolio (Hero, Projects, Experience, Skills, Footer)

spec: `_specs/static-one-page-portfolio.md` · branch: `claude/feature/static-one-page-portfolio` · ownership: ผสม

## Context
walking skeleton เสร็จแล้ว (Gin เสิร์ฟ React เปล่าจาก embed, `web/src/App.tsx` มีแค่ `<h1>`) รอบนี้เปลี่ยนเป็น
portfolio หน้าเดียวแบบ static ข้อมูลแยกอยู่ใน `web/src/content/` และ component รับผ่าน props เพื่อให้เฟส 2
เสียบข้อมูลจาก `/api/repos` ได้ ยังไม่เรียก API

แหล่งเนื้อหาเดียวคือส่วน **"## เนื้อหา (ภาษาอังกฤษ ...)"** ใน CLAUDE.md ซึ่ง developer อัปเดตแล้ว
**ใช้ข้อความตรงตัว ไม่แปล ไม่สรุป ไม่เขียนประโยคใหม่** การแยกบรรทัดเป็น field (เช่น role/องค์กร/ช่วงเวลา) ทำได้แต่ห้ามเปลี่ยนคำ
contact = Email + GitHub + LinkedIn, ไม่มี demo

งานแบ่ง 3 รอบตาม ownership รอบ 2 เป็นของ developer ทั้งหมด **ผมหยุดหลังรอบ 1 และไม่แตะ `web/src/components/`**

## Step 0 — เตรียมเอกสาร (ทำตามลำดับ)
- copy plan นี้ไปที่ `_plans/static-one-page-portfolio.md`
- **CLAUDE.md** (แก้เฉพาะจุดเหล่านี้):
  1. ส่วนอังกฤษ `### Profile`: บรรทัด `- LinkedIn: [ใส่ URL หรือลบบรรทัดนี้]` → `- LinkedIn: https://www.linkedin.com/in/somkiad-chueyked-6b1709393`
  2. ย้ายกฎ "ห้ามใส่เบอร์โทร ห้ามใส่ข้อมูลส่วนตัวอื่น" (บรรทัด 36) ไปเป็น bullet ใต้ "## กติกาการช่วยเขียนโค้ด (สำคัญที่สุด)"
  3. จากนั้นลบส่วน "## เนื้อหา (ใช้ตามนี้เท่านั้น ห้ามเพิ่มเอง)" ภาษาไทยเดิม (บรรทัด 17-36)
  4. `cmd/main.go` → `cmd/portfolio/main.go` ในส่วน "การเสิร์ฟหน้าเว็บ", "โครงโฟลเดอร์" และ bullet "เขียนได้" (การผูกใน cmd/...)
  5. "Dev / Build" บรรทัด Build → `npm run build` ที่ root คำสั่งเดียว (build Vite ใน web/ แล้วต่อด้วย go build ได้ `bin/portfolio(.exe)`)
  6. "กติกาการช่วยเขียนโค้ด" เพิ่ม 2 bullet:
     - logic การดึง GitHub / cache / TTL / timeout / fallback เป็นส่วนที่ developer เขียนเองไม่ว่าจะวางไฟล์ไว้ที่ไหน
     - ถ้าไฟล์ที่จะแตะไม่อยู่ในรายการ "เขียนได้" หรือ "ห้ามเขียน" ให้ถามก่อน
- **`_specs/static-one-page-portfolio.md`**:
  - project ใช้ `highlights` (bullet ตรงตัวจาก CLAUDE.md) แทน "คำอธิบาย 2-3 บรรทัด" ทั้งใน Functional Requirements และ test case ของ `ProjectCard`
  - Profile intro = Summary ใน CLAUDE.md ตรงตัว
  - Hero/Footer/test case: ลิงก์ Email + GitHub + LinkedIn (คงไว้ ใช้ URL ใหม่)
  - Decisions: CLAUDE.md ส่วนอังกฤษเป็นแหล่งเนื้อหาเดียว และ ownership ข้อ "อัปเดต CLAUDE.md" เปลี่ยนเป็นงานแก้ CLAUDE.md ตาม Step 0

## รอบ 1 (🤖) — content + Vitest
### 1.1 `web/src/content/` (types + data)
- `types.ts` (developer ใช้เป็น type ของ props):
  - `Link` { label, href } — ใช้กับ contact และ repo
  - `Screenshot` { src, alt }
  - `Profile` { name, role, summary, links: Link[] } — links = Email (`mailto:`) + GitHub + LinkedIn
  - `Project` { name, repos: Link[], tech: string[], highlights: string[], demoUrl?, screenshot? }
  - `Experience` { role, organization, mode, period, highlights: string[] }
  - `Education` { institution, period, degree, faculty, note } — `note` = "GPA: 3.61 (First Class Honors) | Completed in 3.5 years" ตรงตัว
  - `SkillGroup` { name, skills: string[] }
- ไฟล์ข้อมูล: `profile.ts`, `projects.ts`, `experience.ts` (internship + education), `skills.ts`, `index.ts` re-export
- ค่าที่ copy ตรงตัวจาก CLAUDE.md:
  - Profile: Name, Role, Email, GitHub, LinkedIn, Summary ทั้งย่อหน้า
  - Projects ตามลำดับ Log Monitoring → Fashion E-commerce → Pet Adoption; repos label `Backend`/`Frontend` และ `Repo` สำหรับ Pet Adoption; tech และ highlights ทุก bullet
  - Experience: "Full-Stack Developer Intern" / "MS Track" / "remote" / "Apr - Jun 2025" + 3 bullets
  - Education: "Kasetsart University" / "2022 - 2025" / "Bachelor of Information Technology" / "Faculty of Liberal Arts and Science" / note
  - Skills: 5 กลุ่ม
- ไม่มี `demoUrl`, `screenshot` และเบอร์โทร

### 1.2 Vitest + React Testing Library (config เท่านั้น)
- devDependencies ใน `web/`: `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/dom`, `@testing-library/jest-dom` (เลือกเวอร์ชันที่รองรับ Vite 8 — ตรวจ peer deps ตอนติดตั้ง)
- `web/vite.config.ts`: เพิ่มส่วน `test` (environment `jsdom`, `setupFiles`) คู่กับ proxy เดิม
- `web/src/setupTests.ts`: โหลด jest-dom matchers แบบ vitest และ `cleanup()` หลังแต่ละเทสต์ (`globals: false` ให้ import ชัดเจน)
- `web/package.json` scripts: `"test": "vitest run"`, `"test:watch": "vitest"`
- ตรวจว่า `tsc -b` ใน `npm run build` ยังผ่าน และไฟล์เทสต์ไม่เข้า bundle
- **smoke test ฝั่ง AI** `web/src/content/content.test.ts`: 3 project ตามลำดับ, repos 2/2/1, ไม่มี demo/screenshot, benchmark bullet มี "locally", profile links = Email (`mailto:`) + GitHub + LinkedIn ครบ 3 อันและไม่มีอย่างอื่น (เช่น `tel:`), 5 skill groups, และใช้ jest-dom matcher 1 ครั้งยืนยัน setup — ไม่แตะ component

### ตรวจรอบ 1
- `npm test` และ `npm run build` ใน `web/`, `go vet ./...`, `go test ./...` ผ่าน
- **หยุดรอ developer** พร้อมสรุป types ที่ใช้เป็น props

## รอบ 2 (✍️ developer) — ผมไม่เขียนโค้ด
- `web/src/components/`: `Hero`, `ProjectCard`, `ProjectList`, `Experience`, `Skills`, `Footer` + `*.test.tsx` ข้างแต่ละไฟล์ตาม Testing Guidelines ใน spec
- ผมช่วยได้แค่ hint/คำถามนำ และรีวิวเมื่อถูกขอ (ไม่แก้ไฟล์)

## รอบ 3 (🤖) — App + CSS + index.html (หลัง components เสร็จ)
- อ่าน props และ markup/className ที่ developer เขียน (อ่านอย่างเดียว) ก่อนเริ่ม
- `web/src/App.tsx`: ประกอบ Hero → ProjectList → Experience → Skills → Footer ส่งข้อมูลจาก `content/`
- `web/src/styles/`: `tokens.css` (CSS variables ชุด light/dark ผ่าน `prefers-color-scheme`) + `index.css` (layout)
  - mobile-first, ไม่มี horizontal scroll ที่ 360px (`overflow-wrap` สำหรับ bullet ยาวและ URL, การ์ดคอลัมน์เดียวบนจอแคบ)
  - `scroll-margin-top` ให้ section, smooth scroll เฉพาะ `prefers-reduced-motion: no-preference`
  - `:focus-visible` ชัดเจน, contrast อ่านได้ทั้งสองโหมด
- `web/index.html`: `<meta name="description">` = ประโยคแรกของ Summary ตรงตัว ("Information Technology graduate (First Class Honors, GPA 3.61) seeking a junior Full Stack/Backend role.")

## ไฟล์ที่สร้าง/แก้ (ฝั่ง AI)
`_plans/static-one-page-portfolio.md`, `_specs/static-one-page-portfolio.md`, `CLAUDE.md` (เฉพาะ 6 จุดใน Step 0), `web/src/content/{types,profile,projects,experience,skills,index}.ts`, `web/src/content/content.test.ts`, `web/src/setupTests.ts`, `web/vite.config.ts`, `web/package.json`/`package-lock.json`, `web/src/App.tsx`, `web/src/styles/{tokens,index}.css`, `web/index.html`

## Verification
1. รอบ 1: `npm test` (content test ผ่าน), `npm run build` ใน `web/`, `go vet ./...`, `go test ./...`; diff ข้อความใน `content/` เทียบ CLAUDE.md ต้องตรงตัว
2. รอบ 3: `npm test` (เทสต์ของ developer + content test), `npm run build` ที่ root → รัน `bin/portfolio.exe` แล้วเปิด `/` ดูครบ 5 section
3. ตรวจด้วยมือ: DevTools 360px ไม่มี horizontal scroll, สลับ light/dark ของระบบ, กด `#projects`/`#contact` แล้วไปถูก section, Network tab ไม่มี request ไป `/api`
4. ไม่ commit จนกว่าผู้ใช้สั่ง
