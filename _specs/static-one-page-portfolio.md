# Spec for static-one-page-portfolio

branch: claude/feature/static-one-page-portfolio
ownership: ผสม
- 🤖 AI may implement:
  - แก้ CLAUDE.md ตาม Step 0 ใน `_plans/static-one-page-portfolio.md` (ใส่ LinkedIn, ลบส่วนเนื้อหาภาษาไทยเดิม, อัปเดต path/build ที่ล้าสมัย, เพิ่มกติกา)
  - `web/src/content/`: types และข้อมูลที่ถอดจากส่วน "เนื้อหา" ใน CLAUDE.md เท่านั้น
  - ตั้ง Vitest + React Testing Library (config, setup file, npm script) ไม่เขียนเทสต์ของ component
  - `web/src/App.tsx` ประกอบ section (ทำหลัง components เสร็จ)
  - CSS ใน `web/src/styles/`
  - `web/index.html` (meta description)
- ✍️ developer implements (AI ให้ได้แค่ hint และรีวิว):
  - `web/src/components/`: `Hero`, `ProjectCard`, `ProjectList`, `Experience`, `Skills`, `Footer`
  - เทสต์ของแต่ละ component (`*.test.tsx` วางข้างไฟล์ component)
- ลำดับงาน: (1) 🤖 CLAUDE.md + `content/` + Vitest setup → (2) ✍️ components + เทสต์ → (3) 🤖 `App.tsx` + CSS + `index.html`

## Summary
- เปลี่ยนหน้าเปล่าจาก walking skeleton ให้เป็น portfolio หน้าเดียวแบบ static มี 5 ส่วนคือ Hero, Projects, Experience, Skills และ Footer
- ข้อมูลทั้งหมดอยู่ใน `web/src/content/` แยกจาก component และ component รับข้อมูลผ่าน props เพื่อให้เฟส 2 เสียบข้อมูลจาก `/api/repos` ได้โดยไม่ต้องรื้อ component
- ใช้ anchor (`#projects` ฯลฯ) นำทางภายในหน้า ไม่ใช้ React Router
- รอบนี้ยังไม่เรียก `/api/repos`

## Functional Requirements
- **Content (`web/src/content/`)**
  - มี types ของข้อมูลแต่ละประเภท เช่น profile, project, experience, education, skill group, contact link
  - ข้อมูล copy จากส่วน "เนื้อหา (ภาษาอังกฤษ)" ใน CLAUDE.md ตรงตัว ไม่แปล ไม่สรุป ไม่เขียนประโยคใหม่ ห้ามเพิ่มตัวเลข ฟีเจอร์ tech หรือลิงก์ที่ไม่อยู่ในนั้น
  - Profile intro ใช้ Summary ใน CLAUDE.md ตรงตัว
  - project แต่ละตัวมี: ชื่อ, `highlights: string[]` (bullet จาก CLAUDE.md ตรงตัว ไม่มี description), tech stack, **ลิงก์ repo ได้หลายอัน** (แต่ละอันมี label เช่น Backend / Frontend และ URL), ลิงก์ demo (ไม่บังคับ), screenshot (ไม่บังคับ) พร้อม alt text
  - ตัวเลข benchmark ของ Real-Time Log Monitoring ต้องระบุว่าวัดบนเครื่องตัวเอง (locally)
  - project ที่ไม่มี demo ต้องไม่มีลิงก์ demo (ไม่ใส่ลิงก์ว่างหรือ placeholder)
