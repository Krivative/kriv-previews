"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { animate, token } from "./PhBackdrop";
import { drawBall, drawPaddle, drawShirt, floorShadow, loadPrint, putBall, type SportColors } from "./sports-draw";
import { sportRng, type SportFx, type SportKit } from "./sports-fx";
import { atom, bokeh, court, drawMerchShirt, fresh, lines, pile, rack, rain, shine, spin, stream, wave, type Env, type Fx, type P } from "./sports-fx-more";

// Generation 5 (Kriv, 29 Nov 2026: "too much playing around ... have our current effects on the arsenal redesigned as small
// balls ... reduce the paddles ... more realistic"). Calm, realistic layers. Most are the existing arsenal layers rebuilt
// with small pickleballs:
//   field  halftone as a grid of tiny balls; a slow wave swells them, the pointer swells and spins the ones near it
//   rise   bubbles as small balls rising with a wobble; the pointer bats them aside, a tap bursts them
//   trail  drift: balls carried on slow currents with faint trails; the currents curl round the pointer
//   net    nodes: drifting balls tied by thin net cords when close; the pointer joins the net
//   rings  ripple: a ball drops onto the court and bounces, each bounce rings out on the floor; a tap drops one there
//   orbit  balls on a tilted ring in depth (near ones bigger and brighter); grab one and throw it, it finds its place again
//   merch  realistic jerseys and tees resting in place; a ball knocks through now and then; they gather round the pointer
//   rally  the only paddles: two small paddles and one ball in a slow rally; a tap makes the next swing early
// Paused off screen, one still frame with reduced motion, never takes clicks.

const TAU = Math.PI * 2;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function field(): Fx {
  return {
    step() {},
    draw(c, e, t) {
      const g = e.W < 640 ? 30 : 38, { p } = e;
      for (let y = g / 2, j = 0; y < e.H; y += g, j++) for (let x = g / 2 + (j % 2) * (g / 2), i = 0; x < e.W; x += g, i++) {
        const wave = Math.pow(0.5 + 0.5 * Math.sin(x * 0.006 + y * 0.004 - t * 0.35), 3); // a slow diagonal band
        const near = fresh(p) ? clamp(1 - Math.hypot(x - p.x, y - p.y) / 130, 0, 1) : 0;
        const r = (1.1 + wave * 3 + near * 3.5) * e.u;
        c.globalAlpha = Math.min(1, 0.05 + wave * 0.95 + near);
        putBall(c, x, y, r, t * 0.25 + i * 0.7 + j + near * t * 3, e.k, e.dpr, e.tennis);
      }
      c.globalAlpha = 1;
    },
  };
}

function rise(seed: number): Fx {
  const r = sportRng(seed);
  let balls: { x: number; y: number; r: number; v: number; ph: number; dx: number; a: number }[] = [];
  return {
    step(t, dt, e) {
      if (!balls.length) balls = Array.from({ length: clamp(Math.round((e.W * e.H) / 26000), 14, 36) }, () => ({ x: r() * e.W, y: r() * e.H, r: (2.5 + r() * 4.5) * e.u, v: 0, ph: r() * TAU, dx: 0, a: r() * TAU }));
      for (const b of balls) {
        b.v = 10 + b.r * 2.6;
        b.y -= b.v * dt; b.x += (Math.sin(t * 0.8 + b.ph) * 8 + b.dx) * dt; b.dx *= 1 - Math.min(1, dt * 1.6); b.a += dt * (0.4 + b.dx * 0.01);
        const d = Math.hypot(b.x - e.p.x, b.y - e.p.y);
        if (fresh(e.p) && d < 40 + b.r && Math.hypot(e.p.vx, e.p.vy) > 30) b.dx += e.p.vx * 0.4 + (b.x - e.p.x) * 3;
        if (e.p.tap && d < 140) { b.dx += (b.x - e.p.tapX) * 6; b.y -= (140 - d) * 0.15; }
        if (b.y < -b.r * 2) { b.y = e.H + b.r * 2; b.x = r() * e.W; }
        if (b.x < -20) b.x = e.W + 10; else if (b.x > e.W + 20) b.x = -10;
      }
    },
    draw(c, e) { for (const b of balls) { c.globalAlpha = clamp(0.45 + b.r / (8 * e.u), 0.5, 1); putBall(c, b.x, b.y, b.r, b.a, e.k, e.dpr, e.tennis); } c.globalAlpha = 1; },
  };
}

