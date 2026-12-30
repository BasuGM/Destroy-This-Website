import { mkdirSync } from "node:fs";
mkdirSync("qa", { recursive: true });
import { chromium } from "playwright";
import assert from "node:assert/strict";
import os from "node:os";
console.log(os.cpus()[0].model);
const b = await chromium.launch({ channel: "chrome" });
const errors = new Set();
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [768, 1024],
    [1280, 800],
    [320, 740],
  ]) {
    const p = await b.newPage({
      viewport: { width, height },
      hasTouch: width < 800,
    });
    p.on("pageerror", (e) => {
      errors.add(e.message);
      console.log(e.message.slice(0, 200));
    });
    p.on("console", (m) => {
      if (m.type() === "error") errors.add(m.text().slice(0, 150));
    });
    p.on("request", (r) => {
      if (
        !r.url().startsWith("http://127.0.0.1") &&
        !r.url().startsWith("data:")
      )
        errors.add(r.url());
    });
    await p.goto("http://127.0.0.1:8766");
    await p.waitForSelector("main[data-tool=Grab]", { timeout: 5000 });
    const wait = (n) => p.waitForTimeout(n),
      key = (k) => p.keyboard.press(k),
      shot = (t) => p.screenshot({ path: "qa/" + width + "-" + t + ".png" }),
      score = () => p.locator(".status b").innerText();
    const boxes = () =>
      p.evaluate(() =>
        [...document.querySelectorAll("[data-visual]")]
          .filter((el) => el.offsetWidth)
          .flatMap((el) => {
            const r = el.getBoundingClientRect();
            return [r.x, r.y, r.width, r.height];
          }),
      );
    await wait(400);
    const home = await boxes();
    console.log(
      width,
      home.length / 4,
      await p.evaluate(() => [
        document.body.scrollWidth,
        getComputedStyle(document.querySelector("h1")).fontWeight,
        [...document.fonts]
          .filter((f) => f.status === "loaded")
          .map((f) => f.family),
      ]),
    );
    await shot("intact");
    const reset = async () => {
      await key("r");
      await wait(820);
      const now = await boxes();
      assert.equal(now.length, home.length);
      assert.ok(Math.max(...now.map((n, i) => Math.abs(n - home[i]))) <= 1);
      assert.equal(await score(), "0% damage");
      assert.equal(await p.title(), "Forma");
      assert.equal(await p.locator("[inert]").count(), 0);
    };
    const word = await p.locator("[data-piece=clarity]").boundingBox();
    let x = word.x + 45,
      y = word.y + 24;
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(x + 70, y + 163, { steps: 10 });
    await p.mouse.up();
    await wait(300);
    console.log("throw", await score());
    await key("2");
    await p.mouse.click(x, y);
    await wait(170);
    await shot("damaged");
    await p.mouse.move(1, 1);
    await reset();
    await shot("restored");
    console.log("positions restored within 1px");
    await p.screenshot({ path: "qa/" + width + "-full.png", fullPage: true });
    if (width === 1440 || width === 390) {
      await p.locator(".sound").click();
      await p.locator(".sound").click();
      await p.mouse.move(1, 1);
      await key("5");
      await p.mouse.click(word.x + word.width / 2, word.y + word.height / 2);
      await wait(310);
      console.log("consumed", await p.locator("[inert]").count());
      await reset();
      await key("3");
      console.log(
        "frame sample",
        await p.evaluate(
          () =>
            new Promise((resolve) => {
              let start = performance.now(),
                last = start,
                t = [];
              function run(n) {
                t.push(n - last);
                last = n;
                if (n - start < 1900) requestAnimationFrame(run);
                else
                  resolve([
                    (t.length * 1000) / (n - start),
                    t.filter((f) => f > 24).length,
                  ]);
              }
              requestAnimationFrame(run);
            }),
        ),
        await score(),
      );
      await p.locator("button.hint").click();
      await wait(1100);
      assert.ok(
        await p.evaluate(
          () => scrollY > document.body.scrollHeight - innerHeight - 5,
        ),
      );
      await shot("wreckage");
      await p.evaluate(() => scrollTo(0, 0));
      await reset();
      for (let i = 0; i < 7; i++) {
        await key(i % 2 ? "5" : "3");
        if (i % 2) await p.mouse.click(x, y);
        await wait(140);
        await reset();
      }
      console.log("10 restores passed");
      await p.locator("[data-piece=start] a").click();
      await wait(120);
      console.log("link", p.url());
      for (const k of ["4", "2", "5", "3", "1"]) {
        await key(k);
        await p.mouse.move(width / 2, 160);
        await p.mouse.down();
        await wait(230);
        await p.mouse.up();
        await wait(130);
        console.log("scroll tool", k, await score());
        await key("r");
        await wait(760);
      }
      await p.evaluate(() => scrollTo(0, 0));
      await p.emulateMedia({ reducedMotion: "reduce" });
      await key("3");
      await wait(150);
      await key("r");
      assert.equal(await score(), "0% damage");
      await p.mouse.move(x, y);
      await p.mouse.down();
      await p.mouse.move(x + 50, y + 30);
      await p.setViewportSize({ width: width - 20, height });
      await p.mouse.up();
      await wait(200);
      assert.equal(await score(), "0% damage");
    }
    await p.close();
  }
} finally {
  console.log("errors", errors);
  await b.close();
}
assert.equal(errors.size, 0);
