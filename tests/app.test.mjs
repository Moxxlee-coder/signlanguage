import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { spell, translate } from "../lib/words.ts";
import { normalize, suggest } from "../lib/recognize.ts";

const words = JSON.parse(await readFile("data/words.json"));
const hands = JSON.parse(await readFile("data/hands.json"));

test("Thai and English spelling, case and unknown words", () => {
  assert.equal(translate("HELLO WATER", words), "สวัสดี น้ำ");
  assert.equal(translate("Signly", words), "Signly");
  assert.equal(translate("THANK YOU WATER", words), "ขอบคุณ น้ำ");
  assert.equal(spell("เธอ", words).english, "SHE");
  assert.equal(spell("ขอบคุณ", words).english, "THANK YOU");
  assert.equal(
    spell("สวัสดี น้ำ", words)
      .items.map((s) => s.label)
      .join(""),
    "HELLOWATER",
  );
  assert.equal(spell("xyz", words).english, "XYZ");
  for (const invalid of ["", "ไม่มีในคลัง", "cat!", "a".repeat(81)])
    assert.equal(spell(invalid, words), null);
});

test("recognition uses distance, scale and mirror normalization, excludes motion letters", () => {
  const points = Array.from({ length: 21 }, (_, i) => ({
    x: hands.L[0][i * 2] / 2000,
    y: hands.L[0][i * 2 + 1] / 2000,
  }));
  for (const factor of [1, -1]) {
    const v = normalize(
      points.map(({ x, y }) => ({ x: (factor * x) / 1.5 + 0.5, y: y + 0.6 })),
      1.5,
    );
    assert.equal(suggest(v, hands)[0], "L");
  }
  assert.deepEqual(suggest([], hands), []);
  for (const l of ["J", "Z"])
    assert.ok(!suggest(hands[l][0], hands).includes(l));
});

test("SQL seed is repeatable, unpublished rows hidden and public writes blocked", async () => {
  const db = new PGlite();
  try {
    await db.exec("create role anon; create role authenticated;");
    for (const name of ["setup", "seed", "setup", "seed"])
      await db.exec(await readFile("supabase/" + name + ".sql", "utf8"));
    const { rows } = await db.query(
      "select en,th from public.signly_vocabulary",
    );
    const byName = (a, b) => a.en.localeCompare(b.en);
    assert.deepEqual(rows.sort(byName), [...words].sort(byName));
    await db.exec(
      "update public.signly_vocabulary set published=false where en='water'",
    );
    for (const role of ["anon", "authenticated"]) {
      await db.exec("set role " + role);
      assert.equal(
        (await db.query("select * from public.signly_vocabulary")).rows.length,
        words.length - 1,
      );
      await assert.rejects(
        db.exec("update public.signly_vocabulary set th='x'"),
        /permission denied/,
      );
      await assert.rejects(
        db.exec(
          "insert into public.signly_vocabulary (en,th) values ('x','y')",
        ),
        /permission denied/,
      );
      await db.exec("reset role");
    }
  } finally {
    await db.close();
  }
});