function trail(seed: number): Fx {
  const r = sportRng(seed);
  let balls: { x: number; y: number; r: number; a: number; hist: number[] }[] = [];
  const flow = (x: number, y: number, t: number) => Math.sin(x * 0.0035 + t * 0.08) * 0.9 + Math.cos(y * 0.005 - t * 0.06) * 0.6;
  return {
    step(t, dt, e) {
      if (!balls.length) balls = Array.from({ length: clamp(Math.round(e.W / 80), 8, 18) }, () => ({ x: r() * e.W, y: r() * e.H, r: (4 + r() * 4) * e.u, a: 0, hist: [] }));
      for (const b of balls) {
        let ang = flow(b.x, b.y, t);
        if (fresh(e.p)) { const dx = b.x - e.p.x, dy = b.y - e.p.y, d = Math.hypot(dx, dy); if (d < 160) ang += (1 - d / 160) * 1.6 * Math.sign(dx * Math.sin(ang) - dy * Math.cos(ang) || 1); }
        const sp = 26 + b.r * 3;
        b.x += Math.cos(ang) * sp * dt; b.y += Math.sin(ang) * sp * dt; b.a += dt * 2;
        b.hist.push(b.x, b.y); if (b.hist.length > 44) b.hist.splice(0, 2);
        if (b.x < -30 || b.x > e.W + 30 || b.y < -30 || b.y > e.H + 30) { b.x = (b.x + e.W + 20) % (e.W + 20); b.y = (b.y + e.H + 20) % (e.H + 20); b.hist = []; }
      }
    },
    draw(c, e) {
      c.lineCap = "round";
      for (const b of balls) {
        for (let i = 2; i < b.hist.length; i += 2) { c.strokeStyle = e.line; c.globalAlpha = (i / b.hist.length) * 0.14; c.lineWidth = b.r * (i / b.hist.length) * 0.9; c.beginPath(); c.moveTo(b.hist[i - 2], b.hist[i - 1]); c.lineTo(b.hist[i], b.hist[i + 1]); c.stroke(); }
        c.globalAlpha = 1;
        putBall(c, b.x, b.y, b.r, b.a, e.k, e.dpr, e.tennis);
      }
    },
  };
}

function net(seed: number): Fx {
  const r = sportRng(seed);
  let balls: { x: number; y: number; vx: number; vy: number; r: number; a: number }[] = [];
  return {
    step(_t, dt, e) {
      if (!balls.length) balls = Array.from({ length: clamp(Math.round((e.W * e.H) / 30000), 12, 30) }, () => ({ x: r() * e.W, y: r() * e.H, vx: (r() - 0.5) * 24, vy: (r() - 0.5) * 24, r: (3 + r() * 3.5) * e.u, a: r() * TAU }));
      for (const b of balls) {
        if (fresh(e.p)) { const dx = e.p.x - b.x, dy = e.p.y - b.y, d = Math.hypot(dx, dy); if (d < 150 && d > 30) { b.vx += (dx / d) * 14 * dt; b.vy += (dy / d) * 14 * dt; } }
        const sp = Math.hypot(b.vx, b.vy); if (sp > 26) { b.vx *= 26 / sp; b.vy *= 26 / sp; }
        b.x += b.vx * dt; b.y += b.vy * dt; b.a += dt * 0.5;
        if (b.x < b.r || b.x > e.W - b.r) b.vx *= -1; if (b.y < b.r || b.y > e.H - b.r) b.vy *= -1;
        b.x = clamp(b.x, b.r, e.W - b.r); b.y = clamp(b.y, b.r, e.H - b.r);
      }
    },
    draw(c, e) {
      const reach = e.W < 640 ? 100 : 130, cord = e.line;
      c.lineWidth = 0.8;
      const pts = fresh(e.p) ? [...balls, { x: e.p.x, y: e.p.y }] : balls;
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
        if (d < reach) { c.strokeStyle = cord; c.globalAlpha = (1 - d / reach) * 0.35; c.beginPath(); c.moveTo(pts[i].x, pts[i].y); c.lineTo(pts[j].x, pts[j].y); c.stroke(); }
      }
      c.globalAlpha = 1;
      for (const b of balls) putBall(c, b.x, b.y, b.r, b.a, e.k, e.dpr, e.tennis);
    },
  };
}

