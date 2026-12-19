# Signly · ฝึกสะกดภาษามืออเมริกัน (ASL)

เว็บสำหรับนักเรียนที่อยากฝึกสะกดคำด้วยมือและดูความหมายภาษาไทย สร้างด้วย Next.js และ TypeScript โดยหน้าเว็บและ API อยู่ใน repo เดียวกัน

**[แผนผังระบบและคำตอบ 5 ข้อ](docs/system.md) · [คู่มือโฟลเดอร์](docs/folders.md) · [วิธีตั้งค่าและทดสอบ](docs/setup.md) · [บันทึกกลุ่มและรายชื่อสมาชิกเดิม](docs/team.md)**

![หน้าฝึกแปลภาษามือ Signly](docs/desktop.png)

## เปิดเว็บบนเครื่อง

ใช้ Node.js 22.13 ขึ้นไป แนะนำ Node.js 24 เปิดเทอร์มินัลที่โฟลเดอร์ซึ่งมี `package.json` แล้วรัน

```sh
npm ci
npm run dev
```

เปิด [http://127.0.0.1:3000](http://127.0.0.1:3000) ด้วย Chrome การเริ่มครั้งแรกต้องต่ออินเทอร์เน็ตเพื่อดาวน์โหลดโมเดล ถ้ายังไม่ได้ตั้งค่า Supabase เว็บจะอ่านคำศัพท์ 250 คำจากไฟล์ในโครงการ

## สาธิตหน้าห้องใน 1 นาที

1. เลือก **คลังคำศัพท์** ค้นหา “น้ำ” แล้วแตะการ์ด WATER
2. กด **แสดงท่ามือ** ดูการสะกด W → A → T → E → R กดหยุดหรือย้อนดูทีละตัวได้
3. กลับไปที่ **มือเป็นข้อความ** กดเปิดกล้อง ทำท่า L ค้างไว้ แล้วเลือกตัวอักษรที่ตรงจากคำแนะนำ
4. ลองพิมพ์ HELLO ลงในช่องข้อความ จะเห็นคำแปล “สวัสดี” หากกล้องใช้ไม่ได้ ให้แตะภาพตัวอย่างเพื่อเพิ่มตัวอักษรแทน

**ขอบเขตของเวอร์ชันห้องเรียน** กล้องช่วยทายท่านิ่ง 24 ตัวอักษร J และ Z ต้องเคลื่อนไหวจึงมีคำแนะนำให้ฝึกและกดเพิ่มเอง ภาพโครงมือเป็นตัวช่วยจำแบบสองมิติ อาจเห็นนิ้วซ้อนกัน ระบบสะกดภาษาอังกฤษและเทียบคำในคลัง ยังแปลบทสนทนาต่อเนื่องหรือภาษามือไทยไม่ได้ หากมี Signly รุ่น Python อยู่แล้ว สามารถใช้โหมดอ่านท่าทั้งคำและเล่นคลิปส่วนตัวได้ตาม[คู่มือ](docs/setup.md#local)

## จุดเริ่มต้นสำหรับแก้งาน

| งาน | เริ่มที่ |
| --- | --- |
| แก้เมนูและหน้าจอ | [components/Workspace.tsx](components/Workspace.tsx) และ [app/globals.css](app/globals.css) |
| แก้การอ่านกล้อง | [components/Camera.tsx](components/Camera.tsx) และ [lib/recognize.ts](lib/recognize.ts) |
| ปรับคำแปล | [data/words.json](data/words.json) แล้วรัน `node scripts/seed.mjs` |
| ตั้งฐานข้อมูล | [supabase/setup.sql](supabase/setup.sql) แล้ว [supabase/seed.sql](supabase/seed.sql) |
| ทดสอบก่อนส่ง | `npm test` → `npm run build` → `npm run typecheck` → `npm run test:browser` |

## แหล่งข้อมูล

- คลังคำแปล 250 คำมาจาก `mobile/vocabulary.py` ของ Signly รุ่นเดิม
- พิกัดใน [data/hands.json](data/hands.json) ดัดแปลงจากชุดฝึก [Sign Language Detection v1 บน Roboflow Universe](https://universe.roboflow.com/-rrq2y/sign-language-detection-wzjfb-mgzen) โดยผู้ใช้ Roboflow ตาม [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) ใช้ [สคริปต์เตรียมข้อมูล](scripts/prepare.py) ตรวจจับ 21 จุดต่อมือ ย้ายจุดอ้างอิงไปข้อมือ ปรับขนาดและทิศมือ รวม 975 ตัวอย่าง ไม่มีรูปต้นฉบับหรือคลิป ASL Citizen ใน repo นี้
- ใช้ [MediaPipe Hand Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker/web_js) สำหรับตรวจจับจุดมือในเบราว์เซอร์
