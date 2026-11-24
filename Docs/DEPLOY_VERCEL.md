# ขึ้นเว็บเดโมบน Vercel (คู่มือสำหรับเจ้าของโปรเจกต์)

> สถานะ: deploy แล้ว 2026-11-24 → **https://fitness-ai-henna.vercel.app** (deploy อัตโนมัติทุกครั้งที่ push `main`) · repo: `Kittikarn1752/fitness-ai` (private)
> ห้ามวางคีย์ลับในแชท — ใส่เองในหน้า Vercel เท่านั้น

## 0. เลือกวิธี (เลือกอย่างใดอย่างหนึ่ง)
| วิธี | ต้องมี | ข้อดี | ข้อเสีย |
|---|---|---|---|
| **A. GitHub + Vercel** (แนะนำ) | GitHub repo ส่วนตัว (private) และให้ push โค้ด | ทุกครั้งที่ push จะได้ลิงก์ preview อัตโนมัติ | ต้องสร้าง repo และอนุญาตให้ push |
| **B. Vercel CLI** จากเครื่องนี้ | ล็อกอิน Vercel ใน Terminal | ไม่ต้องใช้ GitHub | ต้องสั่ง deploy เองทุกครั้ง |

ก่อน push ขึ้น GitHub: เปลี่ยนอีเมลใน git ของ repo นี้เป็นอีเมล noreply ของ GitHub (ตอนนี้เป็น Gmail ส่วนตัว และจะติดไปกับทุก commit)

## 1. ตั้งค่าโปรเจกต์ใน Vercel
- Framework: **Next.js** · Root Directory: **`web`**
- Build/Install command: ใช้ค่าเริ่มต้น

## 2. Environment Variables (Production + Preview)
| ชื่อ | ค่า | หมายเหตุ |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL โปรเจกต์ Supabase | เหมือนใน `web/.env.local` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | publishable key | ปลอดภัยที่จะอยู่ในเบราว์เซอร์ (RLS ป้องกันข้อมูล) |
| `GEMINI_API_KEY` | คีย์ Gemini | ติ๊ก **Sensitive** · ห้ามขึ้นต้นด้วย `NEXT_PUBLIC_` |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | |
| `AI_DAILY_REQUEST_CAP` | `100` | จำนวนคำถามโค้ชต่อคนต่อวัน |

ไม่ต้องใช้ `service_role` key — แอปไม่ใช้คีย์นี้เลย (การลบบัญชีทำผ่านฟังก์ชันในฐานข้อมูล)

## 3. Supabase → Authentication → URL Configuration
- **Site URL:** `https://<ชื่อโปรเจกต์>.vercel.app`
- **Redirect URLs** (เพิ่ม ไม่ต้องลบของเดิม):
  - `https://<ชื่อโปรเจกต์>.vercel.app/auth/callback`
  - ลิงก์ preview (วิธี A): `https://<ชื่อโปรเจกต์>-*-<ชื่อทีม>.vercel.app/auth/callback`
  - เก็บ `http://localhost:3000/auth/callback` ไว้สำหรับพัฒนาในเครื่อง

## 4. Google Cloud
- ไม่ต้องแก้ Redirect URI (Google ส่งกลับไปที่ Supabase ไม่ใช่ Vercel)
- ถ้า OAuth consent screen ยังเป็นโหมด **Testing** จะล็อกอินได้เฉพาะ "Test users" ที่เพิ่มไว้ — ถ้าจะให้คนอื่นลอง ให้เพิ่มอีเมลเขาเป็น test user หรือกด Publish app

## 5. ตรวจหลัง deploy (ผมช่วยตรวจได้เมื่อได้ลิงก์)
1. หน้าแรกเปิดได้ · ยังไม่ล็อกอินเข้า `/home` แล้วถูกส่งกลับหน้าแรก
2. ล็อกอิน Google → เลือกบัญชีได้ → onboarding / หน้าหลัก
3. แผน · คลังท่า · เริ่มฝึกและบันทึกเซ็ต · เควสและไฟ
4. Rep Battle บันทึกคะแนน · กระดานผู้นำ
5. โค้ช (บัญชี 18+) ตอบได้ · บัญชีต่ำกว่า 18 เห็นหน้าล็อก
6. ส่งออกข้อมูลได้ · ออกจากระบบแล้วเปลี่ยนบัญชีได้

## 6. ข้อควรรู้ของรุ่นฟรี
- **Gemini รุ่นฟรี:** ข้อความอาจถูก Google ตรวจอ่าน — แอปจึงไม่ส่งข้อมูลส่วนตัว และเตือนผู้ใช้ไว้แล้ว ก่อนใช้งานจริงกับผู้ใช้ทั่วไปต้องเปลี่ยนเป็นรุ่นเสียเงิน
- **Supabase รุ่นฟรี:** โปรเจกต์อาจถูกพักถ้าไม่มีการใช้งานนาน (กดเปิดใหม่ได้ใน Dashboard)
- **Vercel Hobby:** สำหรับงานส่วนตัว/ไม่ใช่เชิงพาณิชย์ — เหมาะกับเดโมนี้
