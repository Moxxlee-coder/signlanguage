import { useRef, useState } from "react";
import { BookOpen, Plus, Search, X } from "lucide-react";
import { getWords, translateWord } from "@/services/dictionary";
import type { Word } from "@backend/services/dictionary";

type Props = { onOpen: () => void; add: (text: string) => boolean };

export default function Dictionary({ add, onOpen }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [words, setWords] = useState<Word[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const session = useRef(0);

  async function open() {
    onOpen();
    const token = ++session.current;
    setQuery("");
    setError("");
    setBusy(false);
    dialog.current?.showModal();
    search.current?.focus();
    if (words.length) return;
    setBusy(true);
    try {
      const entries = await getWords();
      if (token === session.current) setWords(entries);
    } catch {
      if (token === session.current) setError("โหลดคลังคำไม่ได้ กรุณาลองอีกครั้ง");
    } finally {
      if (token === session.current) setBusy(false);
    }
  }

  async function select(label: string) {
    const token = session.current;
    setBusy(true);
    setError("");
    try {
      const text = await translateWord(label);
      if (!dialog.current?.open || token !== session.current) return;
      if (add(text)) dialog.current.close();
      else setError("ข้อความจะเกิน 300 ตัวอักษร กรุณาย่อข้อความก่อนเพิ่มคำ");
    } catch {
      if (token === session.current) setError("แปลคำไม่ได้ ลองเลือกคำอีกครั้ง");
    } finally {
      if (token === session.current) setBusy(false);
    }
  }

  const q = query.trim().toLowerCase();
  const rank = (word: Word) => {
    const terms = [word.label, word.en, word.th].map((term) =>
      term.toLowerCase(),
    );
    if (terms.includes(q)) return 0;
    if (terms.some((term) => term.startsWith(q))) return 1;
    return terms.some((term) => term.includes(q)) ? 2 : 3;
  };
  const matches = q
    ? words
        .map((word) => ({ word, priority: rank(word) }))
        .filter((item) => item.priority < 3)
        .sort((a, b) => a.priority - b.priority)
        .map((item) => item.word)
    : words;
  return (
    <>
      <button className="dictionary-button" onClick={open}>
        <BookOpen /> เลือกจากคลังคำศัพท์
      </button>
      <dialog
        className="dictionary"
        ref={dialog}
        aria-labelledby="vocab-title"
        onClose={() => {
          session.current++;
        }}
      >
        <div className="between">
          <h2 id="vocab-title">
            <BookOpen />
            คลังคำศัพท์ ASL
          </h2>
          <button
            aria-label="ปิดคลังคำศัพท์"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <label className="search">
          <Search />
          <input
            type="search"
            ref={search}
            value={query}
            placeholder="ค้นหา เช่น น้ำ หรือ water"
            aria-label="ค้นหาคำศัพท์"
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="between counts">
          <span role="status">
            {busy
              ? "กำลังโหลด…"
              : matches.length + " จาก " + words.length + " คำ"}
          </span>
          <small>เลือกเพื่อเพิ่มคำภาษาไทย</small>
        </div>
        {error && <p role="alert">{error}</p>}
        <div className="entries" key={q}>
          {!matches.length && !busy && !error && <p>ไม่พบคำ ลองพิมพ์คำสั้นลง</p>}
          {matches.map((w) => (
            <button
              disabled={busy}
              key={w.label}
              onClick={() => select(w.label)}
            >
              <span>
                <strong>{w.th}</strong>
                <span lang="en">{w.en}</span>
              </span>
              <Plus />
            </button>
          ))}
        </div>
      </dialog>
    </>
  );
}
