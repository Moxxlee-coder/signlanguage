import {
  mkdir,
  copyFile,
  readFile,
  writeFile,
  readdir,
} from "node:fs/promises";
import { createHash } from "node:crypto";

const folder = "public/runtime";
const wasm = "node_modules/@mediapipe/tasks-vision/wasm";
await mkdir(folder, { recursive: true });
for (const file of await readdir(wasm)) {
  if (/\.(wasm|js)$/.test(file))
    await copyFile(wasm + "/" + file, folder + "/" + file);
}

const path = folder + "/hand.task";
const expected =
  "fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1";
const valid = (data) =>
  data && createHash("sha256").update(data).digest("hex") === expected;
if (!valid(await readFile(path).catch(() => null))) {
  const url =
    "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
  const res = await fetch(url, { signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw Error("Hand model download failed: " + res.status);
  const bytes = Buffer.from(await res.arrayBuffer());
  if (!valid(bytes)) throw Error("Unexpected hand model checksum");
  await writeFile(path, bytes);
}
