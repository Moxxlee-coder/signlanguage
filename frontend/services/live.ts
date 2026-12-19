export type Choice = {
  en: string;
  th: string;
  score: number;
  review?: boolean;
};
export const states = {
  ready: "ยกมือเพื่อเริ่มทำท่า",
  reading: "กำลังอ่านท่า · ลดมือเพื่อจบคำ",
  lower: "ลดมือก่อนเริ่มคำถัดไป",
  retry: "เห็นมือสั้นเกินไป ลองทำท่าอีกครั้ง",
};
export type SignResult = {
  state: keyof typeof states;
  choices?: Choice[];
  accept?: boolean;
};

async function post(
  action: "start" | "frame",
  key?: string,
  body?: Blob,
  signal?: AbortSignal,
) {
  const headers: Record<string, string> = { "X-Signly": "1" };
  if (key) headers["X-Signly-Stream"] = key;
  const timeout = AbortSignal.timeout(20000);
  const res = await fetch("/api/live/" + action, {
    method: "POST",
    headers,
    body,
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "อ่านท่าไม่ได้");
  return data;
}

// Only encode the next frame after the previous one has been processed.
export async function readSigns(
  video: HTMLVideoElement,
  signal: AbortSignal,
  onResult: (result: SignResult) => void,
) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("ไม่สามารถอ่านภาพกล้องได้");
  // Let slow starts return their key so a cancelled stream can still be released.
  const { key } = await post("start");
  const release = () => {
    void fetch("/api/live/stop", {
      method: "POST",
      keepalive: true,
      headers: { "X-Signly": "1", "X-Signly-Stream": key },
    }).catch(() => {});
  };
  if (signal.aborted) {
    release();
    return;
  }
  signal.addEventListener("abort", release, { once: true });
  try {
    while (!signal.aborted) {
      const start = performance.now();
      if (video.readyState >= 2 && video.videoWidth && video.videoHeight) {
        const ratio = Math.min(
          1,
          640 / Math.max(video.videoWidth, video.videoHeight),
        );
        const w = Math.round(video.videoWidth * ratio),
          h = Math.round(video.videoHeight * ratio);
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        ctx.drawImage(video, 0, 0, w, h);
        const blob = await new Promise<Blob | null>((done) =>
          canvas.toBlob(done, "image/jpeg", 0.83),
        );
        if (!blob) throw Error("อ่านภาพไม่ได้ ลองเปิดกล้องอีกครั้ง");
        if (signal.aborted) return;
        const result = await post("frame", key, blob, signal);
        if (signal.aborted) return;
        onResult(result);
      }
      await new Promise((done) =>
        setTimeout(done, Math.max(0, 80 - (performance.now() - start))),
      );
    }
  } finally {
    signal.removeEventListener("abort", release);
    if (!signal.aborted) release();
  }
}
