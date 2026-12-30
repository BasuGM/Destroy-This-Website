import { mkdirSync } from "node:fs";
mkdirSync("qa", { recursive: true });
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage();
p.on("pageerror", (e) => console.log(e.message.slice(0, 200)));
await p.goto("http://127.0.0.1:3000");
for (const width of [1440, 390, 320, 768, 1280]) {
  await p.setViewportSize({ width, height: width === 1440 ? 900 : 844 });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(750);
  console.log(
    width,
    await p.evaluate(() => [
      document.querySelectorAll("nav").length,
      document.body.scrollWidth,
    ]),
  );
  await p.screenshot({ path: "qa/design" + width + ".png" });
}
await b.close();
