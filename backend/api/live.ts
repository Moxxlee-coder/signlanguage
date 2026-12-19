// Proxy just the original Signly live protocol, and only on the loopback interface.
const python = "http://127.0.0.1:8765/api";
const noStore = { "Cache-Control": "no-store" };

export function enabled(request: Request) {
  const host = request.headers.get("host") || "";
  const origin = request.headers.get("origin");
  return (
    process.env.SIGNLY_LOCAL_AI === "1" &&
    !process.env.VERCEL &&
    /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) &&
    (!origin || origin === "http://" + host || origin === "https://" + host)
  );
}

export async function available(request: Request) {
  if (!enabled(request)) return false;
  try {
    const result = await fetch(python + "/vocabulary", {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(2000),
    });
    if (!result.ok) return false;
    const words = await result.json();
    return (
      Array.isArray(words) &&
      words.length === 250 &&
      words.some((word) => word.en === "hello" && word.th === "สวัสดี")
    );
  } catch {
    return false;
  }
}

export async function live(request: Request, action: string) {
  const error = (message: string, status: number) =>
    Response.json({ error: message }, { status, headers: noStore });
  if (!enabled(request) || !["start", "frame", "stop"].includes(action))
    return error("เปิดใช้ได้เฉพาะโหมด AI ในเครื่อง", 404);
  if (request.headers.get("x-signly") !== "1") return error("คำขอไม่ถูกต้อง", 403);
  const headers: Record<string, string> = { "X-Signly": "1" };
  if (action !== "start") {
    const key = request.headers.get("x-signly-stream");
    if (!key || !/^[A-Za-z0-9_-]{32}$/.test(key))
      return error("รหัสกล้องไม่ถูกต้อง", 400);
    headers["X-Signly-Stream"] = key;
  }
  let body: ArrayBuffer | undefined;
  if (action === "frame") {
    const length = Number(request.headers.get("content-length"));
    if (
      request.headers.get("content-type") !== "image/jpeg" ||
      !length ||
      length < 1 ||
      length > 524288
    )
      return error("ส่งภาพ JPEG ขนาดไม่เกิน 512 KB", 422);
    body = await request.arrayBuffer();
    if (body.byteLength !== length) return error("ภาพไม่ครบ", 400);
    headers["Content-Type"] = "image/jpeg";
  }
  try {
    const result = await fetch(python + "/live/" + action, {
      method: "POST",
      headers,
      body,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    return Response.json(await result.json(), {
      status: result.status,
      headers: noStore,
    });
  } catch {
    return error("ติดต่อ AI ไม่ได้ ตรวจว่าเปิด Signly เดิมบนพอร์ต 8765 แล้ว", 503);
  }
}
