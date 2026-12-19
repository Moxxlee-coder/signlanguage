import { vocabulary } from "../services/dictionary";

export function GET() {
  return Response.json({
    language: "ASL",
    count: vocabulary.length,
    words: vocabulary,
  });
}
