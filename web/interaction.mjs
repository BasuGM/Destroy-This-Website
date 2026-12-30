import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const c = await p.context().newCDPSession(p);
  await p.addInitScript(() => {
    const raf = window.requestAnimationFrame;
    window.framesSeen = 0;
    window.requestAnimationFrame = (fn) => {
      window.framesSeen++;
      return raf.call(window, fn);
    };
  });
  await p.goto("http://127.0.0.1:8766");
  await p.waitForSelector("main[data-tool=Grab]");
  const wait = (n) => p.waitForTimeout(n);
  const touch = (type, x, y) =>
    c.send("Input.dispatchTouchEvent", {
      type: "touch" + type,
      touchPoints: x ? [{ x, y }] : [],
    });
  await touch("Start", 50, 135);
  await touch("Move", 90, 160);
  await wait(150);
  await touch("Cancel");
  assert.equal(await p.locator("[data-drag]").count(), 0);
  console.log("cancel damage", await p.locator(".status b").innerText());
  await p.locator(".restore").tap();
  await wait(900);
  await touch("Start", 10, 560);
  for (let y = 540; y >= 180; y -= 40) await touch("Move", 10, y);
  await touch("End");
  await wait(650);
  console.log("native scroll", await p.evaluate(() => scrollY));
  assert.ok(await p.evaluate(() => scrollY > 0));
  await p.evaluate(() => scrollTo(0, 0));
  await p.locator("[data-piece=Bring] [data-visual]").focus();
  await p.keyboard.press("Enter");
  await wait(300);
  assert.notEqual(await p.locator(".status b").innerText(), "0% damage");
  await p.keyboard.press("r");
  await wait(900);
  await p.locator(".tools button").nth(4).tap();
  await p.touchscreen.tap(80, 140);
  await wait(130);
  const next = await b.newPage();
  await next.bringToFront();
  console.log("hidden on tab switch", await p.evaluate(() => document.hidden));
  await wait(500);
  await p.bringToFront();
  await p.keyboard.press("Escape");
  await p.keyboard.press("r");
  await wait(1000);
  const count = () => p.evaluate(() => window.framesSeen);
  const n = await count();
  await wait(480);
  console.log("idle frames", (await count()) - n);
  await p.keyboard.press("3");
  await wait(7500);
  const m = await count();
  await wait(500);
  console.log("settled frames", (await count()) - m);
} finally {
  await b.close();
}