function rings(seed: number): Fx {
  const r = sportRng(seed);
  type Drop = { x: number; y: number; h: number; vh: number; r: number; a: number; age: number; bounces: number };
  type Ring = { x: number; y: number; age: number; s: number };
  const drops: Drop[] = [], halos: Ring[] = [];
  let next = 0.2, lastPtr = 0, started = false;
  const add = (x: number, y: number, e: Env) => { if (drops.length < 4) drops.push({ x, y, h: 120 + r() * 120, vh: 0, r: (6 + r() * 4) * e.u, a: r() * TAU, age: 0, bounces: 0 }); };
  return {
    step(t, dt, e) {
      if (!started && e.W) { started = true; drops.push({ x: e.W * 0.72, y: e.H * 0.7, h: 40, vh: 120, r: 8 * e.u, a: 1, age: 0, bounces: 1 }); halos.push({ x: e.W * 0.72, y: e.H * 0.7, age: 0.5, s: 1 }); }
      if (t > next) { add(e.W * (0.1 + 0.8 * r()), e.H * (0.3 + 0.6 * r()), e); next = t + 1.4 + r() * 1.2; }
      if (e.p.tap) add(e.p.tapX, e.p.tapY, e);
      else if (fresh(e.p) && t - lastPtr > 0.9 && Math.hypot(e.p.vx, e.p.vy) > 60) { add(e.p.x, e.p.y, e); lastPtr = t; }
      for (const d of drops) {
        d.age += dt; d.vh -= 900 * dt; d.h += d.vh * dt; d.a += dt * 3;
        if (d.h <= 0) { d.h = 0; if (d.bounces < 3) { halos.push({ x: d.x, y: d.y, age: 0, s: 1 - d.bounces * 0.3 }); d.vh = Math.abs(d.vh) * 0.55; d.bounces++; } else d.vh = 0; }
      }
      for (const h of halos) h.age += dt;
      for (let i = drops.length - 1; i >= 0; i--) if (drops[i].bounces >= 3 && drops[i].age > 3.2) drops.splice(i, 1);
      for (let i = halos.length - 1; i >= 0; i--) if (halos[i].age > 2.2) halos.splice(i, 1);
    },
    draw(c, e) {
      for (const h of halos) { const k = h.age / 2.2, rad = (14 + k * 120) * e.u * h.s; c.strokeStyle = e.line; c.globalAlpha = (1 - k) * 0.4 * h.s; c.lineWidth = 1.2; c.beginPath(); c.ellipse(h.x, h.y, rad, rad * 0.3, 0, 0, TAU); c.stroke(); }
      c.globalAlpha = 1;
      for (const d of drops) {
        const fade = d.bounces >= 3 ? clamp(1 - (d.age - 2.4) / 0.8, 0, 1) : 1;
        c.globalAlpha = fade; floorShadow(c, d.x, d.y, d.r * 1.4, d.h, 0.35);
        putBall(c, d.x, d.y - d.r - d.h, d.r, d.a, e.k, e.dpr, e.tennis);
      }
      c.globalAlpha = 1;
    },
  };
}

