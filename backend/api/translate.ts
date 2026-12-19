import { translate } from "../services/dictionary";

function error(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

// Only a short ASL class label is accepted here. No files or camera frames.
export async function POST(request: Request) {
  const type = request.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();
  if (type !== "application/json") return error("กรุณาส่งข้อมูลแบบ JSON", 415);
  const limit = 1024;
  const tooLarge = () => error("ขนาดคำขอเกิน 1 KB", 413);
  if (Number(request.headers.get("content-length")) > limit) return tooLarge();

  const reader = request.body?.getReader();
  if (!reader) return error("กรุณาส่งรหัสท่ามือ", 400);
  const bytes = new Uint8Array(limit);
  let size = 0;
  let body;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (size + value.length > limit) {
        await reader.cancel();
        return tooLarge();
      }
      bytes.set(value, size);
      size += value.length;
    }
    body = JSON.parse(new TextDecoder().decode(bytes.subarray(0, size)));
  } catch {
    return error("อ่าน JSON ไม่ได้", 400);
  }
  if (
    typeof body?.label !== "string" ||
    !body.label.trim() ||
    body.label.length > 64 ||
    Object.keys(body).length !== 1
  ) {
    return error("ส่งเฉพาะ label เป็นข้อความ 1–64 ตัวอักษร", 400);
  }
  const result = translate(body.label);
  return result ? Response.json(result) : error("ไม่พบรหัสนี้ในคลังคำศัพท์", 422);
}
