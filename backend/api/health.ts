import { vocabulary } from "../services/dictionary";

export function GET() {
  return Response.json({
    status: "ok",
    language: "ASL",
    vocabularySize: vocabulary.length,
    aiConnected: false,
  });
}
