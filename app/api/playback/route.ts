import { catalog } from "@/lib/catalog";
import { spell } from "@/lib/words";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (
    typeof body?.text !== "string" ||
    !body.text.trim() ||
    body.text.length > 80
  )
    return Response.json({ error: "กรุณาพิมพ์ 1–80 ตัวอักษร" }, { status: 400 });
  const plan = spell(body.text, (await catalog()).words);
  if (!plan)
    return Response.json(
      { error: "ลองเว้นวรรคระหว่างคำไทย เลือกคำจากคลัง หรือพิมพ์ภาษาอังกฤษ A–Z" },
      { status: 422 },
    );
  return Response.json(plan);
}
