# มือสื่อสาร · Frontend และ Backend

[วิธีเรียก API](api.md) · [แหล่งข้อมูลและจำนวนตัวอย่าง](data.md) · [ดูหน้าจอ](../design/home.png) · [คลังคำบนมือถือ](../design/vocabulary-mobile.png)

## วิธีเปิดบนเครื่อง

ใช้ Node.js 24 เปิดเทอร์มินัลที่ราก repo ซึ่งมี `package-lock.json` แล้วรัน

```sh
npm ci
npm run dev
```

เปิด [localhost:3000](http://localhost:3000) แล้วกด **เลือกจากคลังคำศัพท์** ลองพิมพ์ “น้ำ” รายการที่คำตรงกันจะอยู่บนสุด เลือก water เพื่อแทนข้อความสาธิต เลือกคำเพิ่มเพื่อวางต่อท้ายข้อความ ปุ่ม **คืนตัวอย่าง** ใช้กลับไปดู ILY ตอนปิดกล้อง

## แผนผัง

เส้นทึบคือส่วนที่ทำงานแล้ว ส่วนเส้นประเป็นแผนในอนาคต

```mermaid
flowchart LR
  U["ผู้ใช้"] --> UI["หน้าจอ Next.js"]
  C["กล้องบนอุปกรณ์"] --> UI
  subgraph Server["Next.js บนเครื่องพัฒนา"]
    R["Route Handlers"] --> B["Backend ตรวจรหัสและแปลคำ"]
    B --> D[("พจนานุกรม JSON 250 คำ")]
  end
  UI -->|"โหลดคลัง / ส่งเฉพาะรหัสที่เลือก"| R
  B -->|"ส่งคำแปลกลับ"| UI
  P["Python ส่งรหัสทดสอบ"] --> R
  M["โมเดล Python"] -.-> P
  B -.-> S[("Supabase")]
  B -.-> A["NVIDIA API"]
```

## แบ่งโฟลเดอร์ให้ทำงานร่วมกัน

| ตำแหน่ง | หน้าที่ |
| --- | --- |
| [frontend/app](../frontend/app) | หน้าแรก ฟอนต์ สไตล์ และเส้นทาง API ที่ Next.js ใช้รับคำขอ |
| [frontend/components](../frontend/components) | หน้ากล้อง ข้อความ วิธีใช้งาน และหน้าต่างค้นหาคำ |
| [frontend/public](../frontend/public) | รูปประกอบหน้ากล้องที่ใช้สาธิต |
| [frontend/services](../frontend/services) | เรียก API จากเบราว์เซอร์ |
| [backend/api](../backend/api) | ตรวจคำขอและส่งผลลัพธ์ HTTP |
| [backend/services](../backend/services) | จับคู่รหัสกับคำแปลและแยกคำสาธิต |
| [backend/data](../backend/data) | พจนานุกรมสำหรับ API |
| [backend/python](../backend/python) | ตัวอย่างส่งรหัสจาก Python โดยใช้ไลบรารีมาตรฐาน |
| [backend/tests](../backend/tests) | ทดสอบผ่าน HTTP กับ Next.js ที่ build แล้ว |
| [design](../design) | ภาพหน้าจอที่ใช้ตรวจหน้าตา UI |
| [docs](.) | แผนผัง คู่มือ และข้อมูลประกอบการทำงาน |

ไฟล์ `frontend/app/api/*/route.ts` ส่งต่อไปที่ฟังก์ชันใน `backend/api/` เพื่อให้ Next.js รับคำขอได้โดยไม่ต้องเปิดเซิร์ฟเวอร์แยก ส่วน `package.json` ที่รากใช้ npm workspaces จึงยังสั่งงานจากราก repo ได้

## สถานะการเชื่อมต่อ

เว็บและ Backend รันในเครื่องได้โดยไม่ต้องใช้คีย์ ฐานข้อมูลคลาวด์ หรือโมเดล AI เวอร์ชันนี้ไม่ได้ deploy ไป Vercel ไม่มีการเชื่อม Supabase หรือ NVIDIA และยังไม่แปลภาพกล้องอัตโนมัติ

ไฟล์ [ตัวอย่างการตั้งค่า](../.env.example) เว้นค่าไว้สำหรับอนาคต หากภายหลังเพิ่มการเรียก NVIDIA ให้ใช้คีย์ใหม่เฉพาะฝั่งเซิร์ฟเวอร์ผ่าน `frontend/.env.local` หรือการตั้งค่าของโฮสต์ ห้ามใส่คีย์จริงในไฟล์ตัวอย่าง โค้ดหน้าจอ หรือชื่อตัวแปรที่ขึ้นต้นด้วย `NEXT_PUBLIC_`
