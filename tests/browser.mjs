import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { setTimeout as pause } from "node:timers/promises";

const base = "http://127.0.0.1:3109";
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3109"],
  { stdio: "inherit", windowsHide: true },
);
let browser;
try {
  for (let i = 0; i < 60; i++) {
    if (server.exitCode !== null) throw Error("Cannot start Next.js");
    if (await fetch(base).catch(() => null)) break;
    await pause(250);
  }
  const words = await (await fetch(base + "/api/vocabulary")).json();
  assert.ok(words.words.some((w) => w.en === "hello"));
  for (const [body, status] of [
    ["{", 400],
    ['{"text":"999"}', 422],
    ['{"text":"น้ำ"}', 200],
  ]) {
    const res = await fetch(base + "/api/playback", { method: "POST", body });
    assert.equal(res.status, status);
  }
  browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--use-fake-device-for-media-stream"],
  });
  const errors = [];
  for (const width of [1280, 390]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      permissions: width > 500 ? ["camera"] : [],
    });
    page.setDefaultTimeout(12000);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") console.log(m.text().slice(0, 180));
    });
    await page.goto(base);
    await page.locator("footer").filter({ hasText: "คำ" }).waitFor();
    if (process.env.SNAPSHOTS)
      await page.screenshot({
        path: process.env.SNAPSHOTS + "/signly-" + width + ".png",
        fullPage: true,
      });
    const click = (name) =>
      page.getByRole("button", { name, exact: true }).click();
    const fit = async () =>
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    await fit();
    await click("เปิดกล้อง");
    if (width > 500) {
      await page.getByText("กล้องทำงาน").waitFor();
      await click("ปิดกล้อง");
    } else await page.getByText(/เปิดกล้องไม่ได้/).waitFor();
    await page.locator(".strip button").first().click();
    await click("เพิ่ม A");
    assert.equal(await page.locator("textarea").inputValue(), "A");
    await page.locator("textarea").fill("WATER");
    await page.locator(".output p").filter({ hasText: "น้ำ" }).waitFor();
    await click("ล้างทั้งหมด");
    await click("คลังคำศัพท์");
    await page.getByPlaceholder("ค้นหาคำศัพท์").fill("hello");
    await fit();
    await page.locator(".list button").first().click();
    await click("แสดงท่ามือ");
    await page.locator(".stage b").filter({ hasText: "HELLO" }).waitFor();
    await click("หยุด");
    await click("ถัดไป");
    await fit();
    await page.close();
    console.log("Browser passed at", width);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server.kill();
}
