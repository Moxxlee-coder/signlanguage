import { useEffect, useState } from "react";
import {
  Copy,
  MessageSquareText,
  RotateCcw,
  Trash2,
  Volume2,
} from "lucide-react";

import Dictionary from "./Dictionary";

export default function TextPanel({
  live,
  sample,
}: {
  live: boolean;
  sample: string;
}) {
  // Keep the editable demo and the user's own text separate.
  const [demo, setDemo] = useState(sample);
  const [draft, setDraft] = useState("");
  const [message, setMessage] = useState("");
  const text = live ? draft : demo;
  const update = live ? setDraft : setDemo;
  const empty = !text.trim();

  useEffect(() => {
    setMessage("");
    return () => window.speechSynthesis?.cancel();
  }, [live, text]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage("คัดลอกแล้ว");
    } catch {
      setMessage("กรุณาเลือกข้อความแล้วคัดลอกด้วยตัวเอง");
    }
  }

  function speak() {
    if (!window.speechSynthesis) {
      setMessage("เบราว์เซอร์นี้ยังไม่รองรับเสียงอ่าน");
      return;
    }
    window.speechSynthesis.cancel();
    const voice = new SpeechSynthesisUtterance(text);
    voice.lang = "th-TH";
    voice.onerror = (e) => {
      if (e.error !== "interrupted" && e.error !== "canceled")
        setMessage("อ่านไม่ได้ ลองตรวจเสียงภาษาไทยในอุปกรณ์");
    };
    setMessage("");
    window.speechSynthesis.speak(voice);
  }

  return (
    <section className="panel">
      <div className="between">
        <h2>
          <MessageSquareText />
          ข้อความที่แปลได้
        </h2>
        <button className="clear" disabled={empty} onClick={() => update("")}>
          <Trash2 />
          ล้าง
        </button>
      </div>
      <div className="result">
        <div className="between">
          <label htmlFor="result">
            {!live && demo === sample ? "คำแปลตัวอย่าง" : "ข้อความของคุณ"}
          </label>
          <span>ภาษาไทย</span>
        </div>
        <textarea
          id="result"
          value={text}
          maxLength={300}
          placeholder="พิมพ์ข้อความที่นี่"
          onChange={(event) => update(event.target.value)}
        />
        <div className="between meta">
          <small role="status">
            {message || (live ? "กล้องยังไม่แปลท่ามืออัตโนมัติ" : "แตะข้อความเพื่อแก้ไข")}
          </small>
          {!live && demo !== sample ? (
            <button className="reset" onClick={() => update(sample)}>
              <RotateCcw />
              คืนตัวอย่าง
            </button>
          ) : (
            <span>{text.length}/300</span>
          )}
        </div>
      </div>
      <Dictionary
        key={String(live)}
        add={(word) => {
          const prefix = !live && text === sample ? "" : text.trimEnd();
          const next = prefix ? prefix + " " + word : word;
          if (next.length > 300) return false;
          update(next);
          return true;
        }}
      />
      <div className="actions">
        <button disabled={empty} onClick={speak}>
          <Volume2 />
          ฟังเสียง
        </button>
        <button disabled={empty} onClick={copy}>
          <Copy />
          คัดลอก
        </button>
      </div>
    </section>
  );
}
