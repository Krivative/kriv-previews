// Generation 5, second set (Kriv, 29 Nov 2026: "there should be no recycled effect for the three samples to choose from").
// Ten more calm, realistic layers so three samples can show 18 different backgrounds. Same contract as SportsArsenal.tsx.
//   rack    shirts on hangers along a rail; they sway, and the pointer brushes them as it passes
//   spin    shirts on a slow carousel in depth, each turning as it goes round; the pointer steers the turn
//   court   a court drawn in perspective with one ball in a slow rally over the net; the view leans with the pointer
//   stream  a river of balls flowing across in lanes at three depths; the pointer parts it
//   rain    balls fall one at a time, bounce and roll away; the pointer deflects them
//   bokeh   out-of-focus balls drifting in depth (soft discs) with a few in focus; the pointer shifts the depth
//   lines   faint court lines with balls rolling along them; the lines bend round the pointer
//   shine   scattered resting balls catching the light in turn; the pointer makes the ones near it glint
//   pile    a stacked heap of balls in the corner; the pointer pushes into it, a tap pops balls up; they settle back
//   wave    two rows of balls riding a slow travelling wave; the pointer lifts the wave where it is

import { drawShirtCached as drawShirt, floorShadow, putBall, type SportColors } from "./sports-draw";
import { sportRng } from "./sports-fx";

export type P = { x: number; y: number; vx: number; vy: number; on: boolean; at: number; tap: boolean; tapX: number; tapY: number };
export type Env = { W: number; H: number; u: number; k: SportColors; line: string; dpr: number; p: P; tennis: boolean; label: string; word: string; print: HTMLImageElement | null; sub: boolean; shirts: HTMLImageElement[] };

/** One merch shirt: a real product photo when the page supplies them (EKOURT's photoreal sublimated mockups, 29 Nov 2026),
 *  otherwise the drawn shirt. Photos are cut-outs, drawn as images, so they cost nothing per frame. */
export function drawMerchShirt(c: CanvasRenderingContext2D, e: Env, i: number, S: number, jersey: boolean, tint: number) {
  const img = e.shirts.length ? e.shirts[i % e.shirts.length] : null;
  if (img && img.complete && img.naturalWidth) { const d = S * 1.25; c.drawImage(img, -d / 2, -d / 2, d, d); return; }
  drawShirt(c, S, jersey, e.k, tint, e.label, e.word, e.print, e.sub);
}
export type Fx = { step: (t: number, dt: number, e: Env) => void; draw: (c: CanvasRenderingContext2D, e: Env, t: number) => void; grab?: (x: number, y: number) => boolean; release?: (e: Env) => void };
const TAU = Math.PI * 2;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const fresh = (p: P) => p.on && performance.now() - p.at < 2500;

// The rail sits to the right of the copy on wide screens and below it on phones, so shirts never cover the words.
const span = (e: Env) => (e.W < 700 ? [16, e.W - 16] : [e.W * 0.5, e.W - 24]) as [number, number];
const railY = (e: Env) => (e.W < 700 ? e.H - 100 : e.H * 0.14);

