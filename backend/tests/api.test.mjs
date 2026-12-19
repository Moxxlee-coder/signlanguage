import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { once } from "node:events";
import next from "next";

const words = JSON.parse(
  await readFile(new URL("../data/vocabulary.json", import.meta.url)),
);
const app = next({ dev: false, dir: "frontend" });
const server = createServer(app.getRequestHandler());
let base;

before(async () => {
  await app.prepare();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  base = "http://127.0.0.1:" + server.address().port;
});
after(async () => {
  server.close();
  await app.close();
});

function post(body, type = "application/json") {
  return fetch(base + "/api/translate", {
    method: "POST",
    headers: { "Content-Type": type },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

test("health describes the running dictionary and AI state", async () => {
  const info = await (await fetch(base + "/api/health")).json();
  assert.equal(info.vocabularySize, words.length);
  assert.equal(info.status, "ok");
  assert.equal(info.aiConnected, false);
});

test("vocabulary has 250 unique ASL labels, not the demo", async () => {
  const response = await (await fetch(base + "/api/vocabulary")).json();
  assert.equal(response.count, 250);
  assert.equal(response.language, "ASL");
  assert.deepEqual(response.words, words);
  assert.equal(new Set(words.map((w) => w.label.toLowerCase())).size, 250);
  assert.ok(
    words.every(
      (w) => w.th.trim() && w.en.trim() && w.label.toLowerCase() !== "ily",
    ),
  );
});

test("all 250 labels resolve correctly through HTTP", async () => {
  for (const { label, th, en } of words) {
    const response = await post({ label });
    assert.equal(response.status, 200, label);
    assert.deepEqual(await response.json(), {
      label,
      en,
      text: th,
      source: "dictionary",
    });
  }
});

test("whitespace, capitalization and demo label", async () => {
  assert.equal((await (await post({ label: " HELLO " })).json()).text, "สวัสดี");
  const demo = await (await post({ label: "ily" })).json();
  assert.equal(demo.text, "ฉันรักคุณ");
  assert.equal(demo.source, "example");
});

test("unknown labels, unexpected fields and invalid requests", async () => {
  for (const invalid of [
    "{",
    null,
    [],
    {},
    { label: " " },
    { label: 99 },
    { label: "hello", image: "test" },
    { label: "a".repeat(65) },
  ]) {
    assert.equal((await post(invalid)).status, 400);
  }
  assert.equal((await post({ label: "missing" })).status, 422);
  assert.equal((await post({ label: "__proto__" })).status, 422);
  assert.equal((await post({ label: "hello" }, "text/plain")).status, 415);
  assert.equal((await post("x".repeat(1025))).status, 413);
  assert.equal((await fetch(base + "/api/translate")).status, 405);
});
