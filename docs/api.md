# API คลังคำศัพท์ ASL

[วิธีเปิดเว็บและแผนผัง](architecture.md) · [อธิบายข้อมูล](data.md)

รัน `npm ci` และ `npm run dev` ที่ราก repo แล้วทดสอบที่ `http://localhost:3000` ทั้งสามเส้นทางใช้ Next.js กับพจนานุกรมในเครื่อง

| วิธี | URL | ผลลัพธ์ |
| --- | --- | --- |
| GET | [/api/health](http://localhost:3000/api/health) | สถานะระบบ จำนวนคำ และสถานะการเชื่อม AI |
| GET | [/api/vocabulary](http://localhost:3000/api/vocabulary) | รายการ `words` พร้อม `language` และ `count` |
| POST | `/api/translate` | แปลหนึ่งรหัสเป็นคำไทย |

## ทดสอบด้วย PowerShell

เปิดเทอร์มินัลอีกหน้าระหว่างที่เว็บกำลังรัน

```powershell
Invoke-RestMethod -Uri 'http://localhost:3000/api/health'

Invoke-RestMethod -Method Post -Uri 'http://localhost:3000/api/translate' -ContentType 'application/json' -Body '{"label":"thankyou"}'
```

คำตอบของคำขอแปล

```json
{
  "label": "thankyou",
  "en": "thank you",
  "text": "ขอบคุณ",
  "source": "dictionary"
}
```

## ทดสอบด้วย Python

```sh
python backend/python/translate_label.py water
```

[ตัวอย่าง Python](../backend/python/translate_label.py) ใช้ไลบรารีมาตรฐาน รับ label ที่ป้อนเองและส่งให้ Next.js บนเครื่องเดียวกัน หากพอร์ตเปลี่ยนให้เพิ่ม `--port 3001` เมื่อทีมมีโมเดลแล้ว สามารถเรียก `translate_label(predicted_label)` หลังโมเดลให้ผลลัพธ์ ตัวอย่างปัจจุบันยังไม่อ่านภาพหรือเรียก AI

## เงื่อนไขของ POST

ส่ง JSON เฉพาะฟิลด์ `label` ความยาว 1–64 ตัวอักษร รับตัวพิมพ์ใหญ่หรือเล็ก และตัดช่องว่างหัวท้าย รหัสพิเศษ `ILY` ใช้สาธิตและตอบ `source` เป็น `example`

| HTTP | ความหมาย |
| --- | --- |
| 200 | พบคำแปล |
| 400 | JSON ผิดรูปแบบ รหัสว่าง หรือมีฟิลด์อื่น |
| 405 | วิธีเรียกไม่ตรงกับเส้นทาง |
| 413 | เนื้อหาคำขอเกิน 1,024 ไบต์ |
| 415 | ต้องกำหนด Content-Type เป็น application/json |
| 422 | รหัสไม่อยู่ในคลัง |

## ทดสอบก่อนส่งงาน

รัน `npm test` เพื่อ build แล้วเปิดเซิร์ฟเวอร์ชั่วคราวบน localhost ให้ [ชุดทดสอบ](../backend/tests/api.test.mjs) ตรวจสถานะ รายการทั้งหมด การแปล 250 คำ การแยกคำสาธิต และคำขอที่ผิดรูปแบบ ใช้ `npm run typecheck` เพื่อตรวจ TypeScript เพิ่มเติม