export function rack(seed: number): Fx {
  const r = sportRng(seed);
  let hang: { x: number; a: number; va: number; s: number; jersey: boolean; tint: number }[] = [];
  return {
    step(t, dt, e) {
      const [x0, x1] = span(e);
      if (!hang.length) { const n = clamp(Math.floor((x1 - x0) / 140), 3, 7); hang = Array.from({ length: n }, (_, i) => ({ x: x0 + ((i + 0.5) / n) * (x1 - x0), a: (r() - 0.5) * 0.1, va: 0, s: (82 + r() * 12) * e.u, jersey: i % 2 === 0, tint: Math.floor(r() * 3) })); }
      const rail = railY(e);
      for (const h of hang) {
        const near = fresh(e.p) && Math.abs(e.p.x - h.x) < h.s * 0.5 && e.p.y > rail && e.p.y < rail + h.s * 1.3;
        if (near) h.va += clamp(e.p.vx, -900, 900) * 0.0035 * dt * 60 * 0.1;
        h.va += (-h.a * 7 - h.va * 1.1) * dt + Math.sin(t * 0.6 + h.x) * 0.02 * dt;
        h.a += h.va * dt; h.a = clamp(h.a, -0.7, 0.7);
      }
    },
    draw(c, e) {
      const rail = railY(e), [x0, x1] = span(e);
      const g = c.createLinearGradient(0, rail - 4, 0, rail + 4); g.addColorStop(0, "#d9dee2"); g.addColorStop(0.5, "#8b949b"); g.addColorStop(1, "#3b4248");
      c.fillStyle = g; c.fillRect(x0 - 20, rail - 3, x1 - x0 + 40, 6);
      for (const h of hang) {
        c.save(); c.translate(h.x, rail); c.rotate(h.a);
        c.strokeStyle = "#9aa3aa"; c.lineWidth = 1.6; c.beginPath(); c.arc(0, -2, 5, Math.PI * 0.9, Math.PI * 2.1); c.stroke(); // hook over the rail
        c.beginPath(); c.moveTo(0, 3); c.lineTo(-h.s * 0.38, h.s * 0.12); c.lineTo(h.s * 0.38, h.s * 0.12); c.closePath(); c.stroke(); // hanger
        c.translate(0, h.s * 0.6); drawMerchShirt(c, e, hang.indexOf(h), h.s, h.jersey, h.tint);
        c.restore();
      }
    },
  };
}

export function spin(seed: number): Fx {
  const r = sportRng(seed);
  let ang = r() * TAU, va = 0.22;
  const n = 6, tints = Array.from({ length: n }, () => Math.floor(r() * 3));
  return {
    step(_t, dt, e) {
      const want = fresh(e.p) ? clamp((e.p.x - e.W * 0.68) / 300, -1, 1) * 0.6 : 0.22;
      va += (want - va) * Math.min(1, dt * 1.5); if (e.p.tap) va += 1.2;
      ang += va * dt;
    },
    draw(c, e) {
      // with photo shirts the carousel orbits the mascot on the right of the EKOURT print (a merch halo round Agila);
      // on phones it turns along the foot of the band, under the cards
      const photo = e.shirts.length > 0, narrow = e.W < 700;
      const cx = narrow ? e.W / 2 : e.W * (photo ? 0.79 : 0.7), cy = photo ? (narrow ? e.H - 80 : e.H * 0.5) : e.H * 0.55;
      const R = Math.min(e.W * (narrow ? 0.36 : photo ? 0.15 : 0.22), photo ? 210 : 260), S = 92 * e.u * (photo && !narrow ? 0.78 : 1);
      const items = Array.from({ length: n }, (_, i) => { const a = ang + (i / n) * TAU; return { i, a, z: Math.cos(a) }; }).sort((p, q) => p.z - q.z);
      for (const it of items) {
        const x = cx + Math.sin(it.a) * R, y = cy + it.z * 16, s = 0.72 + 0.28 * (it.z + 1) / 2;
        c.globalAlpha = 0.5 + 0.5 * (it.z + 1) / 2;
        floorShadow(c, x, cy + S * 0.62, S * 0.45 * s, 0, 0.2);
        c.save(); c.translate(x, y); c.scale(s * (0.3 + 0.7 * Math.abs(Math.cos(it.a * 1.5))), s);
        drawMerchShirt(c, e, it.i, S * (e.shirts.length ? 1.15 : 1), it.i % 2 === 0, tints[it.i]); c.restore();
      }
      c.globalAlpha = 1;
    },
  };
}

