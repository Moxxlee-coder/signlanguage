import { useEffect, useRef, useState } from "react";
import {
  Camera,
  Image as Picture,
  Pause,
  Play,
  Video,
  VideoOff,
} from "lucide-react";
import { readSigns, states, type SignResult } from "@/services/live";

type Props = {
  live: boolean;
  onLive: (value: boolean) => void;
  ai: "loading" | "off" | "ready" | "offline";
  paused: boolean;
  setPaused: (value: boolean) => void;
  onResult: (result: SignResult) => void;
};

export default function CameraPanel({
  live,
  onLive,
  ai,
  paused,
  setPaused,
  onResult,
}: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [requested, setRequested] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("กำลังเชื่อมต่อ AI");
  const enabled = ai === "ready" || ai === "offline";

  useEffect(() => {
    if (!requested) return;
    let cancelled = false;
    let stream: MediaStream | undefined;
    const player = video.current!;
    function stop() {
      stream?.getTracks().forEach((track) => track.stop());
      player.srcObject = null;
    }
    function close() {
      stop();
      onLive(false);
      setRequested(false);
    }
    function visibility() {
      if (document.hidden) close();
    }
    async function open() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user" },
          audio: false,
        });
        if (cancelled) {
          stop();
          return;
        }
        stream.getVideoTracks()[0].onended = close;
        player.srcObject = stream;
        await player.play();
        if (!cancelled) onLive(true);
      } catch {
        if (cancelled) return;
        close();
        setError("เปิดกล้องไม่ได้ กรุณาอนุญาตใช้กล้อง หรือลองเปิดลิงก์ใน Chrome");
      }
    }
    open();
    window.addEventListener("pagehide", close);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelled = true;
      window.removeEventListener("pagehide", close);
      document.removeEventListener("visibilitychange", visibility);
      stop();
    };
  }, [requested, onLive]);

  useEffect(() => {
    if (!enabled || !live || paused) return;
    const controller = new AbortController();
    setStatus("กำลังเชื่อมต่อ AI");
    setError("");
    readSigns(video.current!, controller.signal, (result) => {
      setStatus(states[result.state]);
      onResult(result);
    }).catch((reason) => {
      if (controller.signal.aborted) return;
      setPaused(true);
      setError(
        reason instanceof Error && /[ก-๙]/.test(reason.message)
          ? reason.message
          : "เชื่อมต่อ AI ไม่สำเร็จ ตรวจเซิร์ฟเวอร์ในเครื่องแล้วกดแปลต่อ",
      );
    });
    return () => controller.abort();
  }, [live, enabled, paused, onResult, setPaused]);

  return (
    <section className="panel">
      <div className="between">
        <h2>
          <Video />
          กล้อง
        </h2>
        <span className={live ? "status on" : "status"} role="status">
          {live ? "กล้องเปิดอยู่" : requested ? "รอสิทธิ์กล้อง" : "กล้องปิดอยู่"}
        </span>
      </div>
      <div className="preview">
        {!live && (
          <img src="/hand-demo.png" alt="ภาพสาธิตท่า I love you ในภาษามืออเมริกัน" />
        )}
        <video
          ref={video}
          autoPlay
          muted
          playsInline
          hidden={!live}
          aria-label="ภาพจากกล้องของคุณ"
        />
        {!live && (
          <div className="frame" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
        )}
        <span className="overlay" role="status">
          {live ? <Video /> : <Picture />}
          {!live
            ? "ภาพตัวอย่าง · ASL"
            : !enabled
              ? "ภาพสด"
              : paused
                ? "พักการแปล"
                : status}
        </span>
      </div>
      {!live && (
        <small className="model-note">
          {ai === "ready"
            ? "AI ในเครื่องพร้อม · ASL 250 คำ"
            : ai === "loading"
              ? "กำลังตรวจสอบ AI"
              : ai === "off"
                ? "โหมดดูภาพ · ปิด AI"
                : "ตรวจสอบ Signly เดิมที่พอร์ต 8765 แล้วลองเปิดกล้อง"}
        </small>
      )}
      {error && <small role="alert">{error}</small>}
      <div className="actions camera-buttons">
        {live && enabled && (
          <button onClick={() => setPaused(!paused)}>
            {paused ? <Play /> : <Pause />}
            {paused ? "แปลต่อ" : "พัก AI"}
          </button>
        )}
        <button
          className="primary"
          disabled={ai === "loading"}
          onClick={() => {
            setError("");
            onLive(false);
            setRequested(!requested);
          }}
        >
          {requested ? <VideoOff /> : <Camera />}
          {live
            ? "ปิดกล้อง"
            : requested
              ? "ยกเลิก"
              : enabled
                ? "เปิดกล้องและแปล"
                : "เปิดกล้อง"}
        </button>
      </div>
    </section>
  );
}
