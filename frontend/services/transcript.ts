import type { Choice, SignResult } from "./live";

export type Transcript = {
  text: string;
  demo: boolean;
  options: Choice[];
  previous?: string;
  last?: { en: string; at: number };
  note: string;
};
export type Action =
  | { type: "edit"; text: string }
  | { type: "camera" }
  | { type: "result"; result: SignResult; at: number }
  | { type: "choose"; index: number; at: number }
  | { type: "restore"; sample: string };

export function initial(sample: string): Transcript {
  return { text: sample, demo: true, options: [], note: "" };
}

function add(
  state: Transcript,
  choice: Choice,
  at: number,
  auto: boolean,
): Transcript {
  const prefix = state.text.trimEnd();
  const text = prefix ? prefix + " " + choice.th : choice.th;
  if (text.length > 300)
    return { ...state, note: "ข้อความเต็ม กรุณาย่อข้อความก่อนเพิ่มคำ" };
  return {
    ...state,
    text,
    demo: false,
    previous: auto ? state.text : undefined,
    last: { en: choice.en, at },
    options: auto ? state.options : [],
    note: auto ? "เพิ่มคำแล้ว · เลือกเพื่อแก้คำล่าสุด" : "",
  };
}

export function transcript(state: Transcript, action: Action): Transcript {
  switch (action.type) {
    case "restore":
      return initial(action.sample);
    case "edit":
      return { ...initial(action.text), demo: false };
    case "camera":
      return { ...initial(state.demo ? "" : state.text), demo: false };
    case "choose": {
      const choice = state.options[action.index];
      if (!choice) return state;
      return add(
        { ...state, text: state.previous ?? state.text },
        choice,
        action.at,
        false,
      );
    }
    case "result": {
      const choices = action.result.choices;
      if (!choices?.length) return state;
      const next = { ...state, options: choices, previous: undefined };
      const top = choices[0];
      if (!action.result.accept || top.review)
        return { ...next, note: "ยังไม่เพิ่มคำ · เลือกคำที่ตรงหรือทำท่าใหม่" };
      if (state.last?.en === top.en && action.at - state.last.at < 2500)
        return { ...next, note: "พบคำซ้ำ · แตะเพื่อเพิ่มอีกครั้ง" };
      return add(next, top, action.at, true);
    }
  }
}
