"use client";

import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { CircleHelp, Hand, ShieldCheck, X } from "lucide-react";
import CameraPanel from "@/components/CameraPanel";
import TextPanel from "@/components/TextPanel";
import { initial, transcript } from "@/services/transcript";
import type { SignResult } from "@/services/live";

export default function Translator({ sample }: { sample: string }) {
  const help = useRef<HTMLDialogElement>(null);
  const [live, setLive] = useState(false);
  const [paused, setPaused] = useState(false);
  const [ai, setAi] = useState<"loading" | "off" | "ready" | "offline">(
    "loading",
  );
  const [draft, dispatch] = useReducer(transcript, sample, initial);
  useEffect(() => {
    fetch("/api/health", {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    })
      .then((res) => res.json())
      .then((info) =>
        setAi(!info.aiEnabled ? "off" : info.aiConnected ? "ready" : "offline"),
      )
      .catch(() => setAi("offline"));
  }, []);
  const onLive = useCallback((open: boolean) => {
    setLive(open);
    setPaused(false);
    if (open) dispatch({ type: "camera" });
  }, []);
  const onResult = useCallback((result: SignResult) => {
    if (result.choices?.length)
      dispatch({ type: "result", result, at: performance.now() });
  }, []);
  const enabled = ai === "ready" || ai === "offline";
  function pause() {
    if (live && enabled) setPaused(true);
  }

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
          <button
            className="help"
            onClick={() => {
              pause();
              help.current?.showModal();
            }}
          >
            <CircleHelp /> วิธีใช้งาน
          </button>
        </div>
      </header>
      <main className="wrap">
        <div className="intro">
          <h1>
            แปลภาษามือเป็น<span>ข้อความ</span>
          </h1>
          <p>
            {enabled
              ? "ทำท่าภาษามืออเมริกัน (ASL) ทีละคำ แล้วลดมือประมาณ 1 วินาทีเพื่อจบคำ"
              : "เลือกคำจากคลัง หรือเปิดกล้องเพื่อลองจัดท่ามือ"}
          </p>
        </div>
        <div className="panels">
          <CameraPanel
            live={live}
            onLive={onLive}
            ai={ai}
            paused={paused}
            setPaused={setPaused}
            onResult={onResult}
          />
          <TextPanel
            sample={sample}
            live={live}
            draft={draft}
            dispatch={dispatch}
            pause={pause}
          />
        </div>
        <div className="notice">
          <ShieldCheck />
          <span>
            {enabled
              ? "ขณะแปล ระบบส่งภาพให้ Python บนคอมเครื่องนี้เท่านั้น ไม่มีการบันทึกภาพหรือส่งไปคลาวด์"
              : "กล้องใช้แสดงภาพในเบราว์เซอร์ ยังไม่ได้เปิดโหมดแปลด้วย AI"}
          </span>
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
          <li>เปิดกล้องในที่สว่าง ให้เห็นหน้า ลำตัวช่วงบน และมือทั้งสองข้าง</li>
          <li>
            เริ่มจากลดมือ รอให้ขึ้น “ยกมือเพื่อเริ่มทำท่า” แล้วทำท่า ASL หนึ่งคำ เช่น hello หรือ
            water
          </li>
          <li>
            ลดมือไว้ข้างลำตัวประมาณ 1 วินาที หาก AI มั่นใจจะเพิ่มคำให้ ถ้าคำไม่ตรง
            ให้เลือกคำอื่นจากตัวเลือกหรือทำใหม่
          </li>
          <li>
            การแก้ข้อความหรือเปิดคลังจะพักการแปล กด “แปลต่อ” เพื่อเริ่มใหม่
            ปิดกล้องแล้วข้อความยังอยู่
          </li>
        </ol>
        <p>
          รองรับ 250 คำแยกกัน ยังไม่แปลบทสนทนาต่อเนื่องหรือภาษามือไทย ภาพ I love you
          ในหน้าแรกเป็นตัวอย่างนอกชุด 250 คำ
        </p>
      </dialog>
    </>
  );
}
