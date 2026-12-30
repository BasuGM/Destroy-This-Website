import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  headless: false,
  ignoreDefaultArgs: [
    "--disable-backgrounding-occluded-windows",
    "--disable-background-timer-throttling",
    "--disable-renderer-backgrounding",
  ],
});
try {
  const context = await b.newContext();
  const p = await context.newPage();
  await p.goto("http://127.0.0.1:8766");
  await p.waitForSelector("main[data-tool=Grab]");
  await p.evaluate(() => {
    window.visibility = [];
    document.addEventListener("visibilitychange", () =>
      window.visibility.push(document.visibilityState),
    );
  });
  const other = await p.context().newPage();
  await p.bringToFront();
  await p.keyboard.press("5");
  await p.mouse.click(232, 190);
  await p.waitForTimeout(120);
  await other.bringToFront();
  await p.waitForTimeout(1800);
  await p.bringToFront();
  await p.waitForTimeout(80);
  console.log("visibility", await p.evaluate(() => window.visibility));
  await p.keyboard.press("r");
  await p.waitForTimeout(900);
  await p.evaluate(() => scrollTo(0, document.body.scrollHeight));
  const y = await p.evaluate(() => scrollY);
  await p.keyboard.press("2");
  await p.mouse.click(440, 420);
  await p.waitForTimeout(230);
  const score = await p.locator(".status b").innerText();
  console.log("footer damage", score);
  await p.keyboard.press("r");
  await p.waitForTimeout(860);
  assert.equal(await p.evaluate(() => scrollY), y);
  const link = p.locator("[data-piece=linkTop] a");
  await link.focus();
  await p.keyboard.press("Enter");
  await p.waitForTimeout(200);
  assert.equal(await p.evaluate(() => scrollY), 0);
  console.log("scroll preserved and footer link passed");
} finally {
  await b.close();
}