function orbit(seed: number): Fx {
  const r = sportRng(seed);
  type B = { ph: number; rr: number; sp: number; base: number; x: number; y: number; z: number; vx: number; vy: number; held: boolean; free: number; a: number };
  let balls: B[] = [], held: B | null = null, cx = 0, cy = 0;
  const slot = (b: B, t: number, e: Env) => { const R = Math.min(e.W * 0.44, e.H * 1.1) * b.rr, ang = b.ph + t * b.sp; return { x: cx + Math.cos(ang) * R, y: cy + Math.sin(ang) * R * 0.26 + Math.sin(t * 0.5 + b.ph) * 6, z: Math.sin(ang) }; };
  return {
    step(t, dt, e) {
      if (!balls.length) balls = Array.from({ length: clamp(Math.round(e.W / 110), 7, 12) }, (_, i) => ({ ph: (i / 10) * TAU + r() * 0.4, rr: 0.62 + r() * 0.38, sp: 0.12 + r() * 0.06, base: (7 + r() * 4) * e.u, x: 0, y: 0, z: 0, vx: 0, vy: 0, held: false, free: 0, a: r() * TAU }));
      const tx = e.W / 2 + (fresh(e.p) ? (e.p.x - e.W / 2) * 0.04 : 0), ty = e.H * 0.55 + (fresh(e.p) ? (e.p.y - e.H / 2) * 0.04 : 0);
      cx = cx ? cx + (tx - cx) * Math.min(1, dt * 2) : tx; cy = cy ? cy + (ty - cy) * Math.min(1, dt * 2) : ty;
      for (const b of balls) {
        const s = slot(b, t, e);
        b.a += dt * (0.6 + Math.abs(b.vx) * 0.01);
        if (b.held) { b.vx = e.p.vx; b.vy = e.p.vy; b.x += (e.p.x - b.x) * 0.5; b.y += (e.p.y - b.y) * 0.5; b.z = 1; continue; }
        if (b.free > 0) { // thrown: fly, then ease back into the ring
          b.free -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 1 - Math.min(1, dt * 1.2); b.vy *= 1 - Math.min(1, dt * 1.2);
          if (b.x < 8 || b.x > e.W - 8) b.vx *= -0.8; if (b.y < 8 || b.y > e.H - 8) b.vy *= -0.8;
          b.x = clamp(b.x, 8, e.W - 8); b.y = clamp(b.y, 8, e.H - 8); b.z += (s.z - b.z) * dt;
        } else { const k = !b.x && !b.y ? 1 : Math.min(1, dt * 2.5); b.x += (s.x - b.x) * k; b.y += (s.y - b.y) * k; b.z += (s.z - b.z) * k; }
      }
    },
    draw(c, e) {
      // a faint ring for depth
      const R = Math.min(e.W * 0.44, e.H * 1.1) * 0.81;
      c.strokeStyle = e.line; c.globalAlpha = 0.08; c.lineWidth = 1; c.beginPath(); c.ellipse(cx, cy, R, R * 0.26, 0, 0, TAU); c.stroke();
      for (const b of [...balls].sort((a, z) => a.z - z.z)) {
        const s = 0.7 + 0.3 * (b.z + 1) / 2 + (b.held ? 0.15 : 0);
        c.globalAlpha = 0.55 + 0.45 * (b.z + 1) / 2;
        putBall(c, b.x, b.y, b.base * s, b.a, e.k, e.dpr, e.tennis);
      }
      c.globalAlpha = 1;
    },
    grab(x, y) {
      let best: B | null = null, bd = 34;
      for (const b of balls) { const d = Math.hypot(b.x - x, b.y - y); if (d < bd) { bd = d; best = b; } }
      if (best) { held = best; best.held = true; }
      return !!best;
    },
    release(e) { if (!held) return; held.held = false; held.vx = clamp(e.p.vx, -1800, 1800); held.vy = clamp(e.p.vy, -1800, 1800); held.free = 1.6; held = null; },
  };
}

function merch(seed: number): Fx {
  const r = sportRng(seed);
  type S = { hx: number; hy: number; x: number; y: number; vx: number; vy: number; a: number; va: number; ha: number; s: number; jersey: boolean; tint: number };
  let shirts: S[] = [];
  const shot = { x: -999, y: 0, vx: 0, vy: 0, a: 0, next: 1.5, side: 1 };
  return {
    step(t, dt, e) {
      if (!shirts.length) {
        const n = clamp(Math.round(e.W / 170), 4, 8), cols = Math.ceil(n / 2);
        shirts = Array.from({ length: n }, (_, i) => {
          const hx = ((i % cols) + 0.25 + 0.5 * r()) * (e.W / cols), hy = (Math.floor(i / cols) + 0.3 + 0.4 * r()) * (e.H / 2);
          return { hx, hy, x: hx, y: hy, vx: 0, vy: 0, a: 0, va: 0, ha: (r() - 0.5) * 0.5, s: (66 + r() * 26) * e.u, jersey: i % 2 === 0, tint: Math.floor(r() * 3) };
        });
      }
      const follow = fresh(e.p);
      shirts.forEach((s, i) => {
        let tx = s.hx, ty = s.hy;
        if (follow) { const ang = (i / shirts.length) * TAU + t * 0.2, rad = 95 + (i % 3) * 55; tx = e.p.x + Math.cos(ang) * rad; ty = e.p.y + Math.sin(ang) * rad * 0.7; }
        s.vx += ((tx - s.x) * (follow ? 3.2 : 4) - s.vx * 3.2) * dt; s.vy += ((ty - s.y) * (follow ? 3.2 : 4) - s.vy * 3.2) * dt;
        const sway = s.ha + Math.sin(t * 0.7 + i) * 0.04 + clamp(s.vx / 900, -0.4, 0.4);
        s.va += ((sway - s.a) * 6 - s.va * 3) * dt;
        s.x += s.vx * dt; s.y += s.vy * dt; s.a += s.va * dt;
      });
      if (t > shot.next && shot.x < -500) { shot.side = -shot.side; shot.x = shot.side > 0 ? -16 : e.W + 16; shot.y = e.H * (0.25 + 0.5 * r()); shot.vx = shot.side * (e.W * 0.7 + 360); shot.vy = (r() - 0.5) * 80; }
      if (shot.x > -500) {
        shot.x += shot.vx * dt; shot.y += shot.vy * dt; shot.vy += 60 * dt; shot.a += dt * 14;
        for (const s of shirts) { const d = Math.hypot(s.x - shot.x, s.y - shot.y); if (d < s.s * 0.42) { s.vx += shot.vx * 0.35 + (s.x - shot.x) * 4; s.vy += (s.y - shot.y) * 5 - 60; s.va += Math.sign(shot.vx) * 2.4; } }
        if (shot.x < -40 || shot.x > e.W + 40) { shot.x = -999; shot.next = t + 2.8 + r() * 1.6; }
      }
    },
    draw(c, e) {
      for (const s of shirts) {
        floorShadow(c, s.x + s.s * 0.06, s.y + s.s * 0.58, s.s * 0.5, 0, 0.2);
        c.save(); c.translate(s.x, s.y); c.rotate(s.a); drawMerchShirt(c, e, shirts.indexOf(s), s.s, s.jersey, s.tint); c.restore();
      }
      if (shot.x > -500) putBall(c, shot.x, shot.y, 8 * e.u, shot.a, e.k, e.dpr, e.tennis);
    },
  };
}

