"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Camera as Lens,
  Check,
  Copy,
  Hand as Logo,
  Languages,
  LockKeyhole,
  Search,
  TextCursorInput,
  Trash2,
  Undo2,
} from "lucide-react";
import { translate, type Word } from "@/lib/words";
import Hand, { alphabet, motion } from "./Hand";
import Camera from "./Camera";
import Playback from "./Playback";

const tabs = [
  {
    name: "มือเป็นข้อความ",
    icon: Lens,
    title: "แปลภาษามือ",
    detail: "ทำท่าทีละตัว แล้วเลือกตัวอักษรที่ตรงเพื่อสะกดคำภาษาอังกฤษ",
  },
  {
    name: "ข้อความเป็นมือ",
    icon: TextCursorInput,
    title: "ข้อความเป็นภาษามือ",
    detail:
      "พูดหรือพิมพ์คำไทยจากคลัง เว้นวรรคระหว่างคำ หรือพิมพ์ภาษาอังกฤษเพื่อดูการสะกดแบบ ASL",
  },
  {
    name: "คลังคำศัพท์",
    icon: BookOpen,
    title: "คลังคำศัพท์",
    detail: "ค้นหาคำไทยหรืออังกฤษ แล้วเลือกคำเพื่อฝึกสะกดด้วยมือ",
  },
];