export function court(): Fx {
  let lean = 0, ph = 0;
  return {
    step(_t, dt, e) { lean += ((fresh(e.p) ? (e.p.x / e.W - 0.5) * 0.25 : 0) - lean) * Math.min(1, dt * 2); ph += dt / 2.8; },
    draw(c, e) {
      const top = e.H * 0.38, bot = e.H * 0.98, cx = e.W * (0.5 + lean * 0.2), wt = e.W * 0.22, wb = e.W * 0.52;
      const P = (u: number, v: number) => { const w = wt + (wb - wt) * v; return [cx + (u - 0.5) * 2 * w + lean * (1 - v) * 80, top + (bot - top) * v] as const; };
      c.strokeStyle = e.line; c.globalAlpha = 0.22; c.lineWidth = 1.5;
      const seg = (a: readonly [number, number], b: readonly [number, number]) => { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); };
      seg(P(0, 0), P(1, 0)); seg(P(0, 1), P(1, 1)); seg(P(0, 0), P(0, 1)); seg(P(1, 0), P(1, 1)); seg(P(0.5, 0), P(0.5, 0.32)); seg(P(0.5, 0.68), P(0.5, 1));
      seg(P(0, 0.32), P(1, 0.32)); seg(P(0, 0.68), P(1, 0.68));
      c.globalAlpha = 0.4; c.lineWidth = 2; const n0 = P(-0.04, 0.5), n1 = P(1.04, 0.5); seg(n0, n1); // the net
      c.globalAlpha = 0.18; for (let i = 0; i <= 10; i++) { const a = P(-0.04 + (1.08 * i) / 10, 0.5); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(a[0], a[1] - 18 * e.u); c.stroke(); }
      c.globalAlpha = 1;
      const f = ph % 1, dir = Math.floor(ph) % 2 ? -1 : 1, v = dir > 0 ? 0.12 + 0.76 * f : 0.88 - 0.76 * f, u = 0.5 + 0.25 * Math.sin(ph * 2.3);
      const [bx, by] = P(u, v), h = Math.sin(Math.PI * f) * e.H * 0.28 + 6, br = (5 + 5 * v) * e.u;
      floorShadow(c, bx, by, br * 1.6, h, 0.35); putBall(c, bx, by - h - br, br, ph * 10, e.k, e.dpr, e.tennis);
    },
  };
}

export function stream(seed: number): Fx {
  const r = sportRng(seed);
  let balls: { x: number; lane: number; dy: number; vy: number; a: number; ph: number }[] = [];
  const yOf = (b: { x: number; lane: number; dy: number }, t: number, e: Env) => e.H * (0.55 + (b.lane - 1) * 0.1) + Math.sin(b.x * 0.006 + t * 0.3 + b.lane) * e.H * 0.08 + b.dy;
  return {
    step(t, dt, e) {
      if (!balls.length) balls = Array.from({ length: clamp(Math.round(e.W / 45), 14, 34) }, (_, i) => ({ x: r() * e.W, lane: i % 3, dy: 0, vy: 0, a: r() * TAU, ph: r() * TAU }));
      for (const b of balls) {
        const sp = [22, 34, 50][b.lane]; b.x += sp * dt; b.a += sp * dt * 0.1; if (b.x > e.W + 20) b.x = -20;
        const y = yOf(b, t, e);
        if (fresh(e.p)) { const d = Math.hypot(b.x - e.p.x, y - e.p.y); if (d < 110) b.vy += Math.sign(y - e.p.y || 1) * (110 - d) * 4 * dt; }
        b.vy += (-b.dy * 4 - b.vy * 2.4) * dt; b.dy += b.vy * dt;
      }
    },
    draw(c, e, t) {
      for (const lane of [0, 1, 2]) for (const b of balls) if (b.lane === lane) { c.globalAlpha = [0.55, 0.8, 1][lane]; putBall(c, b.x, yOf(b, t, e), [4, 6, 8.5][lane] * e.u, b.a, e.k, e.dpr, e.tennis); }
      c.globalAlpha = 1;
    },
  };
}

