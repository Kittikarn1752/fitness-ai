# ตั้งค่า Supabase Cloud + Google Sign-in (สำหรับเดโม)

> สำหรับเจ้าของโปรเจกต์ทำเอง ใช้เวลาประมาณ 15–20 นาที · อัปเดต 2026-11-23
> **ห้ามส่งรหัสลับในแชท:** Database password, Google Client Secret, service_role key และ Gemini API key ให้เก็บไว้กับคุณหรือใส่ในไฟล์ `web/.env.local` เท่านั้น
> ค่าที่ส่งให้ Claude ได้: **Project URL** และ **anon / publishable key** (ออกแบบมาให้อยู่ฝั่งเบราว์เซอร์ได้ ข้อมูลยังถูกป้องกันด้วย RLS)

## 1. สร้างโปรเจกต์ Supabase
1. เข้า https://supabase.com → Sign up / Sign in
2. **New project** → ชื่อ `fitness-ai-demo` → Region **Southeast Asia (Singapore)** → ตั้ง Database password (จดเก็บเอง ไม่ต้องส่งมา) → Create
3. รอจนโปรเจกต์พร้อม แล้วจด **Project reference** (ส่วน `xxxx` ใน `https://xxxx.supabase.co`)

## 2. สร้าง Google OAuth Client
1. เข้า https://console.cloud.google.com → สร้างโปรเจกต์ใหม่ (เช่น `fitness-ai-demo`)
2. **APIs & Services → OAuth consent screen** (หรือ Google Auth Platform → Branding/Audience)
   - User type: **External** · App name: `Fitness AI (Demo)` · ใส่อีเมลติดต่อ
   - Scopes: `openid`, `email`, `profile`
   - ช่วงทดสอบ: เพิ่มอีเมล Google ของผู้ทดสอบใน **Test users**
3. **Credentials → Create credentials → OAuth client ID → Web application**
   - Authorized JavaScript origins: `http://localhost:3000`
   - Authorized redirect URIs: `https://<project-ref>.supabase.co/auth/v1/callback`
4. จะได้ **Client ID** และ **Client Secret** (Secret ห้ามส่งในแชท)

## 3. เปิด Google ใน Supabase
1. Supabase → **Authentication → Sign In / Providers → Google** → Enable
2. วาง Client ID และ Client Secret → Save
3. **Authentication → URL Configuration**
   - Site URL: `http://localhost:3000`
   - Redirect URLs: เพิ่ม `http://localhost:3000/auth/callback`

## 4. สร้างตารางในฐานข้อมูล
1. Supabase → **SQL Editor → New query**
2. เปิดไฟล์ `supabase/migrations/20261123000000_profiles.sql` ในโปรเจกต์ คัดลอกทั้งหมดมาวาง → **Run**
3. ไปที่ **Table Editor** ควรเห็นตาราง `profiles` และมีไอคอน RLS เปิดอยู่

## 5. ใส่ค่าให้แอป
สร้างไฟล์ `web/.env.local` (ไฟล์นี้ไม่ขึ้น git) โดยคัดลอกจาก `web/.env.example` แล้วใส่:
```
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon หรือ publishable key จาก Project Settings → API Keys>
```
จากนั้นรีสตาร์ทเซิร์ฟเวอร์ (`npm --prefix web run dev`) แล้วกด "ดำเนินการต่อด้วย Google" จะเป็นการล็อกอินจริง

> ถ้ายังไม่ใส่ค่าใน `.env.local` แอปจะทำงานในโหมดเดโมแบบเดิม (ล็อกอินจำลอง)

## 6. (ภายหลัง ส่วนที่ 7) Gemini API key
สร้างที่ https://aistudio.google.com → Get API key แล้วใส่ `GEMINI_API_KEY=...` ใน `web/.env.local` เอง (ไม่ต้องส่งในแชท) · ใช้ tier ฟรีสำหรับเดโม — ห้ามพิมพ์ข้อมูลส่วนตัวในแชทโค้ช
