import { useEffect, useRef, useState } from "react";
import { Camera, Image as Picture, Video, VideoOff } from "lucide-react";

type Props = { live: boolean; onLive: (value: boolean) => void };

export default function CameraPanel({ live, onLive }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [requested, setRequested] = useState(false);
  const [error, setError] = useState("");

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
        setError("เปิดกล้องไม่ได้ ลองตรวจสิทธิ์กล้องและใช้ HTTPS หรือ localhost");
      }
    }
    open();
    window.addEventListener("pagehide", close);
    return () => {
      cancelled = true;
      window.removeEventListener("pagehide", close);
      stop();
    };
  }, [requested, onLive]);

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
        <div className="frame" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
        <span className="overlay">
          {live ? <Video /> : <Picture />}
          {live ? "ภาพสด · ยังไม่เชื่อม AI" : "ภาพตัวอย่าง · ASL"}
        </span>
      </div>
      {error && <small role="alert">{error}</small>}
      <button
        className="primary"
        onClick={() => {
          setError("");
          onLive(false);
          setRequested(!requested);
        }}
      >
        {requested ? <VideoOff /> : <Camera />}
        {live ? "ปิดกล้อง" : requested ? "ยกเลิก" : "เปิดกล้อง"}
      </button>
    </section>
  );
}