export function rain(seed: number): Fx {
  const r = sportRng(seed);
  const balls: { x: number; y: number; vx: number; vy: number; r: number; a: number; age: number }[] = [];
  let next = 0;
  return {
    step(t, dt, e) {
      if (!balls.length && !t) { for (let i = 0; i < 5; i++) balls.push({ x: e.W * (0.1 + 0.2 * i), y: e.H * (0.25 + 0.13 * i), vx: 0, vy: 0, r: 8 * e.u, a: i, age: 0 }); next = 0.8; }
      if (t >= next && balls.length < 12) { balls.push({ x: e.W * (0.05 + 0.9 * r()), y: -12, vx: (r() - 0.5) * 20, vy: 40, r: (6 + r() * 4) * e.u, a: r() * TAU, age: 0 }); next = t + 0.7 + r() * 0.8; }
      const floor = e.H - 6;
      for (const b of balls) {
        b.age += dt; b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt / b.r;
        if (fresh(e.p)) { const d = Math.hypot(b.x - e.p.x, b.y - e.p.y); if (d < 50 + b.r) { b.vx += (b.x - e.p.x) * 6 * dt * 10; b.vy -= 30; } }
        if (b.y > floor - b.r) { b.y = floor - b.r; b.vy = -Math.abs(b.vy) * 0.45; b.vx += (b.vx >= 0 ? 1 : -1) * 18; }
      }
      for (let i = balls.length - 1; i >= 0; i--) if (balls[i].x < -30 || balls[i].x > e.W + 30 || balls[i].age > 9) balls.splice(i, 1);
    },
    draw(c, e) { for (const b of balls) { floorShadow(c, b.x, e.H - 6, b.r * 1.3, e.H - 6 - b.y - b.r, 0.25); c.globalAlpha = clamp(9 - b.age, 0, 1); putBall(c, b.x, b.y, b.r, b.a, e.k, e.dpr, e.tennis); } c.globalAlpha = 1; },
  };
}

export function bokeh(seed: number): Fx {
  const r = sportRng(seed);
  let px = 0, py = 0, items: { x: number; y: number; r: number; z: number; ph: number; a: number }[] = [];
  return {
    step(t, dt, e) {
      if (!items.length) items = Array.from({ length: 16 }, (_, i) => { const z = i < 10 ? 0.2 + r() * 0.5 : 0.85 + r() * 0.15; return { x: r() * e.W, y: r() * e.H, r: z < 0.8 ? (26 + r() * 60) * e.u : (6 + r() * 4) * e.u, z, ph: r() * TAU, a: r() * TAU }; });
      px += ((fresh(e.p) ? (e.p.x / e.W - 0.5) : 0) - px) * Math.min(1, dt * 1.5); py += ((fresh(e.p) ? (e.p.y / e.H - 0.5) : 0) - py) * Math.min(1, dt * 1.5);
      for (const it of items) { it.x += Math.cos(t * 0.05 + it.ph) * 6 * dt; it.y += Math.sin(t * 0.07 + it.ph) * 5 * dt; it.a += dt * 0.3; }
    },
    draw(c, e) {
      for (const it of [...items].sort((a, b) => a.z - b.z)) {
        const x = it.x - px * 60 * it.z, y = it.y - py * 40 * it.z;
        if (it.z < 0.8) { const g = c.createRadialGradient(x - it.r * 0.25, y - it.r * 0.25, 0, x, y, it.r); g.addColorStop(0, e.k.ballLight); g.addColorStop(0.6, e.k.ball); g.addColorStop(1, "rgba(0,0,0,0)"); c.globalAlpha = 0.16 + it.z * 0.12; c.fillStyle = g; c.beginPath(); c.arc(x, y, it.r, 0, TAU); c.fill(); }
        else { c.globalAlpha = 1; putBall(c, x, y, it.r, it.a, e.k, e.dpr, e.tennis); }
      }
      c.globalAlpha = 1;
    },
  };
}

