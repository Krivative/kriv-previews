// Pickleball courts drawn to the USA Pickleball layout (Kriv, 29 Nov 2026: "the court images should be like this, the current
// one lacks a line down the middle of each side but not crossing the kitchen"). Court 20 x 44 ft; the non-volley zone (kitchen)
// is 7 ft each side of the net; a centre line splits each service side from the baseline to the kitchen line only.
// Colours from EKOURT's courts: dark blue service boxes, light blue kitchen, green surround, white lines.
import type { CSSProperties } from "react";

const SERVICE = "#1f4fa3", KITCHEN = "#3b8fe3", SURROUND = "#2c7a43", LINE = "#f5f8fb";
const L = 44, W = 20, K = 7, LW = 0.22; // feet; line width drawn a little heavier than 2 in so it reads small

/** One court, landscape (length along x), with a margin of surround. Origin at the court's top-left corner. */
function Court({ x = 0, y = 0, rotate = 0, shadow = true, posts = true }: { x?: number; y?: number; rotate?: number; shadow?: boolean; posts?: boolean }) {
  const mid = L / 2;
  return <g transform={`translate(${x} ${y}) rotate(${rotate} ${mid} ${W / 2})`}>
    <rect x={0} y={0} width={mid - K} height={W} fill={SERVICE} />
    <rect x={mid + K} y={0} width={mid - K} height={W} fill={SERVICE} />
    <rect x={mid - K} y={0} width={K * 2} height={W} fill={KITCHEN} />
    <g stroke={LINE} strokeWidth={LW} fill="none">
      <rect x={0} y={0} width={L} height={W} />
      <line x1={mid - K} y1={0} x2={mid - K} y2={W} />
      <line x1={mid + K} y1={0} x2={mid + K} y2={W} />
      <line x1={0} y1={W / 2} x2={mid - K} y2={W / 2} />
      <line x1={mid + K} y1={W / 2} x2={L} y2={W / 2} />
    </g>
    {shadow && <line x1={mid + 0.5} y1={-1} x2={mid + 0.9} y2={W + 1} stroke="#0008" strokeWidth={0.7} />}
    <line x1={mid} y1={-1} x2={mid} y2={W + 1} stroke="#dfe6ee" strokeWidth={0.35} />
    {posts && <><rect x={mid - 0.45} y={-1.6} width={0.9} height={0.9} fill="#dfe6ee" /><rect x={mid - 0.45} y={W + 0.7} width={0.9} height={0.9} fill="#dfe6ee" /></>}
  </g>;
}

/** The court card picture (Court 1–4 cards). */
export function CourtCard({ className }: { className?: string }) {
  return <svg className={className} viewBox="-3 -3 50 26" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    <rect x={-3} y={-3} width={50} height={26} fill={SURROUND} />
    <Court shadow={false} />
  </svg>;
}

export const EK_COURT_BGS = ["acrylic", "aerial", "blueprint", "lights"] as const;
export type CourtBg = (typeof EK_COURT_BGS)[number];

const fill: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none" };

