// Realistic code-drawn sports objects (Kriv, 29 Nov 2026: "make the icons more realistic instead of cartoonish").
// Lit from the top left: soft body gradients, rim shade, specular highlights, holes with an inner lip, a carbon-weave paddle
// face with an edge guard and a wrapped grip, shirts with fabric shading, folds, a ribbed collar and hems.
// Plain module (no React). Small balls go through ballSprite() so hundreds of them stay cheap.

export type SportColors = { ink: string; paper: string; court: string; turf: string; spark: string; ball: string; ballLight: string; ballDark: string };
const TAU = Math.PI * 2;

// hex helpers: mix two colours (t 0..1), so one brand token gives a lit side and a shaded side
function hex(c: string) { const m = c.trim().replace("#", ""); const v = m.length === 3 ? m.split("").map((x) => x + x).join("") : m.slice(0, 6); return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) || 0); }
export function mix(a: string, b: string, t: number) { const A = hex(a), B = hex(b); return `rgb(${A.map((x, i) => Math.round(x + (B[i] - x) * t)).join(",")})`; }
const rgba = (c: string, a: number) => { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; };

// 26 holes (an indoor ball) spread evenly over the sphere
const HOLES = Array.from({ length: 26 }, (_, i) => [Math.asin(1 - (2 * (i + 0.5)) / 26), i * 2.39996] as const);

