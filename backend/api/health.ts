import { vocabulary } from "../services/dictionary";
import { available, enabled } from "./live";

export async function GET(request: Request) {
  return Response.json(
    {
      status: "ok",
      language: "ASL",
      vocabularySize: vocabulary.length,
      aiEnabled: enabled(request),
      aiConnected: await available(request),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
