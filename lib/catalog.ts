import fallback from "@/data/words.json";
import type { Word } from "./words";

export async function catalog(): Promise<{ words: Word[]; source: string }> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url && !key) return { words: fallback, source: "file" };
  if (url && key) {
    try {
      const endpoint = new URL("/rest/v1/signly_vocabulary", url);
      endpoint.search = "select=en,th&language=eq.ASL&order=en.asc";
      const response = await fetch(endpoint, {
        headers: { apikey: key },
        next: { revalidate: 60 },
        signal: AbortSignal.timeout(4500),
      });
      if (response.ok) {
        const words = await response.json();
        if (
          Array.isArray(words) &&
          words.every(
            (w) => typeof w.en === "string" && typeof w.th === "string",
          )
        )
          return { words, source: "supabase" };
      }
    } catch {
      /* The class demo still works if the database is offline. */
    }
  }
  return { words: fallback, source: "fallback" };
}
