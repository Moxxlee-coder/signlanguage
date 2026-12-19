import { useEffect, useRef, useState } from "react";
import { Camera as Lens, Hand, ScanLine, VideoOff } from "lucide-react";
import type { HandLandmarker } from "@mediapipe/tasks-vision";
import samples from "@/data/hands.json";
import { normalize, suggest } from "@/lib/recognize";
import type { Word } from "@/lib/words";

type Props = { wordMode: boolean; onPick: (letter: string) => void };

export default function Camera({ wordMode, onPick }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [choices, setChoices] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const pending = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!open) return;
    let stopped = false,
      timer = 0;
    let stream: MediaStream | undefined;
    let model: HandLandmarker | undefined;
    const player = video.current!;
    async function run() {
      setMessage("กำลังขอสิทธิ์กล้อง");
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      if (stopped) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      player.srcObject = stream;
      await player.play();
      if (stopped) return;
      if (!wordMode) {
        setMessage("กำลังโหลดโมเดลตรวจจับมือ");
        const { FilesetResolver, HandLandmarker } =
          await import("@mediapipe/tasks-vision");
        const files = await FilesetResolver.forVisionTasks("/runtime");
        model = await HandLandmarker.createFromOptions(files, {
          baseOptions: { modelAssetPath: "/runtime/hand.task" },
          runningMode: "VIDEO",
          numHands: 1,
        });
        if (stopped) {
          model.close();
          return;
        }
        let last = "",
          held = 0;
        timer = window.setInterval(() => {
          if (!model || player.readyState < 2) return;
          const hand = model.detectForVideo(player, performance.now())
            .landmarks[0];
          const result = hand
            ? suggest(
                normalize(hand, player.videoWidth / player.videoHeight),
                samples,
              )
            : [];
          const top = result[0] || "";
          held = last === top ? held + 1 : 1;
          last = top;
          if (held >= 3 && top) {
            setChoices(result);
            setMessage("แตะตัวอักษรที่ตรงกับท่ามือ");
          } else if (!top) setMessage("ยกมือให้เห็นครบทั้งห้านิ้ว");
        }, 160);
      }
      setReady(true);
      setMessage(wordMode ? "ให้กล้องเห็นมือและลำตัว" : "ทำท่าค้างไว้ครึ่งวินาที");
    }
    run().catch(() => {
      if (!stopped) {
        setMessage(
          stream
            ? "โหลดกล้องหรือโมเดลไม่ได้ กรุณาลองอีกครั้ง"
            : "เปิดกล้องไม่ได้ ตรวจสิทธิ์กล้องและใช้ HTTPS หรือ localhost",
        );
        setOpen(false);
      }
    });
    return () => {
      stopped = true;
      clearInterval(timer);
      pending.current?.abort();
      model?.close();
      stream?.getTracks().forEach((t) => t.stop());
      player.srcObject = null;
    };
  }, [open, wordMode]);

  async function record() {
    const request = new AbortController();
    pending.current = request;
    setBusy(true);
    setChoices([]);
    setMessage("ทำท่า 1 คำใน 3 วินาที");
    try {
      const frames = new FormData(),
        canvas = document.createElement("canvas");
      const player = video.current!;
      canvas.width = 480;
      canvas.height = Math.round(
        (480 * player.videoHeight) / player.videoWidth,
      );
      for (let i = 0; i < 24; i++) {
        request.signal.throwIfAborted();
        canvas
          .getContext("2d")!
          .drawImage(player, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/jpeg", 0.76),
        );
        if (blob) frames.append("frame", blob, "frame.jpg");
        await new Promise((resolve) => setTimeout(resolve, 125));
      }
      request.signal.throwIfAborted();
      setMessage("กำลังอ่านท่ามือ");
      const res = await fetch("/private/api/sign/word", {
        method: "POST",
        headers: { "X-Signly": "1" },
        body: frames,
        signal: request.signal,
      });
      const data = await res.json();
      if (!res.ok) throw Error(data.error);
      setChoices(data.map((w: Word) => w.th));
      setMessage("เลือกคำที่ตรง หรือถ่ายใหม่");
    } catch {
      if (!request.signal.aborted)
        setMessage("อ่านท่าไม่ได้ ลองใหม่หรือตรวจเซิร์ฟเวอร์ Python");
    } finally {
      if (!request.signal.aborted) setBusy(false);
    }
  }

  return (
    <section className="camera">
      <video ref={video} autoPlay playsInline muted hidden={!open} />
      <span className="status">
        <i className={ready ? "live" : ""} />
        {ready ? "กล้องทำงาน" : open ? "กำลังเชื่อมต่อ" : "กล้องปิดอยู่"}
      </span>
      <span className="mode">ASL · {wordMode ? "คำศัพท์" : "A–Z"}</span>
      <div className="frame">
        <i />
        <i />
        <i />
        <i />
      </div>
      {!open && (
        <div className="start">
          <div className="hand">
            <Hand size={49} strokeWidth={1.6} />
          </div>
          <h2>พร้อมเริ่มแปลหรือยัง?</h2>
          <p>{message || "เปิดกล้องแล้วทำท่ามือในกรอบ"}</p>
          <button className="primary" onClick={() => setOpen(true)}>
            <Lens />
            เปิดกล้อง
          </button>
        </div>
      )}
      {open && (
        <div className="controls">
          <span>{message}</span>
          <div className="row">
            {choices.map((choice, i) => (
              <button
                key={i}
                onClick={() => {
                  onPick(choice);
                  setChoices([]);
                }}
              >
                {choice}
              </button>
            ))}
          </div>
          <div className="row">
            {wordMode && ready && (
              <button disabled={busy} className="primary" onClick={record}>
                <ScanLine />
                จับท่า
              </button>
            )}
            <button
              onClick={() => {
                setOpen(false);
                setReady(false);
                setBusy(false);
                setChoices([]);
                setMessage("");
              }}
            >
              <VideoOff />
              ปิดกล้อง
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
