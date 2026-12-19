# ตั้งค่า ทดสอบ และนำ Signly ขึ้นเว็บ

## 1. รันบนเครื่องสมาชิกกลุ่ม

```sh
git clone --branch codex/signly-class --single-branch https://github.com/Moxxlee-coder/signlanguage.git
cd signlanguage
npm ci
npm run dev
```

หากมีโฟลเดอร์ branch นี้แล้วให้เริ่มที่ `npm ci` เปิด [เว็บบนเครื่อง](http://127.0.0.1:3000) แล้วอนุญาตใช้กล้องเมื่อต้องการ ใช้ Ctrl+C เพื่อหยุดเซิร์ฟเวอร์

## 2. เชื่อม Supabase เมื่อมีโปรเจกต์ของกลุ่ม

1. เปิด SQL Editor ในโปรเจกต์ของกลุ่ม รัน [setup.sql](../supabase/setup.sql) ก่อน แล้วรัน [seed.sql](../supabase/seed.sql) ไฟล์ที่สองเพิ่มคำใหม่และอัปเดตคำแปลที่มีรหัสเดิม
2. ตรวจด้วย `select count(*) from public.signly_vocabulary where published;` ควรได้ 250 ในฐานข้อมูลใหม่
3. คัดลอก [.env.example](../.env.example) เป็น `.env.local` ตั้งค่า `SUPABASE_URL` เป็น Project URL และ `SUPABASE_PUBLISHABLE_KEY` เป็น publishable key ของโปรเจกต์ ใช้คีย์สำหรับอ่านข้อมูลสาธารณะ เก็บไฟล์นี้ไว้ในเครื่อง
4. เริ่มเซิร์ฟเวอร์ใหม่แล้วเปิด [API คลังคำ](http://127.0.0.1:3000/api/vocabulary) ถ้า `source` เป็น `supabase` แสดงว่าอ่านตารางได้ ถ้าเป็น `file` แสดงว่ายังไม่ได้ตั้งค่า ส่วน `fallback` หมายถึงมีการตั้งค่าแต่เชื่อมต่อไม่ได้ ให้ตรวจชื่อคีย์ สิทธิ์ และการเปิด Data API สำหรับ schema public

ตารางใช้ [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) ร่วมกับ [สิทธิ์อ่านของ Data API](https://supabase.com/docs/guides/api/securing-your-api) เมื่อต้องการเพิ่มคำ ให้แก้ [words.json](../data/words.json) รัน `node scripts/seed.mjs` แล้วรัน SQL ที่สร้างใหม่อีกครั้ง หากลบคำในไฟล์ คำในฐานข้อมูลเดิมจะยังอยู่จนกว่าผู้ดูแลจะลบหรือเปลี่ยนค่า published

## 3. ทดสอบก่อนส่ง

```sh
npm test
npm run build
npm run typecheck
npm run test:browser
```

ทดสอบด้วยค่ามาตรฐานใน `.env.example` และติดตั้ง Chrome ไว้ในเครื่อง การทดสอบ SQL ใช้ PGlite ในหน่วยความจำ ไม่แก้ข้อมูลคลาวด์ ส่วนการทดสอบในเบราว์เซอร์เปิดเว็บชั่วคราวที่พอร์ต 3109 ใช้กล้องจำลองและตรวจกรณีไม่อนุญาตกล้อง ทดสอบปุ่ม ค้นคำ และแสดงท่า ควรทดลองกับผู้ใช้จริงเพื่อวัดความแม่นยำแยกต่างหาก

## 4. Vercel สำหรับสัปดาห์ถัดไป

เลือกนำเข้า repo นี้ใน Vercel เลือก branch `codex/signly-class` สำหรับการทดสอบ ใช้โฟลเดอร์บนสุดเป็น Root Directory เลือก Next.js และ Node.js 24 ใช้คำสั่ง build เป็น `npm run build` เพื่อให้สคริปต์ดาวน์โหลดโมเดลก่อนคอมไพล์ ถ้าใช้ Supabase ใส่ตัวแปรทั้งสองใน Environment Variables สำหรับสภาพแวดล้อมที่เผยแพร่ จากนั้นตรวจ `/api/vocabulary` และกล้องผ่าน HTTPS

<a id="local"></a>
## 5. เชื่อม Signly รุ่น Python เฉพาะเครื่องส่วนตัว

ส่วนนี้ต้องมีโปรเจกต์เดิมพร้อมโมเดลและคลิปอยู่แล้ว

1. เปิดเทอร์มินัลที่โครงการ Python เดิม รัน `.\run_web.bat` เพื่อเปิด Flask ที่ `127.0.0.1:8765`
2. ที่โครงการ Next.js ตั้ง `SIGNLY_LOCAL=1` ใน `.env.local` แล้วรัน `npm run dev` ใหม่
3. แท็บกล้องจะมีตัวเลือก **ท่าทั้งคำ · Python** กดจับท่า ระบบส่ง 24 ภาพในเวลาประมาณ 3 วินาทีไปยัง `/private/api/sign/word` ให้เครื่องเดิมทายคำ แล้วแตะเลือกคำที่ถูก
4. แท็บข้อความจะใช้ `/private/api/playback` เพื่อขอลำดับคลิปหรือภาพจาก `/private/media/` หากต้องการกลับไปใช้รุ่นห้องเรียน เปลี่ยนค่าเป็น 0 แล้วเริ่มใหม่

เปิดโหมดนี้เฉพาะบน localhost ไฟล์วิจัยต้นฉบับบางชุดรวมถึง [ASL Citizen](https://www.microsoft.com/en-us/research/project/asl-citizen/dataset-license/) มีข้อจำกัดการแจกจ่าย จึงเก็บไว้ในเครื่องเดิม เส้นทางส่วนตัวปิดบน Vercel

## 6. สร้างไฟล์พิกัดใหม่เมื่อเปลี่ยนชุดฝึก

สำหรับผู้ดูแลโมเดลที่มี Python, NumPy, MediaPipe และโฟลเดอร์รูปฝึกเดิมอยู่แล้ว ให้เตรียมโมเดลด้วย `node scripts/runtime.mjs` แล้วรัน `python scripts/prepare.py path/to/dataset public/runtime/hand.task` สคริปต์อ่านรูป JPG จาก `train/images` โดยใช้อักษรตัวแรกของชื่อรูปเป็นป้ายกำกับ A–Z และเขียนทับ `data/hands.json` ตรวจด้วย `npm test` ก่อน commit
