# FitDuel

**เว็บแอปออกกำลังกายสำหรับมือใหม่ ภาษาไทยเป็นหลัก** — แผนฝึกที่ปรับตามอุปกรณ์และเป้าหมาย, ภารกิจรายวันพร้อมเปลวไฟต่อเนื่อง, โค้ช AI และ Rep Battle ที่นับครั้งด้วยกล้องบนเครื่อง

**ลองใช้งาน:** https://fitness-ai-henna.vercel.app (เข้าสู่ระบบด้วย Google)

> เวอร์ชันเดโม: เนื้อหาท่าออกกำลังกายยังรอผู้เชี่ยวชาญตรวจ และคำแนะนำทั้งหมดเป็นข้อมูลทั่วไป ไม่ใช่คำแนะนำทางการแพทย์

## ทำอะไรได้บ้าง
- **เริ่มต้นใช้งาน** — เลือกเป้าหมาย วันที่ว่าง อุปกรณ์ที่มี กล้ามเนื้อที่อยากเน้น ประสบการณ์ และข้อจำกัดของร่างกาย (แก้ไขภายหลังได้)
- **แผนรายสัปดาห์อัตโนมัติ** — เลือกท่าตามอุปกรณ์ ระดับ และข้อจำกัด แก้ไข สลับท่า หรือสร้างใหม่ได้
- **คลังท่า 40 ท่า** — ภาพเคลื่อนไหว แผนที่กล้ามเนื้อ วิธีทำ ข้อผิดพลาดที่พบบ่อย ท่าง่ายขึ้น/ยากขึ้น และลิงก์วิดีโอสอนจากองค์กรที่น่าเชื่อถือ (ตรวจลิงก์แล้ว 30 ท่า)
- **โหมดฝึกนำทาง** — จับเวลาแต่ละเซ็ต นับถอยหลังพัก ปรับเวลาพัก ข้าม/หยุดชั่วคราว และสรุปผล
- **ภารกิจรายวัน + เปลวไฟ** — ทำภารกิจครบก่อนสิ้นวัน (ตามเวลาท้องถิ่นของผู้ใช้) เพื่อรักษาสถิติต่อเนื่อง
- **Rep Battle + ตารางอันดับ** — ทำท่าให้ได้มากที่สุดในเวลาที่กำหนด นับด้วยการแตะ หรือ **นับด้วยกล้อง (เบต้า)** สำหรับสควอท วิดพื้น และม้วนแขน มีเสียงนับและโหมดเต็มจอ
- **โค้ช AI (18+)** — ถามเรื่องท่าและการฝึก ตอบแบบสตรีม จำกัด 100 คำถาม/วัน
- **ไอเดียอาหาร** — ความรู้โภชนาการทั่วไป
- **ตั้งค่า** — 3 ธีม (Obsidian Performance, Pure Wellness, Neon Energy), ไทย/อังกฤษ, อุปกรณ์, ความเป็นส่วนตัว, ส่งออกข้อมูล และลบบัญชีด้วยตัวเอง
- รองรับมือถือ แท็บเล็ต และเดสก์ท็อป ใช้คีย์บอร์ดได้ และเคารพการตั้งค่าลดการเคลื่อนไหว

## ความปลอดภัยและความเป็นส่วนตัว
- **สิทธิ์ถูกบังคับที่ฐานข้อมูล** — ทุกตารางเปิด Row Level Security แบบ forced ผู้ใช้เห็นและแก้ได้เฉพาะข้อมูลของตัวเอง ไม่ได้พึ่งการซ่อนหน้าจอ
- **โค้ช AI เรียก Gemini ผ่านเซิร์ฟเวอร์เท่านั้น** — คีย์อยู่ในตัวแปรสภาพแวดล้อม ส่งไปเฉพาะข้อมูลทั่วไป (เป้าหมาย อุปกรณ์ ชื่อท่าในแผน) ไม่ส่งชื่อ อายุ สัดส่วนร่างกาย หรือข้อจำกัดสุขภาพ ประวัติแชตเก็บในเบราว์เซอร์เท่านั้น
- **กล้องประมวลผลบนเครื่อง** — โมเดลโหลดจากเว็บเราเอง (ไม่ใช้ CDN) เปิดกล้องเมื่อผู้ใช้กดเท่านั้น ไม่อัปโหลดหรือบันทึกภาพ เก็บแค่จำนวนครั้ง และปิดกล้องทันทีเมื่อออกหรือสลับแอป
- คะแนนจากฝั่งผู้ใช้ติดป้าย "รายงานเอง" และมีขีดจำกัดความเป็นไปได้ (≤ 2 ครั้ง/วินาที) ที่ฐานข้อมูล