function rally(): Fx {
  let swingL = 0, swingR = 0, phase = 0, early = 0;
  return {
    step(_t, dt, e) {
      phase += dt / 2.6 * (1 + early); early *= 1 - Math.min(1, dt * 2);
      if (e.p.tap) early = 1.2;
      const f = phase % 1, dir = Math.floor(phase) % 2 ? -1 : 1;
      swingR += ((dir > 0 && f > 0.85 ? 1 : 0) - swingR) * Math.min(1, dt * 10);
      swingL += ((dir < 0 && f > 0.85 ? 1 : 0) - swingL) * Math.min(1, dt * 10);
    },
    draw(c, e) {
      const L = 74 * e.u, floor = e.H * 0.82, x0 = e.W * 0.14, x1 = e.W * 0.86;
      const f = phase % 1, dir = Math.floor(phase) % 2 ? -1 : 1, bx = dir > 0 ? x0 + (x1 - x0) * f : x1 - (x1 - x0) * f;
      const h = Math.sin(Math.PI * f) * e.H * 0.42 + L * 0.35, br = 8 * e.u;
      floorShadow(c, bx, floor, br * 1.6, h, 0.3);
      for (const [x, sw, side] of [[x0, swingL, -1], [x1, swingR, 1]] as const) {
        floorShadow(c, x, floor, L * 0.45, 10, 0.25);
        c.save(); c.translate(x - side * L * 0.05, floor - L * 0.6); c.rotate(side * (0.45 - sw * 0.9)); drawPaddle(c, L, e.k, side < 0 ? 0 : 2); c.restore();
      }
      putBall(c, bx, floor - h, br, phase * 9, e.k, e.dpr, e.tennis);
    },
  };
}

const MAKERS: Record<SportFx, (seed: number) => Fx> = { field, rise, trail, net, rings, orbit, merch, rally, rack, spin, court, stream, rain, bokeh, lines, shine, pile, wave, atom };

