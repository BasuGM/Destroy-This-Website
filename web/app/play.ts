import { Bodies, Body, Composite, Engine, Events, Sleeping } from "matter-js";
import { animate } from "motion";
import { measure, paint } from "../helpers/slots";
import { cap, field } from "../helpers/fields";
import { progress, shortcut, tools } from "../helpers/game";

type Tool = (typeof tools)[number];
type Point = { x: number; y: number };
type Piece = ReturnType<typeof measure>[number] & { body: Body; dead: boolean };
export function play(
  update: (s: ReturnType<ReturnType<typeof progress>["read"]>) => void,
  select: (t: Tool) => void,
  hint: () => void,
  wreck: (on: boolean) => void,
) {
  const root = document.querySelector("main")!,
    canvas = document.querySelector("canvas")!,
    ctx = canvas.getContext("2d")!;
  const engine = Engine.create({ enableSleeping: true }),
    world = engine.world;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const abort = new AbortController(),
    opts = { signal: abort.signal };
  let pieces: Piece[] = [],
    score = progress([]),
    tool: Tool = "Grab",
    muted = true,
    ac: AudioContext | undefined;
  let frame = 0,
    last = 0,
    acc = 0,
    returning = false,
    animation: ReturnType<typeof animate> | undefined;
  let drag:
    | {
        p: Piece;
        start: Point;
        target: Point;
        v: Point;
        time: number;
        active: boolean;
      }
    | undefined;
  let magnet: Point | undefined,
    hole: (Point & { life: number }) | undefined,
    pointer = -1,
    block = false;
  let particles: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    color: string;
    ring: boolean;
  }[] = [];
  function tone(
    freq: number,
    end: number,
    duration = 0.16,
    type: OscillatorType = "sine",
  ) {
    if (muted) return;
    ac ??= new AudioContext();
    const a = ac,
      o = a.createOscillator(),
      g = a.createGain(),
      now = a.currentTime;
    o.type = type;
    o.frequency.setValueAtTime(freq, now);
    o.frequency.exponentialRampToValueAtTime(end, now + duration);
    g.gain.setValueAtTime(0.075, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    o.connect(g).connect(a.destination);
    o.start();
    o.stop(now + duration);
  }
  function burst({ x, y }: Point, color: string, n = 8) {
    for (
      let i = 0;
      i < (reduced.matches ? 2 : n) && particles.length < 110;
      i++
    ) {
      const a = i * 2.4,
        s = 2 + Math.random() * 6;
      particles.push({
        x,
        y,
        vx: s * Math.cos(a),
        vy: s * Math.sin(a),
        life: 28,
        color: i % 3 ? color : "#141421",
        ring: i === 0,
      });
    }
  }
  function draw() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.save();
    ctx.translate(-scrollX, -scrollY);
    for (const p of particles) {
      ctx.globalAlpha = p.life / 28;
      ctx.fillStyle = ctx.strokeStyle = p.color;
      ctx.lineWidth = 3;
      if (p.ring) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4 + (28 - p.life) * 4, 0, 7);
        ctx.stroke();
      } else ctx.fillRect(p.x, p.y, 6, 5);
    }
    ctx.globalAlpha = 1;
    if (hole || magnet) {
      const center = (hole || magnet)!;
      ctx.translate(center.x, center.y);
      if (hole) {
        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(0, 0, 25, 0, 7);
        ctx.fill();
      }
      ctx.rotate(reduced.matches ? 0 : performance.now() / 135);
      for (let i = 0; i < 5; i++) {
        ctx.rotate(1.257);
        ctx.strokeStyle = hole ? "#9e76ef" : "#ff5247";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 32 + i * 6, 0, 0.85);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  function free(p: Piece) {
    if (p.dead) return;
    if (p.body.isStatic) {
      Body.setStatic(p.body, false);
      p.visual.style.zIndex = "3";
    }
    Sleeping.set(p.body, false);
  }
  function request() {
    if (!frame && !returning && !document.hidden)
      frame = requestAnimationFrame(loop);
  }
  function publish() {
    const next = score.read();
    if (next.percent !== percent) {
      percent = next.percent;
      update(next);
      document.title = next.title;
    }
  }
  let percent = -1;
  function step() {
    for (const p of pieces) {
      if (p.dead) continue;
      const b = p.body;
      if (drag?.active && drag.p === p) {
        const dx = drag.target.x - drag.start.x + p.x - b.position.x,
          dy = drag.target.y - drag.start.y + p.y - b.position.y;
        Body.setVelocity(b, cap({ x: dx * 0.6, y: dy * 0.6 }, 65));
      } else
        for (const center of [hole, magnet]) {
          if (!center) continue;
          const f = field(
            center === hole ? "Black Hole" : "Magnet",
            center,
            b.position,
          );
          if (f.consume) {
            if (drag?.p === p) cancel();
            p.dead = true;
            score.record(p.id, 0, true);
            Composite.remove(world, b);
            p.visual.inert = true;
            p.visual.style.opacity = "0";
            burst(center, "#9f7cf9", 5);
            continue;
          }
          if (!f.x && !f.y) continue;
          free(p);
          const d = Math.hypot(
            center.x - b.position.x,
            center.y - b.position.y,
          );
          const damp = center === hole && d < 135 ? 0.78 : 0.98;
          Body.setVelocity(
            b,
            cap({ x: b.velocity.x * damp + f.x, y: b.velocity.y * damp + f.y }),
          );
          if (center === hole && d < 95)
            p.visual.style.scale = String(Math.max(0.12, d / 95));
        }
    }
    Engine.update(engine, 1000 / 60);
    if (hole && !--hole.life) {
      hole = undefined;
      pieces.forEach((p) => {
        if (!p.dead) p.visual.style.scale = "";
      });
    }
    particles = particles.filter((p) => {
      if (!p.ring) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.16;
      }
      return --p.life > 0;
    });
  }
  function loop(now: number) {
    frame = 0;
    acc += last ? Math.min(65, now - last) : 17;
    last = now;
    while (acc >= 1000 / 60) {
      step();
      acc -= 1000 / 60;
    }
    let moving = false;
    for (const p of pieces) {
      const b = p.body;
      if (p.dead || b.isStatic) continue;
      paint(p, b.position, b.angle);
      score.record(p.id, Math.hypot(b.position.x - p.x, b.position.y - p.y));
      if (!b.isSleeping) moving = true;
    }
    publish();
    draw();
    if (moving || particles.length || hole || magnet || drag?.active) request();
    else last = 0;
  }
  Events.on(engine, "collisionStart", ({ pairs }) => {
    for (const pair of pairs) {
      const { bodyA: a, bodyB: b } = pair;
      if (
        Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y) < 4
      )
        continue;
      const pinned = pieces.find(
        (p) => !p.dead && p.body.isStatic && (p.body === a || p.body === b),
      );
      if (pinned) {
        free(pinned);
        burst(pair.collision.supports[0] || pinned, "#b595fc", 4);
      }
    }
  });
  function cancel() {
    drag = undefined;
    magnet = undefined;
    if (pointer >= 0 && root.hasPointerCapture(pointer))
      root.releasePointerCapture(pointer);
    pointer = -1;
    delete root.dataset.drag;
  }
  function choose(t: Tool) {
    if (returning) return;
    cancel();
    if (t === "Gravity") {
      engine.gravity.y = 1;
      wreck(true);
      for (const p of pieces)
        if (!p.dead) {
          free(p);
          Body.setAngularVelocity(p.body, (Math.random() - 0.5) * 0.07);
          if (p.y > scrollY && p.y < scrollY + innerHeight)
            burst(p, "#ad84ef", 3);
        }
      tone(280, 35, 0.6, "triangle");
      request();
      t = "Grab";
    } else tone(430, 580, 0.08);
    tool = t;
    select(tool);
    root.dataset.tool = t;
  }
  function reset(instant = false) {
    if (returning && !instant) return;
    animation?.stop();
    cancel();
    cancelAnimationFrame(frame);
    frame = last = acc = 0;
    returning = true;
    engine.gravity.y = 0;
    wreck(false);
    particles = [];
    hole = undefined;
    draw();
    const finish = () => {
      Composite.clear(world, false);
      Engine.clear(engine);
      const ratio = Math.min(devicePixelRatio, 2);
      canvas.width = innerWidth * ratio;
      canvas.height = innerHeight * ratio;
      ctx.scale(ratio, ratio);
      const w = root.clientWidth,
        h = root.offsetHeight - 155;
      const wall = (x: number, y: number, width: number, height: number) =>
        Bodies.rectangle(x, y, width, height, { isStatic: true });
      Composite.add(world, [
        wall(-100, h / 2, 200, h + 500),
        wall(w + 100, h / 2, 200, h + 500),
        wall(w / 2, -100, w, 200),
        wall(w / 2, h + 100, w, 200),
      ]);
      pieces = measure(root).map((p) => {
        const el = p.visual;
        if (
          !el.querySelector("a,button") &&
          !el.querySelector("svg[aria-hidden]")
        )
          el.tabIndex = 0;
        el.style.cssText = "";
        el.inert = false;
        const body = Bodies.rectangle(
          p.x,
          p.y,
          p.width * 0.91,
          p.height * 0.88,
          {
            restitution: 0.48,
            frictionAir: 0.024,
            density: 0.0003,
            sleepThreshold: 38,
          },
        );
        Body.setStatic(body, true);
        Composite.add(world, body);
        return { ...p, body, dead: false };
      });
      score = progress(pieces.map((p) => p.id));
      percent = -1;
      publish();
      returning = false;
      tool = "Grab";
      select(tool);
      root.dataset.tool = tool;
    };
    if (instant || reduced.matches) {
      finish();
      return;
    }
    tone(340, 940, 0.45);
    const poses = pieces
      .filter((p) => !p.body.isStatic)
      .map((p) => ({
        p,
        from: { ...p.body.position },
        angle: p.body.angle,
        scale: Number(p.visual.style.scale || 1),
      }));
    if (!poses.length) {
      finish();
      return;
    }
    animation = animate(0, 1, {
      duration: 0.68,
      ease: "linear",
      onUpdate: (t) => {
        poses.forEach(({ p, from, angle, scale }, i) => {
          const u = Math.min(
            1,
            Math.max(0, (t * 0.68 - (i / poses.length) * 0.13) / 0.55),
          );
          const k =
            Math.exp(-7 * u) * (Math.cos(6 * u) + (7 / 6) * Math.sin(6 * u));
          paint(
            p,
            { x: p.x + (from.x - p.x) * k, y: p.y + (from.y - p.y) * k },
            angle * k,
          );
          p.visual.style.scale = String(1 + (scale - 1) * k);
          if (p.dead) p.visual.style.opacity = String(Math.min(1, u * 4));
        });
      },
      onComplete: finish,
    });
  }
  function act(pt: Point, p?: Piece) {
    if (tool === "Bomb") {
      for (const item of pieces) {
        if (item.dead) continue;
        const b = item.body,
          f = field("Bomb", pt, b.position, 310);
        if (!f.x && !f.y) continue;
        free(item);
        Body.setVelocity(
          b,
          cap({ x: b.velocity.x + f.x, y: b.velocity.y + f.y }),
        );
        Body.setAngularVelocity(b, f.x * 0.012);
      }
      burst(pt, "#ff733d", 26);
      tone(165, 24, 0.42, "triangle");
    } else if (tool === "Magnet") {
      magnet = pt;
      burst(pt, "#fa5349");
      tone(220, 670, 0.38);
    } else if (tool === "Black Hole") {
      pieces.forEach((p) => (p.visual.style.scale = ""));
      hole = { ...pt, life: 84 };
      burst(pt, "#ad8afb");
      tone(650, 45, 1.4, "sine");
    } else if (p) {
      free(p);
      Body.setVelocity(p.body, { x: 9, y: -10 });
      hint();
      tone(300, 600);
    }
    request();
  }
  root.addEventListener(
    "pointerdown",
    (e) => {
      if (e.button || !e.isPrimary || returning) return;
      block = false;
      pointer = e.pointerId;
      const start = { x: e.pageX, y: e.pageY },
        p = pieces.find((p) => !p.dead && p.visual.contains(e.target as Node));
      if (tool === "Grab") {
        if (p)
          drag = {
            p,
            start,
            target: start,
            v: { x: 0, y: 0 },
            time: e.timeStamp,
            active: false,
          };
        return;
      }
      block = true;
      act(start);
      if (tool === "Magnet") root.setPointerCapture(pointer);
    },
    opts,
  );
  window.addEventListener(
    "pointermove",
    (e) => {
      if (pointer !== e.pointerId) return;
      const pt = { x: e.pageX, y: e.pageY };
      if (magnet) magnet = pt;
      if (!drag) return;
      if (!drag.active) {
        if (Math.hypot(pt.x - drag.start.x, pt.y - drag.start.y) < 6) return;
        drag.start = {
          x: drag.start.x + drag.p.x - drag.p.body.position.x,
          y: drag.start.y + drag.p.y - drag.p.body.position.y,
        };
        drag.active = block = true;
        root.dataset.drag = "";
        root.setPointerCapture(pointer);
        free(drag.p);
        tone(400, 280);
      }
      const dt = Math.max(8, e.timeStamp - drag.time);
      drag.v = cap({
        x: ((pt.x - drag.target.x) * 16) / dt,
        y: ((pt.y - drag.target.y) * 16) / dt,
      });
      drag.target = pt;
      drag.time = e.timeStamp;
      request();
    },
    opts,
  );
  window.addEventListener(
    "pointerup",
    (e) => {
      if (pointer !== e.pointerId) return;
      if (drag?.active) {
        const v = e.timeStamp - drag.time > 90 ? { x: 0, y: 0 } : drag.v;
        Body.setVelocity(drag.p.body, v);
        Body.setAngularVelocity(drag.p.body, v.x * 0.008);
        hint();
        burst(drag.target, "#93c74c", 5);
        tone(260, 580);
      }
      cancel();
    },
    opts,
  );
  root.addEventListener(
    "click",
    (e) => {
      if (returning || (block && e.detail)) {
        e.preventDefault();
        e.stopPropagation();
      }
      block = false;
    },
    { ...opts, capture: true },
  );
  root.addEventListener("dragstart", (e) => e.preventDefault(), opts);
  window.addEventListener("pointercancel", cancel, opts);
  window.addEventListener("blur", cancel, opts);
  window.addEventListener(
    "keydown",
    (e) => {
      if (
        e.repeat ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        returning ||
        (e.target as Element).closest("input,textarea,select,[contenteditable]")
      )
        return;
      const cmd = shortcut(e.key);
      if (cmd === "Restore") reset();
      else if (cmd) choose(cmd);
      else if (e.key === "Escape") {
        hole = undefined;
        pieces.forEach((p) => (p.visual.style.scale = ""));
        choose("Grab");
        draw();
      } else if (["Enter", " "].includes(e.key)) {
        const p = pieces.find((p) => p.visual.contains(e.target as Node));
        if (
          p &&
          !(tool === "Grab" && (e.target as Element).closest("a,button"))
        ) {
          e.preventDefault();
          act(p.body.position, p);
        }
      }
    },
    opts,
  );
  window.addEventListener(
    "keyup",
    (e) => {
      if (["Enter", " "].includes(e.key)) magnet = undefined;
    },
    opts,
  );
  document.addEventListener(
    "visibilitychange",
    () => {
      last = 0;
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
        cancel();
      } else request();
    },
    opts,
  );
  let width = innerWidth,
    height = innerHeight;
  window.addEventListener(
    "resize",
    () => {
      if (
        width === innerWidth &&
        (height === innerHeight || matchMedia("(pointer:coarse)").matches)
      )
        return;
      width = innerWidth;
      height = innerHeight;
      reset(true);
    },
    opts,
  );
  reset(true);
  return {
    choose,
    restore: () => reset(),
    mute: (value: boolean) => {
      muted = value;
      if (value) ac?.suspend();
      else {
        ac?.resume();
        tone(540, 800);
      }
    },
    dispose: () => {
      abort.abort();
      animation?.stop();
      cancelAnimationFrame(frame);
      Events.off(engine, "collisionStart");
      Composite.clear(world, false);
      Engine.clear(engine);
      ac?.close();
    },
  };
}
