import { chromium } from "playwright";
import assert from "node:assert/strict";
const path = process.env.NEXT_PUBLIC_BASE_PATH || "";
const url = (process.env.SITE_ORIGIN || "http://127.0.0.1:8767") + path + "/";
const browser = await chromium.launch(
  process.env.CI ? {} : { channel: "chrome" },
);
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await page.goto(url);
    await page.waitForSelector("main[data-tool=Grab]", { timeout: 10000 });
    const count = await page.locator("[data-piece]:visible").count();
    if (width === 1440) assert.equal(count, 53);
    else assert.ok(count > 0 && count < 53);
    const word = page.locator("[data-piece=Bring] [data-visual]");
    const home = await word.boundingBox();
    await page.keyboard.press("3");
    await page.waitForFunction(
      () => !document.querySelector(".status b").innerText.startsWith("0%"),
    );
    await page.locator(".restore").click();
    await page.waitForFunction(() =>
      document.querySelector(".status b").innerText.startsWith("0%"),
    );
    assert.deepEqual(await word.boundingBox(), home);
    assert.deepEqual(errors, []);
    console.log(url, width, count, "pieces, gravity and Restore passed");
    await page.close();
  }
} finally {
  await browser.close();
}
