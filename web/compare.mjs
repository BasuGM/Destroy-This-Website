import { PNG } from "pngjs";
import { readFileSync } from "node:fs";
for (const w of [1440, 1280, 768, 390, 320]) {
  const [a, b] = ["intact", "restored"].map((t) =>
    PNG.sync.read(readFileSync("qa/" + w + "-" + t + ".png")),
  );
  let diff = 0,
    x0 = w,
    x1 = 0,
    y0 = a.height,
    y1 = 0;
  for (let i = 0; i < a.data.length; i += 4)
    if (!a.data.subarray(i, i + 4).equals(b.data.subarray(i, i + 4))) {
      const x = (i / 4) % w,
        y = Math.floor(i / 4 / w);
      diff++;
      x0 = Math.min(x, x0);
      x1 = Math.max(x, x1);
      y0 = Math.min(y, y0);
      y1 = Math.max(y, y1);
    }
  console.log(w, diff, { x0, x1, y0, y1 });
}
