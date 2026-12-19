import words from "../data/vocabulary.json";

export type Word = { label: string; en: string; th: string };

// ILY illustrates the home screen and is not a trained label.
export const example = { label: "ILY", en: "I love you", th: "ฉันรักคุณ" };
export const vocabulary: Word[] = words;

const index = new Map<string, Word>();
for (const word of [...words, example]) {
  const key = word.label.toLowerCase();
  if (index.has(key)) throw new Error("Duplicate label: " + key);
  index.set(key, word);
}

export function translate(label: string) {
  const word = index.get(label.trim().toLowerCase());
  if (!word) return null;
  return {
    label: word.label,
    en: word.en,
    text: word.th,
    source: word === example ? "example" : "dictionary",
  };
}