export function lines(seed: number): Fx {
  const r = sportRng(seed);
  let balls: { row: boolean; idx: number; pos: number; v: number; r: number; a: number }[] = [];
  return {
    step(_t, dt, e) {
      const g = e.W < 640 ? 110 : 150;
      if (!balls.length) balls = Array.from({ length: clamp(Math.round(e.W / 140), 5, 10) }, (_, i) => ({ row: i % 2 === 0, idx: 1 + Math.floor(r() * Math.max(1, (i % 2 === 0 ? e.H : e.W) / g - 1)), pos: r(), v: (0.03 + r() * 0.04) * (r() < 0.5 ? -1 : 1), r: (6 + r() * 3) * e.u, a: r() * TAU }));
      for (const b of balls) { b.pos += b.v * dt; if (b.pos < 0 || b.pos > 1) { b.v *= -1; b.pos = clamp(b.pos, 0, 1); } b.a += b.v * dt * (b.row ? e.W : e.H) / b.r; }
    },
    draw(c, e) {
      const g = e.W < 640 ? 110 : 150, p = e.p, on = fresh(p);
      const bend = (x: number, y: number) => { if (!on) return [x, y] as const; const dx = x - p.x, dy = y - p.y, k = 0.35 * Math.exp(-(dx * dx + dy * dy) / 2 / 140 ** 2); return [x + dx * k, y + dy * k] as const; };
      c.strokeStyle = e.line; c.globalAlpha = 0.14; c.lineWidth = 1.5;
      for (let y = g; y < e.H; y += g) { c.beginPath(); for (let x = 0; x <= e.W + 20; x += 20) { const [a, b] = bend(x, y); if (!x) c.moveTo(a, b); else c.lineTo(a, b); } c.stroke(); }
      for (let x = g; x < e.W; x += g) { c.beginPath(); for (let y = 0; y <= e.H + 20; y += 20) { const [a, b] = bend(x, y); if (!y) c.moveTo(a, b); else c.lineTo(a, b); } c.stroke(); }
      c.globalAlpha = 1;
      for (const b of balls) { const [x, y] = b.row ? bend(b.pos * e.W, b.idx * g) : bend(b.idx * g, b.pos * e.H); putBall(c, x, y - b.r * 0.2, b.r, b.a, e.k, e.dpr, e.tennis); }
    },
  };
}

export function shine(seed: number): Fx {
  const r = sportRng(seed);
  let balls: { x: number; y: number; r: number; a: number; ph: number }[] = [];
  return {
    step(_t, _dt, e) { if (!balls.length) balls = Array.from({ length: clamp(Math.round((e.W * e.H) / 40000), 8, 18) }, () => ({ x: (0.04 + 0.92 * r()) * e.W, y: (0.08 + 0.84 * r()) * e.H, r: (5 + r() * 6) * e.u, a: r() * TAU, ph: r() * TAU })); },
    draw(c, e, t) {
      for (const b of balls) {
        const y = b.y + Math.sin(t * 0.6 + b.ph) * 3;
        putBall(c, b.x, y, b.r, b.a + t * 0.05, e.k, e.dpr, e.tennis);
        const near = fresh(e.p) ? clamp(1 - Math.hypot(b.x - e.p.x, y - e.p.y) / 160, 0, 1) : 0;
        const glint = Math.max(near, Math.pow(Math.max(0, Math.sin(t * 0.9 + b.ph * 3)), 24));
        if (glint > 0.02) { // a four-point catch of light on the highlight
          const gx = b.x - b.r * 0.4, gy = y - b.r * 0.45, L = b.r * (1 + glint * 1.6);
          c.globalAlpha = glint; c.fillStyle = "#ffffff"; c.beginPath();
          c.moveTo(gx, gy - L); c.quadraticCurveTo(gx, gy, gx + L, gy); c.quadraticCurveTo(gx, gy, gx, gy + L); c.quadraticCurveTo(gx, gy, gx - L, gy); c.quadraticCurveTo(gx, gy, gx, gy - L); c.fill();
          c.globalAlpha = 1;
        }
      }
    },
  };
}