export function SportsFx({ kind, seed = 1, kit = "pickleball", label = "EK", word = "EKOURT", print, sublimation = false, shirtImages, className, style }: {
  kind: SportFx; seed?: number; kit?: SportKit; label?: string; word?: string; print?: string; sublimation?: boolean; shirtImages?: string[]; className?: string; style?: CSSProperties;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current, c = el?.getContext("2d");
    if (!el || !c) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const host = (el.closest<HTMLElement>("[data-sport]") ?? el.parentElement)!;
    let fx = MAKERS[kind](seed);
    const p: P = { x: 0, y: 0, vx: 0, vy: 0, on: false, at: -1e9, tap: false, tapX: 0, tapY: 0 };
    const tennis = kit === "tennis";
    const e: Env = { W: 0, H: 0, u: 1, dpr: 1, p, tennis, label, word, print: null, sub: sublimation, shirts: [], line: "#f3f7f5",
      k: { ink: "#131e24", paper: "#f3f7f5", court: "#194e93", turf: "#365f2b", spark: "#a5d77a", ball: "#79b450", ballLight: "#c2e99f", ballDark: "#3f6a2a" } };
    const colours = () => { const d = e.k; e.line = token(el, "--fx-line", token(el, "--paper", "#f3f7f5")); e.k = { ink: token(el, "--ink", d.ink), paper: token(el, "--paper", d.paper), court: token(el, "--court", d.court), turf: token(el, "--turf", d.turf), spark: token(el, "--spark", d.spark), ball: token(el, "--ball", d.ball), ballLight: token(el, "--ball-light", d.ballLight), ballDark: token(el, "--ball-dark", d.ballDark) }; };
    const size = () => { e.dpr = Math.min(2, devicePixelRatio || 1); e.W = el.clientWidth; e.H = el.clientHeight; e.u = clamp(Math.min(e.W, e.H * 1.6) / 900, 0.7, 1.1); el.width = Math.round(e.W * e.dpr); el.height = Math.round(e.H * e.dpr); };
    const local = (x: number, y: number) => { const b = el.getBoundingClientRect(); return [x - b.left, y - b.top] as const; };
    const interactive = (t: EventTarget | null) => t instanceof Element && !!t.closest("a, button, input, select, textarea, label, summary, [role=button], [data-l]");
    let grabbing = false;
    const move = (ev: PointerEvent) => {
      const [x, y] = local(ev.clientX, ev.clientY), now = performance.now(), dt = Math.max(8, now - p.at) / 1000;
      if (now - p.at < 120) { p.vx = p.vx * 0.4 + ((x - p.x) / dt) * 0.6; p.vy = p.vy * 0.4 + ((y - p.y) / dt) * 0.6; } else { p.vx = 0; p.vy = 0; }
      p.x = x; p.y = y; p.on = true; p.at = now;
    };
    const down = (ev: PointerEvent) => {
      move(ev); p.tap = true; p.tapX = p.x; p.tapY = p.y;
      if (fx.grab && !interactive(ev.target) && fx.grab(p.x, p.y)) { grabbing = true; if (ev.pointerType === "mouse") ev.preventDefault(); }
    };
    const up = () => { if (grabbing) { fx.release?.(e); grabbing = false; } };
    const leave = () => { p.on = false; up(); };
    const touchStart = (ev: TouchEvent) => { if (grabbing) ev.preventDefault(); }; // pointerdown runs first: a finger on a ball holds it instead of scrolling
    if (!still) {
      host.addEventListener("pointermove", move); host.addEventListener("pointerdown", down); host.addEventListener("pointerleave", leave);
      addEventListener("pointerup", up); addEventListener("pointercancel", up);
      if (fx.grab) host.addEventListener("touchstart", touchStart, { passive: false });
    }
    size(); colours();
    let last = 0, frame = 0;
    fx.step(0, 0, e); // lay things out so the still frame (reduced motion) is composed
    const [end, redraw] = animate(el, (t) => {
      const dt = clamp(t - last, 0, 0.05); last = t;
      if (++frame % 90 === 0) colours();
      if (!still) { fx.step(t, dt, e); p.tap = false; }
      c.setTransform(e.dpr, 0, 0, e.dpr, 0, 0); c.clearRect(0, 0, e.W, e.H);
      fx.draw(c, e, still ? 2 : t);
    });
    if (print) e.print = loadPrint(print, () => redraw());
    if (shirtImages?.length) e.shirts = shirtImages.map((src) => loadPrint(src, () => redraw()));
    const ro = new ResizeObserver(() => {
      const was = e.W * e.H; size();
      if (!was && e.W * e.H) { fx = MAKERS[kind](seed); fx.step(0, 0, e); } // laid out before it had a size: start again
      redraw();
    });
    ro.observe(el);
    return () => {
      end(); ro.disconnect();
      host.removeEventListener("pointermove", move); host.removeEventListener("pointerdown", down); host.removeEventListener("pointerleave", leave);
      removeEventListener("pointerup", up); removeEventListener("pointercancel", up); host.removeEventListener("touchstart", touchStart);
    };
  }, [kind, seed, kit, label, word, print, sublimation, shirtImages]);
  return <canvas ref={ref} className={className} aria-hidden="true" data-sport-fx={kind}
    style={{ position: "absolute", inset: 0, inlineSize: "100%", blockSize: "100%", pointerEvents: "none", ...style }} />;
}