/** A pickleball at radius r (origin at its centre). spin turns it about a tilted axis. */
export function drawBall(c: CanvasRenderingContext2D, r: number, spin: number, k: SportColors, tennis = false) {
  const body = c.createRadialGradient(-r * 0.38, -r * 0.42, r * 0.05, -r * 0.1, -r * 0.1, r * 1.15);
  body.addColorStop(0, k.ballLight); body.addColorStop(0.45, k.ball); body.addColorStop(0.92, k.ballDark); body.addColorStop(1, mix(k.ballDark, "#000000", 0.35));
  c.fillStyle = body; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
  if (tennis) {
    c.rotate(spin); c.strokeStyle = rgba(k.paper, 0.9); c.lineWidth = Math.max(0.8, r * 0.1);
    c.beginPath(); c.arc(-r * 1.25, 0, r * 0.9, -1, 1); c.stroke(); c.beginPath(); c.arc(r * 1.25, 0, r * 0.9, Math.PI - 1, Math.PI + 1); c.stroke();
  } else if (r >= 2.5) {
    const hole = mix(k.ballDark, "#1a2a10", 0.35), lip = mix(k.ballLight, "#ffffff", 0.35);
    for (const [lat, lon] of HOLES) {
      const l = lon + spin, z = Math.cos(lat) * Math.cos(l);
      if (z < 0.08) continue;
      const px = Math.cos(lat) * Math.sin(l) * r, py = Math.sin(lat) * r * 0.98, ang = Math.atan2(py, px);
      const hr = r * 0.1, rx = hr * Math.max(0.18, z);
      c.globalAlpha = Math.min(0.85, 0.2 + z * 0.8);
      c.fillStyle = hole; c.beginPath(); c.ellipse(px, py, rx, hr, ang, 0, TAU); c.fill();
      if (r > 6) { c.strokeStyle = lip; c.lineWidth = Math.max(0.5, r * 0.025); c.beginPath(); c.ellipse(px, py, rx, hr, ang, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke(); }
    }
    c.globalAlpha = 1;
  }
  // terminator shade and rim light
  const shade = c.createRadialGradient(r * 0.45, r * 0.5, r * 0.2, 0, 0, r * 1.05);
  shade.addColorStop(0, "rgba(0,0,0,0.0)"); shade.addColorStop(0.7, "rgba(0,0,0,0.08)"); shade.addColorStop(1, "rgba(0,0,0,0.28)");
  c.fillStyle = shade; c.fillRect(-r, -r, r * 2, r * 2);
  c.restore();
  const spec = c.createRadialGradient(-r * 0.4, -r * 0.45, 0, -r * 0.4, -r * 0.45, r * 0.45);
  spec.addColorStop(0, "rgba(255,255,255,0.6)"); spec.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = spec; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
}

// ball sprites: radius rounded to 0.5 px, 16 spin steps, drawn once at device resolution
const sprites = new Map<string, HTMLCanvasElement>();
let spriteKey = "";
export function ballSprite(r: number, spin: number, k: SportColors, dpr: number, tennis = false) {
  const key = `${k.ball}${k.ballLight}${k.ballDark}${dpr}${tennis}`;
  if (key !== spriteKey) { sprites.clear(); spriteKey = key; }
  const rr = Math.max(1, Math.round(r * 2) / 2), step = ((Math.round((spin / TAU) * 16) % 16) + 16) % 16, id = `${rr}|${step}`;
  let s = sprites.get(id);
  if (!s) {
    s = document.createElement("canvas");
    const px = Math.ceil((rr * 2 + 2) * dpr); s.width = px; s.height = px;
    const c = s.getContext("2d")!; c.scale(dpr, dpr); c.translate(rr + 1, rr + 1);
    drawBall(c, rr, (step / 16) * TAU, k, tennis);
    if (sprites.size > 900) sprites.clear();
    sprites.set(id, s);
  }
  return { img: s, size: rr * 2 + 2 };
}
export function putBall(c: CanvasRenderingContext2D, x: number, y: number, r: number, spin: number, k: SportColors, dpr: number, tennis = false) {
  const { img, size } = ballSprite(r, spin, k, dpr, tennis);
  c.drawImage(img, x - size / 2, y - size / 2, size, size);
}

/** A soft contact shadow on the floor under an object. */
export function floorShadow(c: CanvasRenderingContext2D, x: number, y: number, w: number, lift = 0, strength = 0.22) {
  const s = 1 / (1 + lift / 60), g = c.createRadialGradient(x, y, 0, x, y, w * s);
  g.addColorStop(0, `rgba(5,12,16,${strength * s})`); g.addColorStop(1, "rgba(5,12,16,0)");
  c.fillStyle = g; c.beginPath(); c.ellipse(x, y, w * s, w * 0.32 * s, 0, 0, TAU); c.fill();
}

let weave: CanvasPattern | null = null;
function carbon(c: CanvasRenderingContext2D) {
  if (weave) return weave;
  const t = document.createElement("canvas"); t.width = 8; t.height = 8;
  const g = t.getContext("2d")!;
  g.fillStyle = "rgba(255,255,255,0.035)"; g.fillRect(0, 0, 2, 2); g.fillRect(2, 2, 2, 2); g.fillRect(4, 4, 2, 2); g.fillRect(6, 6, 2, 2);
  g.fillStyle = "rgba(0,0,0,0.05)"; g.fillRect(2, 0, 2, 2); g.fillRect(6, 4, 2, 2); g.fillRect(0, 6, 2, 2); g.fillRect(4, 2, 2, 2);
  weave = c.createPattern(t, "repeat");
  return weave;
}

/** A pickleball paddle standing up, length L (origin at its centre): carbon face, edge guard, throat, wrapped grip. */
export function drawPaddle(c: CanvasRenderingContext2D, L: number, k: SportColors, tint: number) {
  const w = L * 0.46, h = L * 0.64, top = -L / 2, hw = L * 0.125, gripTop = top + h + L * 0.04;
  const face = [k.court, k.ink, k.turf][tint % 3];
  // grip: cylinder shading with an overlapping wrap
  const gg = c.createLinearGradient(-hw / 2, 0, hw / 2, 0);
  gg.addColorStop(0, "#0b0f12"); gg.addColorStop(0.35, "#3a4148"); gg.addColorStop(0.6, "#1d2329"); gg.addColorStop(1, "#07090b");
  c.fillStyle = gg; c.beginPath(); c.roundRect(-hw / 2, gripTop, hw, L / 2 - gripTop, [2, 2, hw * 0.3, hw * 0.3]); c.fill();
  c.strokeStyle = "rgba(255,255,255,0.12)"; c.lineWidth = Math.max(0.6, L * 0.006);
  for (let y = gripTop + 3; y < L / 2 - 4; y += L * 0.035) { c.beginPath(); c.moveTo(-hw / 2, y + L * 0.02); c.quadraticCurveTo(0, y + L * 0.012, hw / 2, y); c.stroke(); }
  c.fillStyle = "#050708"; c.beginPath(); c.roundRect(-hw * 0.58, L / 2 - L * 0.035, hw * 1.16, L * 0.035, L * 0.01); c.fill();
  // throat
  c.fillStyle = mix(face, "#000000", 0.35); c.beginPath(); c.moveTo(-w * 0.32, top + h - 2); c.lineTo(w * 0.32, top + h - 2); c.lineTo(hw * 0.5, gripTop + 2); c.lineTo(-hw * 0.5, gripTop + 2); c.closePath(); c.fill();
  // face
  const path = new Path2D(); path.roundRect(-w / 2, top, w, h, [w * 0.36, w * 0.36, w * 0.2, w * 0.2]);
  const fg = c.createLinearGradient(-w / 2, top, w / 2, top + h);
  fg.addColorStop(0, mix(face, "#ffffff", 0.22)); fg.addColorStop(0.5, face); fg.addColorStop(1, mix(face, "#000000", 0.35));
  c.fillStyle = fg; c.fill(path);
  c.save(); c.clip(path);
  c.fillStyle = carbon(c) ?? "transparent"; c.fillRect(-w / 2, top, w, h);
  // sheen band and a thin brand stripe
  const sh = c.createLinearGradient(-w / 2, top, w / 2, top + h * 0.6);
  sh.addColorStop(0.25, "rgba(255,255,255,0)"); sh.addColorStop(0.4, "rgba(255,255,255,0.16)"); sh.addColorStop(0.55, "rgba(255,255,255,0)");
  c.fillStyle = sh; c.fillRect(-w / 2, top, w, h);
  c.fillStyle = rgba(k.spark, 0.85); c.save(); c.translate(0, top + h * 0.78); c.rotate(-0.25); c.fillRect(-w, -h * 0.018, w * 2, h * 0.036); c.restore();
  c.restore();
  // edge guard with a highlight
  c.lineWidth = Math.max(1.5, L * 0.03); c.strokeStyle = "#0a0d10"; c.stroke(path);
  c.lineWidth = Math.max(0.5, L * 0.006); c.strokeStyle = "rgba(255,255,255,0.28)"; c.save(); c.translate(-L * 0.004, -L * 0.004); c.stroke(path); c.restore();
  if (L > 50) { c.fillStyle = "rgba(255,255,255,0.6)"; c.font = `700 ${L * 0.045}px system-ui, Arial, sans-serif`; c.textAlign = "center"; c.fillText("EKOURT", 0, top + h * 0.42); }
}

/** A tennis racket (kept for other sports clients). */
export function drawRacket(c: CanvasRenderingContext2D, L: number, k: SportColors, tint: number) {
  const rx = L * 0.24, ry = L * 0.3, cy = -L / 2 + ry + 2, frame = [k.court, k.ink, k.turf][tint % 3];
  c.fillStyle = "#15191d"; c.beginPath(); c.roundRect(-L * 0.045, cy + ry + L * 0.12, L * 0.09, L * 0.3, L * 0.03); c.fill();
  c.strokeStyle = frame; c.lineWidth = Math.max(2, L * 0.032);
  c.beginPath(); c.moveTo(-rx * 0.45, cy + ry * 0.9); c.lineTo(-L * 0.04, cy + ry + L * 0.13); c.moveTo(rx * 0.45, cy + ry * 0.9); c.lineTo(L * 0.04, cy + ry + L * 0.13); c.stroke();
  c.save(); c.beginPath(); c.ellipse(0, cy, rx, ry, 0, 0, TAU); c.clip();
  c.strokeStyle = "rgba(235,240,235,0.7)"; c.lineWidth = 0.7;
  for (let x = -rx; x <= rx; x += L * 0.04) { c.beginPath(); c.moveTo(x, cy - ry); c.lineTo(x, cy + ry); c.stroke(); }
  for (let y = cy - ry; y <= cy + ry; y += L * 0.04) { c.beginPath(); c.moveTo(-rx, y); c.lineTo(rx, y); c.stroke(); }
  c.restore();
  const fg = c.createLinearGradient(-rx, cy - ry, rx, cy + ry); fg.addColorStop(0, mix(frame, "#ffffff", 0.3)); fg.addColorStop(1, mix(frame, "#000000", 0.3));
  c.strokeStyle = fg; c.lineWidth = Math.max(2.5, L * 0.042); c.beginPath(); c.ellipse(0, cy, rx, ry, 0, 0, TAU); c.stroke();
}

// The brand logo printed on shirts (Kriv, 29 Nov 2026: "use it for all content and website and branding"). Loaded once per src.
const prints = new Map<string, HTMLImageElement>();
export function loadPrint(src: string, onReady?: () => void) {
  let img = prints.get(src);
  if (!img) { img = new Image(); img.decoding = "async"; img.src = src; prints.set(src, img); }
  if (!img.complete && onReady) img.addEventListener("load", () => onReady(), { once: true });
  return img;
}

// Sublimation print (Kriv, 29 Nov 2026: "make the merch more realistic like a sublimation shirt"): the whole garment is the
// design, dyed into the fabric edge to edge. Three EKOURT colourways from the logo: Volt (electric blue, lime slashes), Night
// (ink, blue and lime) and Lime (lime, blue slashes). Speed slashes like the logo's E, a halftone fade, the ball's swoosh,
// and a fine mesh so it reads as performance fabric.
const SUB = [
  { a: "#0a3c9e", b: "#0a6cf5", slash: ["#c6f51a", "#7fc0ff", "#ffffff"], dot: "#06296e", swoosh: "#c6f51a", trim: "#c6f51a" },
  { a: "#0b1216", b: "#16303f", slash: ["#0a6cf5", "#c6f51a", "#2f8bff"], dot: "#0a6cf5", swoosh: "#c6f51a", trim: "#0a6cf5" },
  { a: "#a9d812", b: "#d8f84a", slash: ["#0a6cf5", "#0548b8", "#ffffff"], dot: "#7fa40c", swoosh: "#0a6cf5", trim: "#0a6cf5" },
] as const;
function sublimate(c: CanvasRenderingContext2D, S: number, tint: number) {
  const d = SUB[tint % 3];
  const g = c.createLinearGradient(-0.5 * S, -0.5 * S, 0.5 * S, 0.5 * S);
  g.addColorStop(0, d.a); g.addColorStop(1, d.b);
  c.fillStyle = g; c.fillRect(-0.6 * S, -0.6 * S, 1.2 * S, 1.2 * S);
  // halftone fade from the lower right
  c.fillStyle = d.dot;
  const step = S * 0.035;
  for (let y = -0.55 * S; y < 0.55 * S; y += step) for (let x = -0.55 * S; x < 0.55 * S; x += step) {
    const t = Math.max(0, (x + y) / S + 0.1); if (t <= 0.02) continue;
    c.globalAlpha = 0.5; c.beginPath(); c.arc(x + ((y / step) % 2 ? step / 2 : 0), y, Math.min(step * 0.48, step * 0.6 * t), 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = 1;
  // speed slashes across the chest, like the streaks on the logo's E
  const slash = (y: number, len: number, w: number, col: string, a: number) => { // tapered and rising to the right, like the E's streaks
    c.globalAlpha = a; c.fillStyle = col; c.beginPath();
    c.moveTo(-0.6 * S, (y + 0.24) * S); c.lineTo((-0.6 + len) * S, y * S); c.lineTo((-0.6 + len) * S, (y + w * 0.3) * S); c.lineTo(-0.6 * S, (y + 0.24 + w) * S);
    c.closePath(); c.fill(); };
  slash(-0.3, 1.15, 0.09, d.slash[0], 0.92); slash(-0.14, 0.95, 0.06, d.slash[1], 0.75); slash(-0.02, 0.7, 0.04, d.slash[2], 0.5);
  slash(0.2, 1.0, 0.07, d.slash[1], 0.45);
  // the ball's swoosh sweeping round the hem
  c.globalAlpha = 0.85; c.strokeStyle = d.swoosh; c.lineCap = "round";
  c.lineWidth = S * 0.045; c.beginPath(); c.ellipse(0.12 * S, 0.5 * S, 0.5 * S, 0.17 * S, -0.18, Math.PI * 1.02, Math.PI * 1.75); c.stroke();
  c.lineWidth = S * 0.018; c.beginPath(); c.ellipse(0.12 * S, 0.47 * S, 0.44 * S, 0.12 * S, -0.18, Math.PI * 1.05, Math.PI * 1.7); c.stroke();
  c.globalAlpha = 1;
  // performance mesh
  c.fillStyle = "rgba(0,0,0,0.10)";
  const m = Math.max(2, S * 0.018);
  for (let y = -0.55 * S; y < 0.55 * S; y += m) for (let x = -0.55 * S; x < 0.55 * S; x += m) c.fillRect(x, y, Math.max(0.6, m * 0.35), Math.max(0.6, m * 0.35));
}

/** A shirt of width S (origin at its centre): a sublimated jersey (V-neck, mesh side panels, EK print) or a crew tee. */
export function drawShirt(c: CanvasRenderingContext2D, S: number, jersey: boolean, k: SportColors, tint: number, label: string, word: string, print?: HTMLImageElement | null, sub = false) {
  const base = sub ? SUB[tint % 3].a : [k.court, k.ink, k.turf][tint % 3];
  const p = (x: number, y: number) => [x * S, y * S] as const;
  const path = new Path2D();
  path.moveTo(...p(-0.16, -0.5));
  path.bezierCurveTo(...p(-0.24, -0.48), ...p(-0.32, -0.47), ...p(-0.36, -0.44)); // shoulder seam
  path.lineTo(...p(-0.53, -0.25));                                                // sleeve top
  path.quadraticCurveTo(...p(-0.48, -0.15), ...p(-0.4, -0.1));                      // sleeve hem
  path.lineTo(...p(-0.33, -0.19));                                                // underarm
  path.bezierCurveTo(...p(-0.32, 0.05), ...p(-0.34, 0.3), ...p(-0.32, 0.5));        // side, slight waist
  path.quadraticCurveTo(...p(0, 0.53), ...p(0.32, 0.5));                           // curved hem
  path.bezierCurveTo(...p(0.34, 0.3), ...p(0.32, 0.05), ...p(0.33, -0.19));
  path.lineTo(...p(0.4, -0.1));
  path.quadraticCurveTo(...p(0.48, -0.15), ...p(0.53, -0.25));
  path.lineTo(...p(0.36, -0.44));
  path.bezierCurveTo(...p(0.32, -0.47), ...p(0.24, -0.48), ...p(0.16, -0.5));
  if (jersey) path.lineTo(...p(0, -0.3)); else path.bezierCurveTo(...p(0.12, -0.4), ...p(-0.12, -0.4), ...p(-0.16, -0.5));
  path.closePath();
  c.fillStyle = base; c.fill(path);
  c.save(); c.clip(path);
  if (sub) sublimate(c, S, tint);
  // back of the neck seen through the collar
  c.fillStyle = mix(base, "#000000", 0.45); c.beginPath(); c.ellipse(0, -0.5 * S, 0.17 * S, jersey ? 0.08 * S : 0.06 * S, 0, 0, Math.PI); c.fill();
  if (sub) { // contrast side panels with piping, and sleeve cuffs
    const t = SUB[tint % 3].trim;
    for (const x0 of [-0.335, 0.285]) { c.fillStyle = "rgba(0,0,0,0.28)"; c.fillRect(x0 * S, -0.2 * S, 0.05 * S, 0.75 * S); c.fillStyle = t; c.fillRect((x0 + (x0 < 0 ? 0.05 : 0)) * S - 0.004 * S, -0.2 * S, 0.008 * S, 0.75 * S); }
    c.strokeStyle = t; c.lineWidth = S * 0.02;
    c.beginPath(); c.moveTo(-0.52 * S, -0.24 * S); c.lineTo(-0.41 * S, -0.115 * S); c.moveTo(0.52 * S, -0.24 * S); c.lineTo(0.41 * S, -0.115 * S); c.stroke();
  } else if (jersey) { // mesh side panels and sleeve trims in the accent colour
    const panel = (x: number) => { c.fillStyle = mix(k.spark, base, 0.62); c.fillRect(x * S, -0.2 * S, 0.05 * S, 0.75 * S); };
    panel(-0.34); panel(0.29);
    c.fillStyle = "rgba(0,0,0,0.12)";
    for (let y = -0.2 * S; y < 0.5 * S; y += Math.max(2, S * 0.025)) for (const x0 of [-0.34, 0.29]) for (let x = x0 * S; x < (x0 + 0.05) * S; x += Math.max(2, S * 0.025)) c.fillRect(x, y, 0.8, 0.8);
  }
  // fabric: lit from the left, shaded sides, soft folds
  const lg = c.createLinearGradient(-0.53 * S, 0, 0.53 * S, 0);
  lg.addColorStop(0, "rgba(0,0,0,0.30)"); lg.addColorStop(0.22, "rgba(255,255,255,0.10)"); lg.addColorStop(0.5, "rgba(255,255,255,0.04)"); lg.addColorStop(0.8, "rgba(0,0,0,0.12)"); lg.addColorStop(1, "rgba(0,0,0,0.34)");
  c.fillStyle = lg; c.fillRect(-0.6 * S, -0.6 * S, 1.2 * S, 1.2 * S);
  const vg = c.createLinearGradient(0, -0.5 * S, 0, 0.5 * S);
  vg.addColorStop(0, "rgba(255,255,255,0.08)"); vg.addColorStop(1, "rgba(0,0,0,0.18)");
  c.fillStyle = vg; c.fillRect(-0.6 * S, -0.6 * S, 1.2 * S, 1.2 * S);
  c.lineCap = "round";
  const fold = (pts: number[], a: number, wdt: number) => { c.strokeStyle = `rgba(0,0,0,${a})`; c.lineWidth = wdt * S; c.beginPath(); c.moveTo(pts[0] * S, pts[1] * S); c.quadraticCurveTo(pts[2] * S, pts[3] * S, pts[4] * S, pts[5] * S); c.stroke(); };
  fold([-0.3, -0.16, -0.2, -0.05, -0.12, 0.02], 0.10, 0.05); fold([0.3, -0.16, 0.22, -0.02, 0.1, 0.06], 0.08, 0.05);
  fold([-0.2, 0.32, -0.05, 0.38, 0.12, 0.33], 0.07, 0.04); fold([0.05, 0.05, 0.1, 0.2, 0.06, 0.4], 0.05, 0.03);
  c.strokeStyle = "rgba(255,255,255,0.08)"; c.lineWidth = 0.02 * S; c.beginPath(); c.moveTo(-0.24 * S, -0.1 * S); c.quadraticCurveTo(-0.16 * S, 0.1 * S, -0.22 * S, 0.3 * S); c.stroke();
  // hems: sleeves and bottom stitched lines
  c.strokeStyle = "rgba(0,0,0,0.22)"; c.lineWidth = Math.max(0.6, S * 0.008); c.setLineDash([S * 0.015, S * 0.012]);
  c.beginPath(); c.moveTo(-0.32 * S, 0.46 * S); c.quadraticCurveTo(0, 0.49 * S, 0.32 * S, 0.46 * S); c.stroke();
  c.beginPath(); c.moveTo(-0.5 * S, -0.22 * S); c.lineTo(-0.42 * S, -0.13 * S); c.moveTo(0.5 * S, -0.22 * S); c.lineTo(0.42 * S, -0.13 * S); c.stroke();
  c.setLineDash([]);
  c.restore();
  // ribbed collar
  c.strokeStyle = sub ? SUB[tint % 3].trim : jersey ? mix(k.spark, base, 0.45) : mix(base, "#000000", 0.25); c.lineWidth = Math.max(1, S * 0.03);
  c.beginPath(); c.moveTo(-0.16 * S, -0.5 * S);
  if (jersey) { c.lineTo(0, -0.3 * S); c.lineTo(0.16 * S, -0.5 * S); } else c.bezierCurveTo(-0.12 * S, -0.4 * S, 0.12 * S, -0.4 * S, 0.16 * S, -0.5 * S);
  c.stroke();
  // print, slightly faded like ink in fabric
  if (print && print.complete && print.naturalWidth) { // the real logo as a slightly soft print
    const w = S * (sub ? 0.36 : jersey ? 0.44 : 0.5), h = (w * print.naturalHeight) / print.naturalWidth;
    const py = sub ? -0.17 * S : (jersey ? 0.02 : -0.12) * S;
    if (sub) { c.save(); c.shadowColor = "rgba(0,0,0,0.35)"; c.shadowBlur = S * 0.02; }
    c.globalAlpha *= 0.94; c.drawImage(print, -w / 2, py - h / 2, w, h);
    if (sub) c.restore(); else c.globalAlpha /= 0.94;
    return;
  }
  c.fillStyle = "rgba(255,255,255,0.78)"; c.textAlign = "center"; c.textBaseline = "middle";
  if (jersey) { c.font = `800 ${S * 0.15}px system-ui, Arial, sans-serif`; c.fillText(label, 0, 0.02 * S); c.fillStyle = "rgba(255,255,255,0.45)"; c.font = `700 ${S * 0.045}px system-ui, Arial, sans-serif`; c.fillText(word, 0, 0.13 * S); }
  else { c.font = `800 ${S * 0.085}px system-ui, Arial, sans-serif`; c.fillText(word, -0.1 * S, -0.2 * S, 0.3 * S); }
}


// Shirts are heavy to draw (sublimation dots, mesh, folds), so moving layers draw each one once into a cached image and then
// only move it (Kriv, 29 Nov 2026: "the shirts feel laggy"). Size is rounded to 4 px; the cache refreshes when the print loads.
const shirtCache = new Map<string, { img: HTMLCanvasElement; size: number }>();
export function drawShirtCached(c: CanvasRenderingContext2D, S: number, jersey: boolean, k: SportColors, tint: number, label: string, word: string, print?: HTMLImageElement | null, sub = false) {
  const dpr = Math.min(2, typeof devicePixelRatio === "number" ? devicePixelRatio : 1);
  const SS = Math.max(8, Math.round(S / 4) * 4), ready = !!(print && print.complete && print.naturalWidth);
  const key = [SS, jersey, tint % 3, sub, ready, dpr, k.court, k.ink, k.turf, k.spark].join("|");
  let hit = shirtCache.get(key);
  if (!hit) {
    const size = SS * 1.25, img = document.createElement("canvas");
    img.width = Math.ceil(size * dpr); img.height = Math.ceil(size * dpr);
    const g = img.getContext("2d")!; g.scale(dpr, dpr); g.translate(size / 2, size / 2);
    drawShirt(g, SS, jersey, k, tint, label, word, ready ? print : null, sub);
    if (shirtCache.size > 120) shirtCache.clear();
    shirtCache.set(key, (hit = { img, size }));
  }
  const scale = S / SS, d = hit.size * scale;
  c.drawImage(hit.img, -d / 2, -d / 2, d, d);
}
