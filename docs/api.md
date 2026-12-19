# API ของมือสื่อสาร

[วิธีเปิดเว็บและแผนผัง](architecture.md) · [อธิบายข้อมูล](data.md)

รัน `npm ci` และ `npm run dev` ที่ราก repo แล้วทดสอบที่ `http://localhost:3000` ชุดคำสั่งด้านล่างใช้กับโหมดคลังคำ หากต้องการเปิด API กล้อง ให้ทำตาม [คู่มือ AI ในเครื่อง](local-ai.md) ก่อน

| วิธี | URL | ผลลัพธ์ |
| --- | --- | --- |
| GET | [/api/health](http://localhost:3000/api/health) | สถานะระบบ จำนวนคำ และสถานะการเชื่อม AI |
| GET | [/api/vocabulary](http://localhost:3000/api/vocabulary) | รายการ `words` พร้อม `language` และ `count` |
| POST | `/api/translate` | แปลหนึ่งรหัสเป็นคำไทย |

เมื่อเรียก `GET /api/health` ค่า `aiEnabled` บอกว่าเปิดโหมด AI สำหรับคำขอนี้หรือไม่ ส่วน `aiConnected` บอกว่า Next.js อ่านคลังคำ 250 รายการจาก Python และพบคู่คำ hello กับ สวัสดี การตรวจนี้ยังไม่ได้ทดสอบการจำแนกท่าด้วยโมเดล

## ทดสอบคลังคำด้วย PowerShell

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

[ตัวอย่าง Python](../backend/python/translate_label.py) ใช้ไลบรารีมาตรฐาน รับ label ที่ป้อนเองและส่งให้ Next.js บนเครื่องเดียวกัน หากพอร์ตเปลี่ยนให้เพิ่ม `--port 3001` โปรแกรมนี้ใช้ทดสอบการแปลรหัสคำเท่านั้น ดูการเชื่อมกล้องในหัวข้อ API กล้องด้านล่าง

## เงื่อนไขของ `POST /api/translate`

ส่ง JSON เฉพาะฟิลด์ `label` ความยาว 1–64 ตัวอักษร รับตัวพิมพ์ใหญ่หรือเล็ก และตัดช่องว่างหัวท้าย รหัสพิเศษ `ILY` ใช้สาธิตและตอบ `source` เป็น `example`

| HTTP | ความหมาย |
| --- | --- |
| 200 | พบคำแปล |
| 400 | JSON ผิดรูปแบบ รหัสว่าง หรือมีฟิลด์อื่น |
| 405 | วิธีเรียกไม่ตรงกับเส้นทาง |
| 413 | เนื้อหาคำขอเกิน 1,024 ไบต์ |
| 415 | ต้องกำหนด Content-Type เป็น application/json |
| 422 | รหัสไม่อยู่ในคลัง |

## API กล้องในเครื่อง

เบราว์เซอร์เรียก Next.js ที่ `http://127.0.0.1:3000` โดยใช้ `POST` และส่งส่วนหัว `X-Signly: 1` ทุกครั้ง [ตัวรับคำขอ](../backend/api/live.ts) จะส่งต่อไปยัง Python ที่ `127.0.0.1:8765` ตามเส้นทางเดียวกันเมื่อเปิด `SIGNLY_LOCAL_AI=1` บนเครื่อง รองรับ Host เป็น `localhost` หรือ `127.0.0.1` หากมี Origin ต้องตรงกับ Host และพอร์ต โหมดนี้ปิดบน Vercel

| เส้นทาง | ข้อมูลที่ส่ง | ผลลัพธ์ |
| --- | --- | --- |
| `/api/live/start` | ไม่ต้องส่งเนื้อหา | ได้ `key` ยาว 32 ตัวอักษร ใช้ระบุรอบกล้อง |
| `/api/live/frame` | ส่วนหัว `X-Signly-Stream` ใส่ค่า `key` และส่งไบต์ภาพโดยตรงด้วย `Content-Type: image/jpeg` พร้อม `Content-Length` 1–524288 ไบต์ | ได้ `state` และเมื่ออ่านจบท่าอาจมี `choices` กับ `accept` |
| `/api/live/stop` | ส่วนหัว `X-Signly-Stream` ใส่ค่า `key` ของรอบเดิม | ได้ `{"ok":true}` |

สถานะ `ready` คือรอให้ยกมือ `reading` คือกำลังอ่านท่า `lower` คือให้ลดมือก่อนเริ่มคำถัดไป และ `retry` คือให้ทำท่าใหม่ แต่ละตัวเลือกใน `choices` มี `en`, `th`, `score` และอาจมี `review` เพื่อขอให้ตรวจทาน

### ทดสอบเปิดและปิดรอบโดยไม่ใช้กล้อง

รันใน PowerShell เมื่อเปิดบริการทั้งสองแล้ว ตัวอย่างนี้ไม่ส่งภาพและไม่แสดงรหัสรอบ

```powershell
$base = 'http://127.0.0.1:3000/api/live'
$headers = @{ 'X-Signly' = '1' }
$stream = Invoke-RestMethod -Method Post -Uri "$base/start" -Headers $headers
$headers['X-Signly-Stream'] = $stream.key
Invoke-RestMethod -Method Post -Uri "$base/stop" -Headers $headers
```

| HTTP จาก API กล้อง | สิ่งที่ควรตรวจ |
| --- | --- |
| 400 | รหัสรอบขาดหายหรือผิดรูปแบบ หรือจำนวนไบต์ไม่ตรงกับที่แจ้ง |
| 403 | ต้องมี `X-Signly: 1` |
| 404 | ปิดโหมด AI, Host หรือ Origin ไม่ตรงตามเงื่อนไข หรือเส้นทางไม่รองรับ |
| 422 | ตรวจชนิดและขนาดภาพ รวมถึงข้อความผิดพลาดที่ Python ส่งกลับ |
| 500 | ดูข้อผิดพลาดในการประมวลผลและตรวจไฟล์โมเดลบนเครื่อง |
| 503 | ตรวจว่าบริการ Python ทำงานและตอบได้ที่พอร์ต 8765 |

## ทดสอบก่อนส่งงาน

เปิดเทอร์มินัลใหม่ที่ไม่ได้ตั้ง `SIGNLY_LOCAL_AI` เพราะชุดทดสอบปกติคาดว่า AI ปิดอยู่ ทดสอบกล้องแยกตามขั้นตอนด้านบน

รัน `npm test` เพื่อ build แล้วเปิดเซิร์ฟเวอร์ชั่วคราวบน localhost ให้ [ชุดทดสอบ](../backend/tests/api.test.mjs) ตรวจสถานะ รายการทั้งหมด การแปล 250 คำ การแยกคำสาธิต และคำขอที่ผิดรูปแบบ ใช้ `npm run typecheck` เพื่อตรวจ TypeScript เพิ่มเติม