/** A still, realistic shirt for product cards (same drawing as the layers, in the page's colours). */
export function ShirtArt({ jersey, tint, label = "EK", word = "EKOURT", print, sublimation = false, className }: { jersey: boolean; tint: number; label?: string; word?: string; print?: string; sublimation?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current, c = el?.getContext("2d");
    if (!el || !c) return;
    const draw = () => {
      const dpr = Math.min(2, devicePixelRatio || 1), W = el.clientWidth, H = el.clientHeight;
      el.width = Math.round(W * dpr); el.height = Math.round(H * dpr); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const k: SportColors = { ink: token(el, "--ink", "#131e24"), paper: token(el, "--paper", "#f3f7f5"), court: token(el, "--court", "#194e93"), turf: token(el, "--turf", "#365f2b"),
        spark: token(el, "--spark", "#a5d77a"), ball: token(el, "--ball", "#79b450"), ballLight: token(el, "--ball-light", "#c2e99f"), ballDark: token(el, "--ball-dark", "#3f6a2a") };
      const S = Math.min(W, H) * 0.86;
      floorShadow(c, W / 2 + S * 0.04, H / 2 + S * 0.52, S * 0.42, 0, 0.22);
      c.translate(W / 2, H / 2); drawShirt(c, S, jersey, k, tint, label, word, img, sublimation);
    };
    const img = print ? loadPrint(print, () => draw()) : null;
    draw();
    const ro = new ResizeObserver(draw); ro.observe(el);
    return () => ro.disconnect();
  }, [jersey, tint, label, word, print, sublimation]);
  return <canvas ref={ref} className={className} role="img" aria-label={jersey ? `${label} match jersey, concept drawing` : `${word} court tee, concept drawing`} />;
}

/** Close-up sheet of every drawing (review only), to judge the realism at full size. */
export function KitSheet() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current, c = el?.getContext("2d");
    if (!el || !c) return;
    const k: SportColors = { ink: token(el, "--ink", "#131e24"), paper: token(el, "--paper", "#f3f7f5"), court: token(el, "--court", "#194e93"), turf: token(el, "--turf", "#365f2b"),
      spark: token(el, "--spark", "#a5d77a"), ball: token(el, "--ball", "#79b450"), ballLight: token(el, "--ball-light", "#c2e99f"), ballDark: token(el, "--ball-dark", "#3f6a2a") };
    const dpr = Math.min(2, devicePixelRatio || 1), W = el.clientWidth, H = el.clientHeight;
    el.width = W * dpr; el.height = H * dpr; c.scale(dpr, dpr);
    const at = (x: number, y: number, f: () => void) => { c.save(); c.translate(x, y); f(); c.restore(); };
    floorShadow(c, 110, 205, 70, 0, 0.3); at(110, 120, () => drawBall(c, 70, 0.4, k));
    [34, 18, 10, 6, 4].forEach((r, i) => putBall(c, 230 + i * 58, 120, r, i, k, dpr));
    floorShadow(c, 560, 260, 70, 0, 0.25); at(560, 130, () => drawPaddle(c, 250, k, 0));
    floorShadow(c, 700, 260, 70, 0, 0.25); at(700, 130, () => drawPaddle(c, 250, k, 2));
    // the sublimated EKOURT colourways (Volt, Night, Lime), with the logo print once it has loaded
    const shirts = (img: HTMLImageElement | null) => {
      c.clearRect(20, 270, 780, 290);
      floorShadow(c, 160, 520, 110, 0, 0.25); at(160, 400, () => drawShirt(c, 230, true, k, 0, "EK", "EKOURT", img, true));
      floorShadow(c, 420, 520, 110, 0, 0.25); at(420, 400, () => drawShirt(c, 230, false, k, 1, "EK", "EKOURT", img, true));
      floorShadow(c, 660, 520, 110, 0, 0.25); at(660, 400, () => drawShirt(c, 230, true, k, 2, "EK", "EKOURT", img, true));
    };
    const img = loadPrint("/for/ekourt/logo-print.png", () => shirts(img));
    shirts(img);
  }, []);
  return <canvas ref={ref} style={{ display: "block", inlineSize: 800, blockSize: 560, maxInlineSize: "100%" }} />;
}
