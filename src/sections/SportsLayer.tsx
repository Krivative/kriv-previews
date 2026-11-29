"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { animate, token } from "./PhBackdrop";
import { drawBall, drawPaddle, drawRacket, drawShirtCached, floorShadow, loadPrint, type SportColors } from "./sports-draw";
import { sportRng, type SportKit, type SportMotion, type SportObjects, type SportTouch } from "./sports-fx";

// A section background made of sports objects, drawn in code (no images): balls, paddles (or rackets) and the brand's
// merch (a jersey and a tee). The roll picks the objects, the motion and the interaction:
//   motion  bounce: gravity and a springy floor · rally: balls arc from side to side, paddles at each end swing at them
//           drift: everything floats and wraps · orbit: rings around the middle · knock: objects rest in place and a
//           ball shot across knocks them away; they spring back home
//   touch   hit: the pointer swats what it touches, a tap bursts nearby objects away · follow: paddles (or everything,
//           when there are no paddles) gather round the pointer or the last tap · tilt: objects turn and lift toward the
//           pointer like hovered cards · throw: pick one up and fling it (works with a finger on the object; elsewhere
//           the page scrolls as usual)
// Colours come from tokens on the page (--ink, --paper, --court, --turf, --spark, --ball). Paused off screen, one still
// frame with reduced motion, clears nothing the content needs (pointer-events: none on the canvas; links stay clickable).

const TAU = Math.PI * 2;
type Kind = "ball" | "bat" | "jersey" | "tee";
type Role = "free" | "flyer" | "striker" | "shot";
type Body = {
  kind: Kind; role: Role; s: number; x: number; y: number; vx: number; vy: number; a: number; va: number;
  hx: number; hy: number; ha: number; ring: number; phase: number; tint: number; lean: number; lift: number; held: boolean; side: number;
};
type Colors = SportColors;

const KINDS: Record<SportObjects, Kind[]> = {
  balls: ["ball"], paddles: ["bat"], merch: ["jersey", "tee"], mix: ["ball", "bat", "jersey", "ball", "tee", "bat"],
};
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const radius = (b: Body) => (b.kind === "ball" ? b.s : b.kind === "bat" ? b.s * 0.3 : b.s * 0.4);

// ---------- the layer ----------