/** Backgrounds for the courts band. "acrylic" is the CSS court surface already on the band (no extra layer). */
export function CourtsBackdrop({ variant }: { variant: CourtBg }) {
  if (variant === "aerial") return <svg style={fill} viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {/* a drone's view of the hall: courts at an angle on the green floor, lit from the roof */}
    <defs>
      <filter id="ekGrass"><feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="2" seed="4" /><feColorMatrix values="0 0 0 0 0.12 0 0 0 0 0.36 0 0 0 0 0.2 0 0 0 .5 0" /><feComposite in2="SourceGraphic" operator="in" /></filter>
      <radialGradient id="ekRoof1" cx=".25" cy=".2" r=".55"><stop offset="0" stopColor="#fff" stopOpacity=".22" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
      <radialGradient id="ekRoof2" cx=".8" cy=".7" r=".5"><stop offset="0" stopColor="#fff" stopOpacity=".14" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
      <linearGradient id="ekRead" x1="0" x2="1"><stop offset="0" stopColor="#081a12" stopOpacity=".72" /><stop offset=".55" stopColor="#081a12" stopOpacity=".2" /><stop offset="1" stopColor="#081a12" stopOpacity="0" /></linearGradient>
    </defs>
    <rect width="160" height="90" fill={SURROUND} />
    <rect width="160" height="90" filter="url(#ekGrass)" />
    {/* three whole courts side by side at an angle, on the open right side (the copy sits left) */}
    <g transform="translate(104 46) rotate(-62) scale(.95) translate(-22 -36)">
      <Court x={0} y={0} /><Court x={0} y={26} /><Court x={0} y={52} />
    </g>
    <rect width="160" height="90" fill="url(#ekRoof1)" /><rect width="160" height="90" fill="url(#ekRoof2)" />
    <rect width="160" height="90" fill="url(#ekRead)" />
  </svg>;
  if (variant === "blueprint") return <svg style={fill} viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {/* the USA Pickleball court plan, with its measurements: sells "USAPA standard" in one look */}
    <defs>
      <pattern id="ekGrid" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M4 0H0V4" fill="none" stroke="#ffffff14" strokeWidth=".12" /></pattern>
      <pattern id="ekGrid5" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#ffffff26" strokeWidth=".18" /></pattern>
      <pattern id="ekHatch" width="1.2" height="1.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="1.2" stroke="#c6f51a" strokeOpacity=".35" strokeWidth=".25" /></pattern>
      <radialGradient id="ekBpLight" cx=".7" cy=".35" r=".7"><stop offset="0" stopColor="#2a62c9" stopOpacity=".55" /><stop offset="1" stopColor="#2a62c9" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width="160" height="90" fill="#0c2552" /><rect width="160" height="90" fill="url(#ekBpLight)" />
    <rect width="160" height="90" fill="url(#ekGrid)" /><rect width="160" height="90" fill="url(#ekGrid5)" />
    <g transform="translate(96 14) scale(1)" fill="none" stroke="#e8f1ff" strokeWidth=".18" fontFamily="'Courier New', monospace" fontSize="1.5">
      <rect x={L / 2 - K} y={0} width={K * 2} height={W} fill="url(#ekHatch)" stroke="none" />
      <rect x={0} y={0} width={L} height={W} />
      <line x1={L / 2 - K} y1={0} x2={L / 2 - K} y2={W} /><line x1={L / 2 + K} y1={0} x2={L / 2 + K} y2={W} />
      <line x1={0} y1={W / 2} x2={L / 2 - K} y2={W / 2} /><line x1={L / 2 + K} y1={W / 2} x2={L} y2={W / 2} />
      <line x1={L / 2} y1={-1.5} x2={L / 2} y2={W + 1.5} strokeDasharray=".8 .5" stroke="#c6f51a" />
      <g stroke="#9fc0ff" strokeWidth=".12">
        <line x1={0} y1={-3} x2={L} y2={-3} /><line x1={0} y1={-3.8} x2={0} y2={-2.2} /><line x1={L} y1={-3.8} x2={L} y2={-2.2} />
        <line x1={L + 3} y1={0} x2={L + 3} y2={W} /><line x1={L + 2.2} y1={0} x2={L + 3.8} y2={0} /><line x1={L + 2.2} y1={W} x2={L + 3.8} y2={W} />
        <line x1={L / 2 - K} y1={W + 3} x2={L / 2} y2={W + 3} />
      </g>
      <g fill="#cfe0ff" stroke="none">
        <text x={L / 2} y={-4.3} textAnchor="middle">44 FT</text>
        <text x={L + 4.4} y={W / 2} dominantBaseline="middle">20 FT</text>
        <text x={L / 2 - K / 2} y={W + 5.2} textAnchor="middle">7 FT NON-VOLLEY ZONE</text>
        <text x={L / 2 + 0.8} y={-1.9} fill="#c6f51a">NET 34 IN CENTRE · 36 IN POSTS</text>
        <text x={0} y={W + 8.5} fill="#ffffff99">USA PICKLEBALL STANDARD COURT · EKOURT COURTS 1–4</text>
      </g>
    </g>
  </svg>;
  if (variant === "lights") return <svg style={fill} viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {/* night session: the court in perspective under the hall lights, light cones and a soft floor shine */}
    <defs>
      <linearGradient id="ekNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#060b14" /><stop offset=".55" stopColor="#0b1a2e" /><stop offset="1" stopColor="#0a2318" /></linearGradient>
      <linearGradient id="ekCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff6d8" stopOpacity=".38" /><stop offset="1" stopColor="#fff6d8" stopOpacity="0" /></linearGradient>
      <radialGradient id="ekShine" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ffffff" stopOpacity=".22" /><stop offset="1" stopColor="#ffffff" stopOpacity="0" /></radialGradient>
      <filter id="ekSoft"><feGaussianBlur stdDeviation="1.4" /></filter>
    </defs>
    <rect width="160" height="90" fill="url(#ekNight)" />
    {/* the court on the floor, foreshortened: a flat court mapped onto a trapezoid with a matrix */}
    <g transform="translate(78 69) scale(1.45 .5) skewX(-22)">
      <rect x={-6} y={-5} width={L + 12} height={W + 10} fill={SURROUND} />
      <Court shadow={false} />
    </g>
    <g filter="url(#ekSoft)">
      {[70, 102, 134].map((x) => <polygon key={x} points={`${x - 1.5},0 ${x + 1.5},0 ${x + 13},70 ${x - 13},70`} fill="url(#ekCone)" />)}
    </g>
    {[70, 102, 134].map((x) => <g key={x}><circle cx={x} cy={1.6} r={1.4} fill="#fffbe8" /><ellipse cx={x} cy={62} rx={14} ry={3.2} fill="url(#ekShine)" /></g>)}
    <rect width="70" height="90" fill="#050b14" opacity=".55" />
  </svg>;
  return null;
}
