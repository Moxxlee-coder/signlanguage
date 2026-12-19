"use client";

import { useRef, useState } from "react";
import { ArrowRight, CircleHelp, Hand, ShieldCheck, X } from "lucide-react";
import CameraPanel from "@/components/CameraPanel";
import TextPanel from "@/components/TextPanel";

export default function Translator({ sample }: { sample: string }) {
  const help = useRef<HTMLDialogElement>(null);
  const [live, setLive] = useState(false);

  return (
    <>
      <header>
        <div className="wrap bar">
          <div className="brand">
            <span>
              <Hand />
            </span>
            มือสื่อสาร
          </div>
          <button className="help" onClick={() => help.current?.showModal()}>
            <CircleHelp /> วิธีใช้งาน
          </button>
        </div>
      </header>
      <main className="wrap">
        <div className="intro">
          <h1>
            แปลภาษามือเป็น<span>ข้อความ</span>
          </h1>
          <p>ดูตัวอย่างคำแปล หรือลองเปิดกล้องเพื่อจัดท่ามือให้อยู่ในกรอบ</p>
        </div>
        <div className="panels">
          <CameraPanel live={live} onLive={setLive} />
          <TextPanel sample={sample} live={live} />
        </div>
        <div className="notice">
          <ShieldCheck />
          <span>ภาพจากกล้องอยู่บนอุปกรณ์นี้ ไม่มีการบันทึกหรือส่งภาพไปยังเซิร์ฟเวอร์</span>
        </div>
      </main>
      <dialog ref={help} aria-labelledby="guide">
        <div className="between">
          <h2 id="guide">วิธีใช้งาน</h2>
          <button aria-label="ปิดวิธีใช้งาน" onClick={() => help.current?.close()}>
            <X />
          </button>
        </div>
        <ol>
          <li>
            ดูภาพตัวอย่างท่า I love you ในภาษามืออเมริกัน (ASL) <ArrowRight /> ฉันรักคุณ
          </li>
          <li>กดเปิดกล้องและอนุญาตให้เบราว์เซอร์ใช้กล้อง ลองให้เห็นมือครบทั้งห้านิ้ว</li>
          <li>พิมพ์เองหรือกดเลือกจากคลังคำศัพท์เพื่อเพิ่มคำไทย แล้วคัดลอกหรือฟังเสียงอ่าน</li>
          <li>กดปิดกล้องเพื่อกลับมาดูภาพตัวอย่าง</li>
        </ol>
        <p>
          ภาพมือเป็นตัวอย่างสำหรับคำว่า I love you เท่านั้น กล้องยังไม่แปลอัตโนมัติ
          การค้นหาทำบนเครื่อง เมื่อเลือกคำ เว็บจะส่งเฉพาะรหัสคำไปขอคำแปล
        </p>
      </dialog>
    </>
  );
}