export function SportsLayer({ objects, motion, touch, kit = "pickleball", seed = 1, label = "EK", word = "EKOURT", print, className, style }: {
  objects: SportObjects; motion: SportMotion; touch: SportTouch; kit?: SportKit; seed?: number; label?: string; word?: string; print?: string; className?: string; style?: CSSProperties;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    const c = el?.getContext("2d");
    if (!el || !c) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const host = (el.closest<HTMLElement>("[data-sport]") ?? el.parentElement)!;
    const printImg = print ? loadPrint(print) : null;
    let W = 0, H = 0, dpr = 1, last = 0, frame = 0, nextShot = 1.2, shotSide = 1;
    let k: Colors = { ink: "#131e24", paper: "#f3f7f5", court: "#194e93", turf: "#365f2b", spark: "#a5d77a", ball: "#79b450", ballLight: "#c2e99f", ballDark: "#3f6a2a" };
    const readColours = () => {
      const ball = token(el, "--ball", kit === "tennis" ? "#d9ec3a" : "#79b450");
      k = { ink: token(el, "--ink", k.ink), paper: token(el, "--paper", k.paper), court: token(el, "--court", k.court), turf: token(el, "--turf", k.turf),
        spark: token(el, "--spark", k.spark), ball, ballLight: token(el, "--ball-light", kit === "tennis" ? "#f4fb9a" : "#c2e99f"), ballDark: token(el, "--ball-dark", kit === "tennis" ? "#9fae18" : "#3f6a2a") };
    };

    // Bodies, laid out on a jittered grid so the still frame (reduced motion) reads as a composed pattern.
    let bodies: Body[] = [];
    const shot: Body = { kind: "ball", role: "shot", s: 13, x: -999, y: -999, vx: 0, vy: 0, a: 0, va: 0, hx: 0, hy: 0, ha: 0, ring: 0, phase: 0, tint: 0, lean: 0, lift: 1, held: false, side: 0 };
    const build = () => {
      const r = sportRng(seed);
      const u = clamp(Math.min(W, H * 1.5) / 760, 0.55, 1.1);
      const n = clamp(Math.round((W * H) / (W < 640 ? 30000 : 44000)), 5, 12);
      const kinds = KINDS[objects];
      const cols = Math.max(1, Math.ceil(Math.sqrt((n * W) / Math.max(1, H)))), rows = Math.ceil(n / cols);
      bodies = Array.from({ length: n }, (_, i) => {
        const kind = kinds[i % kinds.length];
        const s = kind === "ball" ? (12 + r() * 10) * u : kind === "bat" ? (78 + r() * 32) * u : (74 + r() * 30) * u;
        const hx = ((i % cols) + 0.2 + 0.6 * r()) * (W / cols), hy = (Math.floor(i / cols) + 0.2 + 0.6 * r()) * (H / rows);
        const ha = kind === "ball" ? 0 : (r() - 0.5) * 1.1;
        return { kind, role: "free" as Role, s, x: hx, y: hy, vx: 0, vy: 0, a: ha, va: 0, hx, hy, ha, ring: 0.35 + 0.65 * ((i % 3) / 2), phase: r(), tint: Math.floor(r() * 3), lean: 0, lift: 1, held: false, side: 0 };
      });
      shot.s = 13 * u;
      if (motion === "rally") {
        const balls = bodies.filter((b) => b.kind === "ball"), bats = bodies.filter((b) => b.kind === "bat");
        if (balls.length && bats.length >= 2) { bats[0].role = "striker"; bats[0].side = -1; bats[1].role = "striker"; bats[1].side = 1; }
        for (const b of bodies) if (b.role === "free" && (b.kind === "ball" || !balls.length || objects !== "mix")) b.role = "flyer";
      }
    };
    const size = () => {
      const oldW = W, oldH = H;
      dpr = Math.min(2, devicePixelRatio || 1); W = el.clientWidth; H = el.clientHeight;
      el.width = Math.round(W * dpr); el.height = Math.round(H * dpr);
      if (!bodies.length || !oldW || !oldH) build();
      else for (const b of bodies) { b.x *= W / oldW; b.y *= H / oldH; b.hx *= W / oldW; b.hy *= H / oldH; }
    };

    // Pointer and touch on the whole section (the canvas itself never blocks clicks).
    const P = { x: 0, y: 0, vx: 0, vy: 0, on: false, at: -1e9, tapAt: -1e9, tapX: 0, tapY: 0, tap: false };
    let held: Body | null = null;
    const local = (cx: number, cy: number) => { const b = el.getBoundingClientRect(); return [cx - b.left, cy - b.top] as const; };
    const interactive = (t: EventTarget | null) => t instanceof Element && !!t.closest("a, button, input, select, textarea, label, summary, [role=button], [data-l]");
    const pickAt = (x: number, y: number) => {
      let best: Body | null = null, bd = Infinity;
      for (const b of bodies) { const d = Math.hypot(b.x - x, b.y - y) - radius(b) - 14; if (d < 0 && d < bd) { bd = d; best = b; } }
      return best;
    };
    const move = (e: PointerEvent) => {
      const [x, y] = local(e.clientX, e.clientY), now = performance.now(), dt = Math.max(8, now - P.at) / 1000;
      if (now - P.at < 120) { P.vx = P.vx * 0.4 + ((x - P.x) / dt) * 0.6; P.vy = P.vy * 0.4 + ((y - P.y) / dt) * 0.6; } else { P.vx = 0; P.vy = 0; }
      P.x = x; P.y = y; P.on = true; P.at = now;
    };
    const down = (e: PointerEvent) => {
      move(e); P.tapAt = performance.now(); P.tapX = P.x; P.tapY = P.y; P.tap = true;
      if (touch !== "throw" || interactive(e.target)) return;
      const b = pickAt(P.x, P.y);
      if (b) { held = b; b.held = true; b.role = b.role === "striker" ? "striker" : "free"; if (e.pointerType === "mouse") e.preventDefault(); }
    };
    const release = () => {
      if (!held) return;
      held.held = false; held.vx = clamp(P.vx, -2600, 2600); held.vy = clamp(P.vy, -2600, 2600); held.va = clamp(P.vx / 140, -14, 14); held = null;
    };
    const leave = () => { P.on = false; release(); };
    const touchStart = (e: TouchEvent) => { // a finger on an object grabs it instead of scrolling the page
      const t0 = e.touches[0];
      if (!t0 || interactive(e.target)) return;
      const [x, y] = local(t0.clientX, t0.clientY);
      if (pickAt(x, y)) e.preventDefault();
    };
    if (!still) {
      host.addEventListener("pointermove", move);
      host.addEventListener("pointerdown", down);
      host.addEventListener("pointerleave", leave);
      addEventListener("pointerup", release);
      addEventListener("pointercancel", release);
      if (touch === "throw") host.addEventListener("touchstart", touchStart, { passive: false });
    }

    const springTo = (b: Body, tx: number, ty: number, dt: number, kk = 10, damp = 4.5) => {
      b.vx += ((tx - b.x) * kk - b.vx * damp) * dt; b.vy += ((ty - b.y) * kk - b.vy * damp) * dt;
    };
    const turnTo = (b: Body, ta: number, dt: number, kk = 9, damp = 5) => { b.va += ((ta - b.a) * kk - b.va * damp) * dt; };

    const step = (t: number, dt: number) => {
      const now = performance.now(), active = now - P.at < 2500;
      const flyers = bodies.filter((b) => b.role === "flyer" && b.kind === "ball");
      const followers = bodies.filter((b) => b.kind === "bat");
      const follow = touch === "follow" && active ? (followers.length ? followers : bodies) : [];
      const m = Math.max(36, W * 0.08);
      for (const b of bodies) {
        if (b.held) { b.vx = 0; b.vy = 0; b.x += (P.x - b.x) * 0.5; b.y += (P.y - b.y) * 0.5; continue; }
        const fi = follow.indexOf(b);
        if (fi >= 0) {
          const ang = (fi / follow.length) * TAU + t * 0.9, rr = 36 + radius(b) + (fi % 3) * 24;
          springTo(b, P.x + Math.cos(ang) * rr, P.y + Math.sin(ang) * rr, dt, 9, 5);
          turnTo(b, b.kind === "ball" ? b.a + 0.2 : Math.atan2(P.y - b.y, P.x - b.x) + Math.PI / 2, dt);
        } else if (motion === "bounce") {
          b.vy += 1300 * dt;
          if (b.kind !== "ball") b.va *= 0.995;
        } else if (motion === "rally" && b.role === "flyer") {
          const T = 2.2 + b.phase * 1.4, uu = t / T + b.phase * 2, leg = Math.floor(uu), f = uu - leg, dir = leg % 2 ? -1 : 1;
          const x0 = m * 1.15, x1 = W - m * 1.15, x = dir > 0 ? x0 + (x1 - x0) * f : x1 - (x1 - x0) * f;
          springTo(b, x, b.hy - Math.sin(Math.PI * f) * H * 0.3, dt, 40, 12);
          if (b.kind === "ball") b.va = dir * 7; else turnTo(b, b.ha + dir * Math.sin(Math.PI * f) * 2.4, dt);
        } else if (motion === "rally" && b.role === "striker") {
          const tx = b.side < 0 ? m * 0.55 : W - m * 0.55;
          let ty = H * 0.55, best = Infinity;
          for (const f of flyers) { const d = Math.abs(f.x - tx); if (Math.sign(f.vx || b.side) === b.side && d < best) { best = d; ty = f.y; } }
          const swing = best < 160 ? 1 - best / 160 : 0;
          springTo(b, tx, ty + b.s * 0.15, dt, 14, 7);
          turnTo(b, b.side * (0.55 - swing * 1.5), dt, 30, 9);
        } else if (motion === "drift" || (motion === "rally" && b.role === "free")) {
          const dvx = 22 * Math.cos(t * 0.23 + b.phase * 6), dvy = -16 + 12 * Math.sin(t * 0.31 + b.phase * 4);
          b.vx += (dvx - b.vx) * Math.min(1, dt * 1.2); b.vy += (dvy - b.vy) * Math.min(1, dt * 1.2);
          if (b.kind !== "ball") turnTo(b, b.ha + 0.35 * Math.sin(t * 0.4 + b.phase * 9), dt, 2, 2); else b.va = 0.6;
        } else if (motion === "orbit") {
          const dir = (bodies.indexOf(b) % 2 ? -1 : 1), ang = t * (0.38 + 0.22 * (1 - b.ring)) * dir + b.phase * TAU;
          springTo(b, W / 2 + Math.cos(ang) * W * 0.42 * b.ring, H / 2 + Math.sin(ang) * H * 0.4 * b.ring, dt, 6, 4);
          if (b.kind === "ball") b.va = dir * 2; else turnTo(b, ang + (dir * Math.PI) / 2 + (b.kind === "bat" ? 0 : -Math.PI / 2), dt, 4, 4);
        } else if (motion === "knock") {
          springTo(b, b.hx, b.hy, dt, 5, 3.2);
          if (b.kind !== "ball") turnTo(b, b.ha, dt, 4, 3); else b.va *= 0.97;
        }
        // interaction on top of the motion
        if (touch === "hit" && !still) {
          const fresh = now - P.at < 90 && P.on && Math.hypot(P.vx, P.vy) > 40;
          const d = Math.hypot(b.x - P.x, b.y - P.y), reach = radius(b) + 26;
          if (fresh && d < reach) { const nx = (b.x - P.x) / (d || 1), ny = (b.y - P.y) / (d || 1); b.vx += P.vx * 0.5 + nx * 280; b.vy += P.vy * 0.5 + ny * 280; b.va += (P.vx * ny - P.vy * nx) / 120; }
        }
        if (P.tap && touch !== "throw") { // a tap or click bursts nearby objects away (follow: they gather instead)
          const d = Math.hypot(b.x - P.tapX, b.y - P.tapY);
          if (touch !== "follow" && d < 150) { const kx = (b.x - P.tapX) / (d || 1), ky = (b.y - P.tapY) / (d || 1); b.vx += kx * 760 * (1 - d / 150); b.vy += ky * 760 * (1 - d / 150) - 120; b.va += (kx > 0 ? 1 : -1) * 6; }
        }
        const near = touch === "tilt" && P.on ? clamp(1 - Math.hypot(b.x - P.x, b.y - P.y) / 170, 0, 1) : touch === "tilt" && now - P.tapAt < 1200 ? clamp(1 - Math.hypot(b.x - P.tapX, b.y - P.tapY) / 170, 0, 1) : 0;
        const tl = near * clamp((P.x - b.x) / 90, -1, 1) * 0.85;
        b.lean += (tl - b.lean) * Math.min(1, dt * 8); b.lift += (1 + near * 0.2 - b.lift) * Math.min(1, dt * 8);
        // integrate
        const cap = 3000; b.vx = clamp(b.vx, -cap, cap); b.vy = clamp(b.vy, -cap, cap);
        b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
        if (b.kind === "ball" && motion !== "rally") b.va = b.va * 0.99 + (b.vx / b.s) * 0.01 * 60 * dt;
        const rad = radius(b);
        if (motion === "bounce" || (touch === "throw" && motion !== "drift")) { // walls (and the floor for bounce)
          if (b.x < rad) { b.x = rad; b.vx = Math.abs(b.vx) * 0.85; }
          if (b.x > W - rad) { b.x = W - rad; b.vx = -Math.abs(b.vx) * 0.85; }
        }
        if (motion === "bounce" && b.y > H - rad) {
          b.y = H - rad; b.vy = -Math.abs(b.vy) * 0.78; b.vx *= 0.96;
          if (Math.abs(b.vy) < 260) { b.vy = -(380 + b.phase * 360) * clamp(H / 640, 0.7, 1.3); b.vx += (b.phase - 0.5) * 120; }
          if (b.kind !== "ball") b.va = (b.phase - 0.5) * 9;
        }
        if (motion === "drift" || motion === "bounce") { // wrap sideways (drift also top/bottom)
          if (b.x < -rad * 2) b.x = W + rad; else if (b.x > W + rad * 2) b.x = -rad;
          if (motion === "drift") { if (b.y < -rad * 2) b.y = H + rad; else if (b.y > H + rad * 2) b.y = -rad; }
        }
      }
      P.tap = false; // a tap is used by exactly one frame
      // knock: a ball shot across the section every couple of seconds
      if (motion === "knock") {
        if (t > nextShot && shot.x < -500) { shotSide = -shotSide; shot.x = shotSide > 0 ? -20 : W + 20; shot.y = H * (0.2 + 0.6 * ((t * 0.37) % 1)); shot.vx = shotSide * (W * 0.8 + 420); shot.vy = (((t * 0.71) % 1) - 0.5) * 160; }
        if (shot.x > -500) {
          shot.x += shot.vx * dt; shot.y += shot.vy * dt; shot.a += dt * 12;
          for (const b of bodies) { const d = Math.hypot(b.x - shot.x, b.y - shot.y); if (!b.held && d < radius(b) + shot.s) { const nx = (b.x - shot.x) / (d || 1), ny = (b.y - shot.y) / (d || 1); b.vx += nx * 620 + shot.vx * 0.25; b.vy += ny * 620 - 80; b.va += nx * 10; } }
          if (shot.x < -60 || shot.x > W + 60) { shot.x = -999; nextShot = t + 1.6 + ((t * 0.53) % 1.2); }
        }
      }
      // soft collisions where objects are loose
      if (motion === "bounce" || motion === "knock") {
        for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
          const a = bodies[i], b = bodies[j], ra = radius(a) * 0.9, rb = radius(b) * 0.9, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
          if (d > 0 && d < ra + rb) {
            const nx = dx / d, ny = dy / d, push = (ra + rb - d) / 2;
            if (!a.held) { a.x -= nx * push; a.y -= ny * push; }
            if (!b.held) { b.x += nx * push; b.y += ny * push; }
            const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (rel < 0) { const imp = -rel * 0.9; if (!a.held) { a.vx -= nx * imp * 0.5; a.vy -= ny * imp * 0.5; } if (!b.held) { b.vx += nx * imp * 0.5; b.vy += ny * imp * 0.5; } }
          }
        }
      }
    };

    const drawBody = (b: Body) => {
      // a soft contact shadow, then the object turned, leaned (fake 3D) and lifted
      c.save(); c.translate(b.x, b.y);
      floorShadow(c, radius(b) * 0.2, radius(b) * 0.95 + 4, radius(b) * 1.1, 0, 0.18);
      if (b.kind === "ball") {
        c.scale(b.lift, b.lift); c.rotate(0.35);
        drawBall(c, b.s, b.a, k, kit === "tennis");
      } else {
        c.rotate(b.a); c.transform(1, b.lean * 0.25, 0, 1, 0, 0); c.scale(Math.max(0.25, Math.cos(b.lean * 1.15)) * b.lift, b.lift);
        if (b.kind === "bat") (kit === "tennis" ? drawRacket : drawPaddle)(c, b.s, k, b.tint);
        else drawShirtCached(c, b.s, b.kind === "jersey", k, b.tint, label, word, printImg);
      }
      c.restore();
    };

    size(); readColours();
    if (process.env.NODE_ENV !== "production") (el as HTMLCanvasElement & { __sport?: () => Body[] }).__sport = () => bodies; // for browser checks
    const [end, redraw] = animate(el, (t) => {
      const dt = clamp(t - last, 0, 0.05); last = t;
      if (++frame % 90 === 0) readColours();
      if (!still) step(t, dt);
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      const order: Kind[] = ["jersey", "tee", "bat", "ball"];
      for (const kind of order) for (const b of bodies) if (b.kind === kind) drawBody(b);
      if (motion === "knock" && shot.x > -500) drawBody(shot);
    });
    const ro = new ResizeObserver(() => { size(); redraw(); });
    ro.observe(el);
    return () => {
      end(); ro.disconnect();
      host.removeEventListener("pointermove", move); host.removeEventListener("pointerdown", down); host.removeEventListener("pointerleave", leave);
      removeEventListener("pointerup", release); removeEventListener("pointercancel", release); host.removeEventListener("touchstart", touchStart);
    };
  }, [objects, motion, touch, kit, seed, label, word, print]);
  return <canvas ref={ref} className={className} aria-hidden="true" data-sport-layer={`${objects} ${motion} ${touch}`}
    style={{ position: "absolute", inset: 0, inlineSize: "100%", blockSize: "100%", pointerEvents: "none", ...style }} />;
}
