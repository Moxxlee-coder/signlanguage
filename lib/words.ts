export type Word = { en: string; th: string };
export type Step = {
  label: string;
  kind: "image" | "video" | "text" | "letter";
  url?: string;
};
export type Plan = { english: string; items: Step[] };

// Match the longest entry at a word boundary so "thank you" stays together.
function lookup(
  input: string,
  dictionary: Map<string, string>,
  keepEnglish: boolean,
) {
  const tokens = input.trim().split(/\s+/);
  const output: string[] = [];
  for (let i = 0; i < tokens.length;) {
    let end = tokens.length,
      match;
    while (end > i) {
      match = dictionary.get(tokens.slice(i, end).join(" ").toLowerCase());
      if (match) break;
      end--;
    }
    if (match) {
      output.push(match);
      i = end;
    } else {
      const token = tokens[i++];
      if (keepEnglish && !/^[a-z]+$/i.test(token)) return "";
      output.push(token);
    }
  }
  return output.join(" ");
}

export function spell(input: string, words: Word[]): Plan | null {
  if (!input.trim() || input.length > 80) return null;
  const dictionary = new Map<string, string>();
  for (const { en, th } of words) {
    const alternatives = en.split("/");
    th.split(" / ").forEach((word, i) => {
      if (!dictionary.has(word)) dictionary.set(word, alternatives[i] ?? en);
    });
  }
  const english = lookup(input, dictionary, true).toUpperCase();
  if (!/^[A-Z ]+$/.test(english)) return null;
  return {
    english,
    items: [...english.replaceAll(" ", "")].map((label) => ({
      label,
      kind: "letter",
    })),
  };
}

export function translate(input: string, words: Word[]) {
  const dictionary = new Map<string, string>();
  for (const { en, th } of words) {
    dictionary.set(en.toLowerCase(), th);
    if (en.includes("/"))
      en.split("/").forEach((word, i) =>
        dictionary.set(word, th.split(" / ")[i] ?? th),
      );
  }
  return lookup(input, dictionary, false);
}