export function pile(seed: number): Fx {
  const r = sportRng(seed);
  const balls: { x: number; y: number; hx: number; hy: number; vx: number; vy: number; r: number; a: number }[] = [];
  return {
    step(_t, dt, e) {
      if (!balls.length) { // a stacked heap: rows of 6, 5, 4, 3, 2, 1 resting on each other in the corner
        const R = 9 * e.u, cx = e.W < 700 ? e.W * 0.5 : e.W * 0.78, floor = e.H - 4;
        for (let row = 0; row < 6; row++) for (let i = 0; i < 6 - row; i++) {
          const hx = cx + (i - (5 - row) / 2) * R * 2.02 + (r() - 0.5) * 2, hy = floor - R - row * R * 1.75;
          balls.push({ x: hx, y: hy, hx, hy, vx: 0, vy: 0, r: R * (0.94 + r() * 0.08), a: r() * TAU });
        }
      }
      for (const b of balls) {
        if (fresh(e.p)) { const d = Math.hypot(b.x - e.p.x, b.y - e.p.y); if (d < 30 + b.r) { b.vx += (b.x - e.p.x) * 14; b.vy += (b.y - e.p.y) * 10; } }
        if (e.p.tap && Math.hypot(b.x - e.p.tapX, b.y - e.p.tapY) < 70) { b.vy -= 380; b.vx += (b.x - e.p.tapX) * 5; }
        b.vx += ((b.hx - b.x) * 2.2 - b.vx * 2.2) * dt; b.vy += ((b.hy - b.y) * 2.2 - b.vy * 2.2) * dt + 120 * dt * (b.y < b.hy ? 1 : 0);
        b.x += b.vx * dt; b.y = Math.min(e.H - 4 - b.r, b.y + b.vy * dt); b.a += b.vx * dt / b.r;
      }
    },
    draw(c, e) { for (const b of balls) floorShadow(c, b.x, e.H - 4, b.r * 1.2, e.H - 4 - b.y - b.r, 0.16); for (const b of [...balls].sort((p, q) => p.y - q.y)) putBall(c, b.x, b.y, b.r, b.a, e.k, e.dpr, e.tennis); },
  };
}

export function wave(): Fx {
  return {
    step() {},
    draw(c, e, t) {
      const gap = e.W < 640 ? 26 : 34;
      for (const [row, amp, r0, alpha] of [[0.42, 0.09, 4.5, 0.55], [0.7, 0.12, 7, 1]] as const) {
        c.globalAlpha = alpha;
        for (let x = gap / 2, i = 0; x < e.W; x += gap, i++) {
          let lift = Math.sin(x * 0.012 - t * 0.9 + row * 4) * e.H * amp;
          if (fresh(e.p)) lift -= Math.exp(-((x - e.p.x) ** 2) / (2 * 90 ** 2)) * e.H * 0.12;
          putBall(c, x, e.H * row + lift, r0 * e.u, t * 0.6 + i * 0.4, e.k, e.dpr, e.tennis);
        }
      }
      c.globalAlpha = 1;
    },
  };
}