- **Hero**: ชื่อ, ตำแหน่ง (Junior Full Stack / Backend Developer), Summary, ลิงก์ GitHub / LinkedIn / Email และปุ่มไป `#projects` กับ `#contact`
- **Projects (`#projects`)**: `ProjectList` แสดง `ProjectCard` ตามลำดับใน CLAUDE.md; `ProjectCard` รับข้อมูลของ project ผ่าน props เท่านั้น ไม่ import ข้อมูลเอง
- **Experience (`#experience`)**: internship (ตำแหน่ง, องค์กร, รูปแบบ remote, ช่วงเวลา, bullet) และ education (มหาวิทยาลัย, ปริญญา, ช่วงปี, GPA/เกียรตินิยม) ตาม CLAUDE.md
- **Skills (`#skills`)**: แสดง skill แบ่งเป็นกลุ่มตาม Technical Skills ใน Decisions
- **Footer (`#contact`)**: email (`mailto:`), GitHub และ LinkedIn ตาม CLAUDE.md ห้ามมีเบอร์โทร ที่อยู่ หรือข้อมูลส่วนตัวอื่น
- ลิงก์ภายนอก (GitHub, LinkedIn, demo) เปิดแท็บใหม่อย่างปลอดภัย (`rel="noopener noreferrer"`)
- **Screenshots**: ไฟล์ `.webp` อยู่ใน `web/src/assets/` ทุกรูปมี alt text ที่บรรยายภาพ ห้ามใช้รูปสต็อก
- **App.tsx**: ประกอบ section ตามลำดับ Hero → Projects → Experience → Skills → Footer โดยส่งข้อมูลจาก `content/` เป็น props
- **index.html**: เพิ่ม `<meta name="description">` เป็นประโยคแรกของ Summary ใน CLAUDE.md ตรงตัว
- **Responsive**: ใช้งานได้บนมือถือ (ราว 360px) ถึง desktop โดยไม่มี horizontal scroll
- **Light/dark**: ตาม `prefers-color-scheme` ของระบบด้วย CSS ล้วน
- **Vitest + React Testing Library**: รัน `npm test` ใน `web/` ได้ ใช้ environment แบบ DOM (jsdom) และมี matcher ของ jest-dom ให้ developer ใช้เขียนเทสต์
- ห้ามใส่ badge สถิติ, GIF หรือรูปสต็อก (CLAUDE.md)

## Possible Edge Cases
- project มี repo มากกว่าหนึ่งอัน (Log Monitoring และ Fashion E-commerce แยก be/fe) ส่วน Pet Adoption มีอันเดียว → การ์ดต้องแสดงได้ทั้งสองแบบ
- ยังไม่มี demo URL จริงของทุก project → รอบนี้ไม่แสดงลิงก์ demo เลย แต่ `ProjectCard` ต้องรองรับ demo ไว้
- ยังไม่มีไฟล์ screenshot จริง → card ต้องแสดงได้ดีเมื่อไม่มีรูป และห้ามใช้รูปแทนที่ไม่ใช่ของจริง
- กลุ่ม skill ที่มีหลายรายการ (เช่น Backend) ต้องไม่ล้นบนจอแคบ
- ชื่อ project หรือ tech ยาวทำให้ card ล้นบนจอแคบ
- `tsc -b` ใน `npm run build` อาจ type-check ไฟล์เทสต์ด้วย → type ของ Vitest/jest-dom ต้องไม่ทำให้ build พัง และไฟล์เทสต์ต้องไม่ถูกรวมใน bundle
- รูป `.webp` ที่ import ใน `content/` ต้องถูก Vite ใส่ hash ไว้ใต้ `/assets/` เพื่อให้ Go เสิร์ฟจาก embed ได้
- โหมด light/dark: ต้องอ่านง่ายทั้งสองโหมด

## Acceptance Criteria
- หน้าแรกแสดง Hero, Projects (3 การ์ด), Experience, Skills และ Footer ครบตามลำดับ
- ทุกข้อความ ตัวเลข tech และลิงก์บนหน้าตรวจย้อนกลับไปที่ CLAUDE.md ได้ ไม่มีอะไรเกินมา
- ข้อมูลอยู่ใน `web/src/content/` เท่านั้น และทุก component รับข้อมูลผ่าน props
- การ์ด Log Monitoring และ Fashion E-commerce มีลิงก์ repo 2 อัน (Backend / Frontend) ส่วน Pet Adoption มี 1 อัน
- ไม่มีลิงก์ demo บนหน้าในรอบนี้
- ลิงก์ anchor (`#projects`, `#experience`, `#skills`, `#contact`) พาไปยัง section ที่ถูกต้อง และไม่มี React Router ใน dependencies
- ไม่มีเบอร์โทรหรือที่อยู่บนหน้า
- รูปทุกรูป (ถ้ามี) มี alt text และเป็น `.webp` อยู่ใน `web/src/assets/`
- `index.html` มี meta description
- บนจอกว้าง 360px ไม่มี horizontal scroll และอ่านได้ครบ
- ไม่มีการเรียก `/api/repos` หรือ network request ไปที่ API ใด
- `npm test`, `npm run build` (ใน `web/`), `go vet ./...` และ `go test ./...` ผ่าน
- ไบนารีจาก `npm run build` ที่ root เสิร์ฟหน้าใหม่ได้

## Open Questions
- ไม่มี (ตัดสินใจแล้ว ดู Decisions)