## เทคโนโลยี
| ส่วน | ที่ใช้ |
|---|---|
| เว็บ | Next.js 16.4 (App Router) · React 19.3 · TypeScript · Tailwind CSS 4.3 |
| แอนิเมชัน | Motion 14 · Lenis |
| ข้อมูล/ล็อกอิน | Supabase (Postgres, Google OAuth, RLS) |
| AI | Google Gemini ผ่าน `@google/genai` (route ฝั่งเซิร์ฟเวอร์) |
| กล้อง | MediaPipe Pose Landmarker lite (`@mediapipe/tasks-vision` 1.2.3) บนเครื่องผู้ใช้ |
| ทดสอบ | Vitest (82 tests) · TypeScript · ESLint |
| โฮสต์ | Vercel (Singapore) |

## รันบนเครื่อง
ต้องมี Node.js 20+ และโปรเจกต์ Supabase ของตัวเอง

```bash
cd web
npm install
cp .env.example .env.local   # ใส่ URL/คีย์ของคุณเอง (ห้าม commit ไฟล์นี้)
npm run dev                   # http://localhost:3000
```

- ฐานข้อมูล: รันไฟล์ใน `supabase/migrations/` ตามลำดับ แล้วใส่ข้อมูลท่าจาก `supabase/seed/exercises.sql`
- เปิด Google provider ใน Supabase Auth และตั้ง redirect URL เป็น `<your-site>/auth/callback`
- ตรวจโค้ด: `npm test` · `npx tsc --noEmit` · `npm run lint` · `npm run build`
- คู่มือขึ้น Vercel: [`Docs/DEPLOY_VERCEL.md`](Docs/DEPLOY_VERCEL.md)

## โครงสร้าง
```
web/            แอป Next.js (src/app หน้าจอ, src/components, src/lib กฎ/ตรรกะ, src/server server actions)
supabase/       migrations, seed และ SQL tests
Docs/           brief, decisions, architecture, UX spec, test plan, research
research/       งานวิจัยเลือกโมเดลจับท่า (pose bench)
```
รายละเอียดเพิ่มเติม: [`Docs/FILE_MAP.md`](Docs/FILE_MAP.md) · [`Docs/ARCHITECTURE.md`](Docs/ARCHITECTURE.md) · [`Docs/TEST_PLAN.md`](Docs/TEST_PLAN.md)

## เครดิตและสัญญาอนุญาตของส่วนประกอบภายนอก
- ภาพเคลื่อนไหวท่า: [flow-exercise-dataset](https://github.com/ozansozuozgit/flow-exercise-dataset) (CC0) — รายละเอียดใน `web/public/art/flow/NOTICE.md`
- ตัวจับท่า: [MediaPipe](https://github.com/google-ai-edge/mediapipe) (Apache-2.0) — `web/vendor/mediapipe/NOTICE.md`
- วิดีโอสอน: ลิงก์ไปยัง YouTube ของ NASM, ACE, Cleveland Clinic, Dana-Farber, PartnerMD และ Ask Doctor Jo — เป็นการลิงก์เท่านั้น ไม่ได้หมายความว่าแหล่งเหล่านี้รับรอง FitDuel

---

## English summary
**FitDuel** is a beginner-friendly, Thai-first fitness web app (English supported). Signed-in users get an auto-generated weekly plan that respects equipment, goals, experience and limitations; a 40-move library with animations and verified tutorial links; guided workouts with timers; daily quests with a streak flame; Rep Battle with a leaderboard and on-device camera rep counting (beta); and an 18+ AI coach via a server-side Gemini route. Data access is enforced with Postgres Row Level Security; camera frames never leave the device.

**Live demo:** https://fitness-ai-henna.vercel.app · **Run locally:** see “รันบนเครื่อง” above (`cd web && npm install && npm run dev`).
