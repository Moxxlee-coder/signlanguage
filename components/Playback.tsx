import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Mic,
  Pause,
  Play,
  TextCursorInput,
} from "lucide-react";
import type { Plan } from "@/lib/words";
import Hand, { motion } from "./Hand";

type Recognition = {
  lang: string;
  start(): void;
  abort(): void;
  onresult(event: { results: { transcript: string }[][] }): void;
  onerror(): void;
  onend(): void;
};

export default function Playback({
  initial,
  local,
}: {
  initial: string;
  local: boolean;
}) {
  const [text, setText] = useState(initial);
  const [plan, setPlan] = useState<Plan>();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [listening, setListening] = useState(false);
  const speech = useRef<Recognition | null>(null);
  const step = plan?.items[index];

  useEffect(
    () => () => {
      speech.current?.abort();
    },
    [],
  );
  useEffect(() => {
    if (!playing || !plan || step?.kind === "video") return;
    const id = setTimeout(() => {
      if (index + 1 < plan.items.length) setIndex(index + 1);
      else setPlaying(false);
    }, 1300);
    return () => clearTimeout(id);
  }, [index, playing, plan, step]);

  function listen() {
    if (listening) {
      speech.current?.abort();
      return;
    }
    const browser = window as Window & {
      SpeechRecognition?: new () => Recognition;
      webkitSpeechRecognition?: new () => Recognition;
    };
    const Engine = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
    if (!Engine) {
      setError("เบราว์เซอร์นี้ไม่รองรับการถอดเสียง ลองพิมพ์แทน");
      return;
    }
    setError("");
    const mic = new Engine();
    speech.current = mic;
    mic.lang = "th-TH";
    mic.onresult = (event) => {
      setText(event.results[0][0].transcript.slice(0, 80));
      setPlan(undefined);
      setPlaying(false);
    };
    mic.onerror = () => setError("ไม่ได้รับเสียง กรุณาตรวจไมโครโฟนหรือพิมพ์แทน");
    mic.onend = () => setListening(false);
    try {
      mic.start();
      setListening(true);
    } catch {
      setError("เปิดไมโครโฟนไม่ได้");
    }
  }

  async function show(input: string) {
    setError("");
    setPlaying(false);
    setBusy(true);
    setPlan(undefined);
    try {
      const res = await fetch(
        local ? "/private/api/playback" : "/api/playback",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-Signly": "1" },
          body: JSON.stringify({ text: input }),
          signal: AbortSignal.timeout(30000),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        return;
      }
      setPlan(data);
      setIndex(0);
      setPlaying(true);
    } catch {
      setError("แสดงท่าไม่ได้ กรุณาตรวจการเชื่อมต่อ");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="columns reverse">
      <section className="card editor">
        <h2>
          <TextCursorInput />
          ข้อความต้นฉบับ
        </h2>
        <textarea
          value={text}
          disabled={busy}
          maxLength={80}
          placeholder="เช่น สวัสดี หรือ HELLO"
          aria-label="ข้อความต้นฉบับ"
          onChange={(e) => {
            setText(e.target.value);
            setPlan(undefined);
            setPlaying(false);
            setError("");
          }}
        />
        <div className="row">
          {["สวัสดี", "ขอบคุณ", "น้ำ"].map((w) => (
            <button
              key={w}
              disabled={busy || listening}
              onClick={() => {
                setText(w);
                show(w);
              }}
            >
              {w}
            </button>
          ))}
        </div>
        <div className="row">
          <button disabled={busy} onClick={listen}>
            <Mic />
            {listening ? "หยุดฟัง" : "พูดภาษาไทย"}
          </button>
          <button
            className="primary"
            disabled={!text.trim() || busy || listening}
            onClick={() => show(text)}
          >
            <Play />
            {busy ? "กำลังแปลง" : "แสดงท่ามือ"}
          </button>
        </div>
        <small>การพูดอาจส่งเสียงไปยังบริการถอดเสียงของเบราว์เซอร์</small>
        {error && <p role="alert">{error}</p>}
      </section>
      <section className="card stage">
        {!step || !plan ? (
          <>
            <Hand letter="L" />
            <h2>ท่ามือจะแสดงที่นี่</h2>
            <p>พิมพ์ข้อความหรือเลือกคำตัวอย่าง</p>
          </>
        ) : (
          <>
            <b>{plan.english}</b>
            {step.kind === "letter" ? (
              <Hand letter={step.label} />
            ) : step.kind === "video" ? (
              <video
                controls
                autoPlay
                muted
                playsInline
                key={index}
                src={"/private" + step.url}
                onEnded={() =>
                  index + 1 < plan.items.length
                    ? setIndex(index + 1)
                    : setPlaying(false)
                }
              />
            ) : step.kind === "image" ? (
              <img src={"/private" + step.url} alt={step.label} />
            ) : null}
            <h2>{step.label}</h2>
            <span>{motion[step.label]}</span>
            <div className="row">
              <button
                aria-label="ก่อนหน้า"
                disabled={!index}
                onClick={() => {
                  setPlaying(false);
                  setIndex(index - 1);
                }}
              >
                <ChevronLeft />
              </button>
              {step.kind !== "video" && (
                <button
                  aria-label={playing ? "หยุด" : "เล่น"}
                  onClick={() => {
                    if (!playing && index + 1 === plan.items.length)
                      setIndex(0);
                    setPlaying(!playing);
                  }}
                >
                  {playing ? <Pause /> : <Play />}
                </button>
              )}
              <span>
                {index + 1} / {plan.items.length}
              </span>
              <button
                aria-label="ถัดไป"
                disabled={index + 1 >= plan.items.length}
                onClick={() => {
                  setPlaying(false);
                  setIndex(index + 1);
                }}
              >
                <ChevronRight />
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