## Decisions
- **แหล่งเนื้อหา**: ส่วน "เนื้อหา (ภาษาอังกฤษ)" ใน CLAUDE.md เป็นแหล่งเดียว ข้อความบนหน้าเป็นภาษาอังกฤษตรงตัว
- **Contact**: Email + GitHub + LinkedIn (`https://www.linkedin.com/in/somkiad-chueyked-6b1709393`)
- **Repo URLs** (จาก resume, developer ยืนยันว่าเป็น public):
  - Real-Time Log Monitoring & Alerting Service: Backend `https://github.com/WhoaWicked/log-monitors-be`, Frontend `https://github.com/WhoaWicked/log-monitors-fe`
  - Fashion E-commerce Platform: Backend `https://github.com/WhoaWicked/be-clothing-store`, Frontend `https://github.com/WhoaWicked/fe-clothing-store`
  - Pet Adoption Platform: `https://github.com/WhoaWicked/pet-adoption`
- **Demo**: ยังไม่แสดงลิงก์ demo ในรอบนี้ (ยังไม่มี URL จริง) เพิ่มทีหลังได้ผ่าน `content/`
- **Screenshots**: ยังไม่มีไฟล์ รอบนี้การ์ดไม่มีรูป developer เพิ่มไฟล์ `.webp` ทีหลัง
- **Experience + Education**: section `Experience` (#experience) ต่อจาก Projects ใส่ internship และ education จาก CLAUDE.md → component `Experience` เป็น ✍️
- **Technical Skills** (จาก resume) แบ่งกลุ่มตามนี้:
  - Languages: Go, TypeScript, JavaScript, SQL, HTML, CSS
  - Backend: Go (Gin, Fiber), Node.js, Express.js, NestJS, RESTful APIs, WebSocket
  - Frontend: Next.js, React, Tailwind CSS
  - Databases: PostgreSQL, Redis, MySQL, Supabase
  - Tools & Infra: Docker, Git/GitHub, Postman, Claude Code (agentic/spec-driven workflows)
- **Nav**: ไม่มี nav ด้านบนในรอบนี้ Hero มีปุ่มไป #projects และ #contact
- **Hero** มีลิงก์ GitHub / LinkedIn / Email ด้วย (ข้อมูลชุดเดียวกับ Footer)
- **Light/dark**: ใช้ `prefers-color-scheme` ด้วย CSS ล้วน ไม่มีปุ่มสลับ
- **tsParticles**: ไม่อยู่ในรอบนี้

## Testing Guidelines
List the test cases only.
- Do NOT write test code for internal/github/ and web/src/components/, web/src/hooks/ — the developer writes those.
- Go tests live next to the file they test (xxx_test.go), React tests as xxx.test.tsx next to the component. No separate tests/ folder.
- `Hero`: แสดงชื่อ ตำแหน่ง และ Summary จาก props
- `Hero`: มีลิงก์ GitHub, LinkedIn และ `mailto:` ที่ href ถูกต้อง และมีลิงก์ไป `#projects` / `#contact`
- `ProjectCard`: แสดงชื่อ highlights ทุกข้อ และ tech stack จาก props
- `ProjectCard`: render ลิงก์ repo ครบทุกอันพร้อม label (ทั้งกรณี 1 อันและ 2 อัน) href ถูกต้อง และเปิดแท็บใหม่แบบ `noopener noreferrer`
- `ProjectCard`: มีลิงก์ demo เมื่อ props มี demo และไม่มีเมื่อไม่มี
- `ProjectCard`: แสดงรูปพร้อม alt text เมื่อมี screenshot และไม่ render `<img>` เมื่อไม่มี
- `ProjectList`: render การ์ดเท่ากับจำนวน project ที่ส่งเข้าไป และมี `id="projects"`
- `ProjectList`: รายการว่างแล้วไม่พัง
- `Experience`: แสดงตำแหน่ง/องค์กร/ช่วงเวลาของ internship และ education จาก props และมี `id="experience"`
- `Skills`: แสดงชื่อกลุ่มและ skill ทุกตัวในแต่ละกลุ่มที่ส่งเข้าไป และมี `id="skills"`
- `Footer`: มีลิงก์ email (`mailto:`), GitHub และ LinkedIn ที่ href ถูกต้อง และไม่มีเบอร์โทร
- smoke test ของ setup (ฝั่ง AI): `npm test` รันได้และ jest-dom matcher ใช้ได้ โดยไม่แตะ component
- ตรวจด้วยมือ: ความกว้าง 360px ไม่มี horizontal scroll, light/dark อ่านได้, anchor link พาไปถูก section