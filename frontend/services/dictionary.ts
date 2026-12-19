import type { Word } from "@backend/services/dictionary";

async function call(path: string, init?: RequestInit) {
  const response = await fetch(path, {
    signal: AbortSignal.timeout(10000),
    ...init,
  });
  if (!response.ok) throw Error("Dictionary request failed");
  return response.json();
}

export async function getWords(): Promise<Word[]> {
  return (await call("/api/vocabulary")).words;
}

export async function translateWord(label: string): Promise<string> {
  const result = await call("/api/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ label }),
  });
  return result.text;
}