// atom (Kriv, 29 Nov 2026, on 3376's courts: "more atom like connections"): balls as nuclei joined by bonds, each with small
// balls orbiting on tilted rings in depth. The nucleus nearest the pointer leans toward it and its electrons spin faster and
// wider; a tap excites the atom it lands near (its electrons jump to a bigger ring, then settle).
export function atom(seed: number): Fx {
  const r = sportRng(seed);
  type El = { ring: number; tilt: number; sp: number; ph: number; r: number };
  type Nu = { hx: number; hy: number; x: number; y: number; vx: number; vy: number; r: number; a: number; els: El[]; excite: number };
  let nuclei: Nu[] = [];
  let bonds: [number, number][] = [];
  return {
    step(t, dt, e) {
      if (!nuclei.length) {
        const n = e.W < 700 ? 3 : clamp(Math.round(e.W / 300), 4, 6);
        nuclei = Array.from({ length: n }, (_, i) => {
          // atoms sit in the open space (beside the heading, below the cards), not behind the content
          const top = i % 2 === 0, wide = e.W >= 700;
          const hx = wide && top ? e.W * (0.5 + (0.45 * (i / 2 + 0.5)) / Math.ceil(n / 2)) : e.W * (0.08 + (0.84 * (i + 0.5)) / n), hy = top ? e.H * (0.14 + 0.08 * r()) : e.H * (0.86 + 0.05 * r());
          return { hx, hy, x: hx, y: hy, vx: 0, vy: 0, r: (11 + r() * 5) * e.u, a: r() * TAU, excite: 0,
            els: Array.from({ length: 2 + Math.floor(r() * 2) }, (_, k) => ({ ring: (44 + k * 18 + r() * 10) * e.u, tilt: r() * Math.PI, sp: (0.5 + r() * 0.5) * (k % 2 ? -1 : 1), ph: r() * TAU, r: (3.2 + r() * 1.6) * e.u })) };
        });
        bonds = [];
        nuclei.forEach((a, i) => { // each nucleus bonds to its nearest neighbour; a chain keeps the molecule joined
          let best = -1, bd = Infinity;
          nuclei.forEach((b, j) => { if (j !== i) { const d = Math.hypot(a.hx - b.hx, a.hy - b.hy); if (d < bd) { bd = d; best = j; } } });
          const key: [number, number] = [Math.min(i, best), Math.max(i, best)];
          if (best >= 0 && !bonds.some((b) => b[0] === key[0] && b[1] === key[1])) bonds.push(key);
          if (i > 0 && !bonds.some((b) => b[0] === i - 1 && b[1] === i)) bonds.push([i - 1, i]);
        });
      }
      let near: Nu | null = null, nd = 220;
      if (fresh(e.p)) for (const n of nuclei) { const d = Math.hypot(n.x - e.p.x, n.y - e.p.y); if (d < nd) { nd = d; near = n; } }
      for (const n of nuclei) {
        const lean = n === near ? 0.22 : 0;
        const tx = n.hx + Math.sin(t * 0.3 + n.a) * 10 + (near === n ? (e.p.x - n.hx) * lean : 0), ty = n.hy + Math.cos(t * 0.25 + n.a) * 8 + (near === n ? (e.p.y - n.hy) * lean : 0);
        n.vx += ((tx - n.x) * 3 - n.vx * 2.6) * dt; n.vy += ((ty - n.y) * 3 - n.vy * 2.6) * dt;
        n.x += n.vx * dt; n.y += n.vy * dt; n.a += dt * 0.2;
        if (e.p.tap && Math.hypot(n.x - e.p.tapX, n.y - e.p.tapY) < 160) n.excite = 1;
        n.excite = Math.max(0, n.excite - dt * 0.6);
        const boost = (n === near ? 1.8 : 1) + n.excite * 1.5;
        for (const el of n.els) el.ph += el.sp * dt * boost;
      }
    },
    draw(c, e) {
      // bonds: two thin cords, like a double bond
      c.strokeStyle = e.line; c.lineWidth = 1.1;
      for (const [i, j] of bonds) {
        const a = nuclei[i], b = nuclei[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, ox = (-dy / d) * 2.2, oy = (dx / d) * 2.2;
        c.globalAlpha = 0.28;
        c.beginPath(); c.moveTo(a.x + ox, a.y + oy); c.lineTo(b.x + ox, b.y + oy); c.moveTo(a.x - ox, a.y - oy); c.lineTo(b.x - ox, b.y - oy); c.stroke();
      }
      for (const n of nuclei) {
        const grow = 1 + n.excite * 0.45;
        // orbit rings, then electrons behind the nucleus, the nucleus, electrons in front
        const pos = n.els.map((el) => { const ring = el.ring * grow, x = Math.cos(el.ph) * ring, y = Math.sin(el.ph) * ring * 0.34, ct = Math.cos(el.tilt), st = Math.sin(el.tilt);
          return { el, ring, x: n.x + x * ct - y * st, y: n.y + x * st + y * ct, z: Math.sin(el.ph) }; });
        c.lineWidth = 0.8; c.globalAlpha = 0.16;
        for (const p of pos) { c.beginPath(); c.ellipse(n.x, n.y, p.ring, p.ring * 0.34, p.el.tilt, 0, TAU); c.stroke(); }
        c.globalAlpha = 1;
        for (const p of pos) if (p.z < 0) { c.globalAlpha = 0.55; putBall(c, p.x, p.y, p.el.r * 0.85, p.el.ph * 3, e.k, e.dpr, e.tennis); }
        c.globalAlpha = 1; putBall(c, n.x, n.y, n.r, n.a, e.k, e.dpr, e.tennis);
        for (const p of pos) if (p.z >= 0) putBall(c, p.x, p.y, p.el.r, p.el.ph * 3, e.k, e.dpr, e.tennis);
      }
      c.globalAlpha = 1;
    },
  };
}
