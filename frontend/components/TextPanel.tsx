import { useEffect, useState, type Dispatch } from "react";
import {
  Copy,
  MessageSquareText,
  RotateCcw,
  Trash2,
  Volume2,
} from "lucide-react";
import Dictionary from "./Dictionary";
import type { Transcript, Action } from "@/services/transcript";

type Props = {
  live: boolean;
  sample: string;
  draft: Transcript;
  dispatch: Dispatch<Action>;
  pause: () => void;
};

export default function TextPanel({
  live,
  sample,
  draft,
  dispatch,
  pause,
}: Props) {
  const { text, options, demo, note } = draft;
  const [message, setMessage] = useState("");
  const empty = !text.trim();
  function update(value: string) {
    pause();
    dispatch({ type: "edit", text: value });
  }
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
        <button
          className="clear"
          disabled={empty && !options.length}
          onClick={() => update("")}
        >
          <Trash2 />
          ล้าง
        </button>
      </div>
      <div className="result">
        <div className="between">
          <label htmlFor="result">{demo ? "คำแปลตัวอย่าง" : "ข้อความของคุณ"}</label>
          <span>ภาษาไทย</span>
        </div>
        <textarea
          id="result"
          value={text}
          maxLength={300}
          placeholder={live ? "รอคำจากท่ามือ…" : "พิมพ์ข้อความที่นี่"}
          onFocus={pause}
          onChange={(event) => update(event.target.value)}
        />
        <div className="between meta">
          <small role="status">{message || "แตะข้อความเพื่อแก้ไข"}</small>
          {!live && !demo ? (
            <button
              className="reset"
              onClick={() => dispatch({ type: "restore", sample })}
            >
              <RotateCcw />
              คืนตัวอย่าง
            </button>
          ) : (
            <span>{text.length}/300</span>
          )}
        </div>
      </div>
      {options.length > 0 && (
        <div className="predictions">
          <small role="status">{note}</small>
          <div>
            {options.map((word, index) => (
              <button
                key={word.en}
                onClick={() =>
                  dispatch({ type: "choose", index, at: performance.now() })
                }
              >
                {word.th} <span>{Math.round(word.score * 100)}%</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <Dictionary
        key={String(live)}
        onOpen={pause}
        add={(word) => {
          const prefix = demo ? "" : text.trimEnd();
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