export default function Workspace({ local }: { local: boolean }) {
  const [tab, setTab] = useState(0);
  const [words, setWords] = useState<Word[]>([]);
  const [source, setSource] = useState("");
  const [phrase, setPhrase] = useState("");
  const [initial, setInitial] = useState("");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState("");
  const [wordMode, setWordMode] = useState(false);
  const [letter, setLetter] = useState("");
  useEffect(() => {
    fetch("/api/vocabulary")
      .then((res) => res.json())
      .then((data) => {
        setWords(data.words);
        setSource(data.source);
      })
      .catch(() => setSource("error"));
  }, []);
  const match = words.filter((w) =>
    (w.en + " " + w.th).toLowerCase().includes(query.trim().toLowerCase()),
  );
  const result = translate(phrase, words);
  function pick(part: string) {
    setPhrase((prev) =>
      (prev + (wordMode && prev ? " " : "") + part).slice(0, 120),
    );
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(result);
      setCopied("คัดลอกแล้ว");
    } catch {
      setCopied("เลือกข้อความเพื่อคัดลอกเอง");
    }
    setTimeout(() => setCopied(""), 2000);
  }
  return (
    <>
      <header>
        <div className="wrap bar">
          <div className="brand">
            <span>
              <Logo />
            </span>
            Signly
          </div>
          <nav>
            {tabs.map(({ name, icon: Icon }, i) => (
              <button
                key={name}
                aria-current={i === tab ? "page" : undefined}
                onClick={() => {
                  setTab(i);
                  setInitial("");
                }}
              >
                <Icon />
                {name}
              </button>
            ))}
          </nav>
          <div className="locale">
            ASL <ArrowRight /> TH
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="heading">
          <div>
            <h1>{tabs[tab].title}</h1>
            <p>
              {!tab && wordMode
                ? "จับท่าภาษามืออเมริกันทีละคำ แล้วเลือกคำแปลจากโมเดลในคอม"
                : tabs[tab].detail}
            </p>
          </div>
          {!tab &&
            (local ? (
              <select
                aria-label="โหมดกล้อง"
                value={wordMode ? "word" : "letter"}
                onChange={(e) => setWordMode(e.target.value === "word")}
              >
                <option value="letter">สะกด A–Z</option>
                <option value="word">ท่าทั้งคำ · Python</option>
              </select>
            ) : (
              <small>
                <LockKeyhole />
                ภาพจากกล้องอยู่บนอุปกรณ์นี้
              </small>
            ))}
        </div>
        {source === "error" && <p role="alert">โหลดคลังคำไม่ได้ กรุณาโหลดหน้าใหม่</p>}
        {source === "fallback" && (
          <p role="alert">เชื่อมต่อ Supabase ไม่ได้ กำลังใช้คลังคำสำรอง</p>
        )}
        {tab === 0 && (
          <>
            <div className="columns">
              <Camera
                key={String(wordMode)}
                wordMode={wordMode}
                onPick={pick}
              />
              <section className="card editor">
                <div className="between">
                  <h2>
                    <Languages />
                    ข้อความที่แปลได้
                  </h2>
                  <button
                    className="icon"
                    title="ล้างทั้งหมด"
                    aria-label="ล้างทั้งหมด"
                    disabled={!phrase}
                    onClick={() => setPhrase("")}
                  >
                    <Trash2 />
                  </button>
                </div>
                <textarea
                  aria-label="ข้อความที่สะกด"
                  maxLength={120}
                  placeholder="ตัวอักษรที่เลือกจะแสดงที่นี่…"
                  value={phrase}
                  onChange={(e) => setPhrase(e.target.value)}
                />
                <div className="row">
                  <button
                    disabled={!phrase}
                    onClick={() =>
                      setPhrase(
                        wordMode
                          ? phrase.split(" ").slice(0, -1).join(" ")
                          : phrase.slice(0, -1),
                      )
                    }
                  >
                    <Undo2 />
                    ย้อนกลับ
                  </button>
                  <button
                    disabled={
                      !phrase || phrase.length >= 120 || phrase.endsWith(" ")
                    }
                    onClick={() =>
                      setPhrase(phrase.length < 120 ? phrase + " " : phrase)
                    }
                  >
                    เว้นวรรค
                  </button>
                </div>
                <div className="output">
                  <small>คำแปลภาษาไทย</small>
                  <p aria-live="polite">{result || "รอข้อความ"}</p>
                </div>
                <button className="primary" disabled={!result} onClick={copy}>
                  {copied ? <Check /> : <Copy />}
                  {copied || "คัดลอกคำแปล"}
                </button>
              </section>
            </div>
            {!wordMode && (
              <section className="card examples">
                <div className="between">
                  <h2>
                    <BookOpen />
                    ตัวอย่างท่ามือ A–Z
                  </h2>
                  <small>แตะเพื่อดูท่าขนาดใหญ่</small>
                </div>
                <div className="strip">
                  {[...alphabet].map((l) => (
                    <button key={l} onClick={() => setLetter(l)}>
                      <Hand letter={l} />
                      {l}
                    </button>
                  ))}
                </div>
                <small>
                  กล้องอ่านท่านิ่ง 24 ตัวอักษร ส่วน J และ Z ต้องขยับมือ ให้เลือกเพิ่มเอง •
                  คำนอกคลังจะแสดงตามที่สะกด
                </small>
              </section>
            )}
            {letter && (
              <dialog
                ref={(node) => {
                  if (node && !node.open) node.showModal();
                }}
                onClose={() => setLetter("")}
              >
                <div className="stage">
                  <Hand letter={letter} />
                  <h1>{letter}</h1>
                  <p>{motion[letter] || "ลองทำท่าตามภาพหน้ากล้อง"}</p>
                  <div className="row">
                    <button onClick={() => setLetter("")}>ปิด</button>
                    <button
                      className="primary"
                      onClick={() => {
                        pick(letter);
                        setLetter("");
                      }}
                    >
                      เพิ่ม {letter}
                    </button>
                  </div>
                </div>
              </dialog>
            )}
          </>
        )}
        {tab === 1 && (
          <Playback key={initial} initial={initial} local={local} />
        )}
        {tab === 2 && (
          <>
            <label className="search">
              <Search />
              <input
                placeholder="ค้นหาคำศัพท์"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <span>{match.length} คำ</span>
            </label>
            <div className="list">
              {match.map((w) => (
                <button
                  key={w.en}
                  onClick={() => {
                    setInitial(w.en.replaceAll("/", " "));
                    setTab(1);
                  }}
                >
                  <span>
                    <b>{w.th}</b>
                    {w.en}
                  </span>
                  <ArrowRight />
                </button>
              ))}
            </div>
            {!match.length && <p>ไม่พบคำศัพท์ ลองค้นหาคำอื่น</p>}
          </>
        )}
        <footer>
          Signly · ภาษามืออเมริกัน (ASL){" "}
          {source && source !== "error" && " · " + words.length + " คำ"}{" "}
          {source === "supabase" && " · Supabase"}
        </footer>
      </main>
    </>
  );
}
