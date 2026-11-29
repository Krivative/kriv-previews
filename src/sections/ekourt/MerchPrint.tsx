// The merch band's background as a sublimation print (Kriv, 29 Nov 2026: "up the BG there too like more tailored for
// sublimation background that has the EKourt branding"): the band reads like a close-up of a sublimated jersey. Ink to
// electric-blue dye fade, big speed slashes like the logo's E, a halftone fade, the ball's lime swoosh, the EKOURT logo
// tiled at an angle like an all-over print, and a fine performance mesh. Pure SVG, still with reduced motion by nature.
import type { CSSProperties } from "react";

const fill: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none" };

export function MerchPrint() {
  return <svg style={fill} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="mpDye" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#070d12" /><stop offset=".45" stopColor="#0b2a63" /><stop offset="1" stopColor="#0a5fd8" /></linearGradient>
      <pattern id="mpLogo" width="420" height="150" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
        <image href="/for/ekourt/logo-print.png" x="10" y="20" width="330" height="96" opacity=".09" />
        <image href="/for/ekourt/logo-print.png" x="220" y="95" width="330" height="96" opacity=".05" />
      </pattern>
      <pattern id="mpDots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="6" fill="#0a6cf5" /></pattern>
      <linearGradient id="mpDotFade" x1="1" y1="1" x2=".35" y2=".2"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      <mask id="mpDotMask"><rect width="1600" height="900" fill="url(#mpDotFade)" /></mask>
      <pattern id="mpMesh" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="2" height="2" fill="#000" opacity=".22" /><rect x="3" y="3" width="2" height="2" fill="#fff" opacity=".04" /></pattern>
      <linearGradient id="mpRead" x1="0" x2="1"><stop offset="0" stopColor="#05090d" stopOpacity=".75" /><stop offset=".5" stopColor="#05090d" stopOpacity=".25" /><stop offset="1" stopColor="#05090d" stopOpacity="0" /></linearGradient>
      <radialGradient id="mpSheen" cx=".72" cy=".25" r=".5"><stop offset="0" stopColor="#fff" stopOpacity=".16" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width="1600" height="900" fill="url(#mpDye)" />
    <rect width="1600" height="900" fill="url(#mpDots)" mask="url(#mpDotMask)" />
    <rect width="1600" height="900" fill="url(#mpLogo)" />
    {/* speed slashes, like the streaks on the logo's E */}
    <g>
      <path d="M-40 520 L1300 250 L1300 268 L-40 600 Z" fill="#c6f51a" opacity=".85" />
      <path d="M-40 610 L1050 395 L1050 406 L-40 660 Z" fill="#2f8bff" opacity=".75" />
      <path d="M-40 690 L820 530 L820 537 L-40 720 Z" fill="#ffffff" opacity=".35" />
      <path d="M300 140 L1700 -120 L1700 -100 L300 190 Z" fill="#0a6cf5" opacity=".55" />
    </g>
    {/* the ball's swoosh */}
    <g fill="none" stroke="#c6f51a" strokeLinecap="round">
      <path d="M720 880 C 980 700, 1320 640, 1640 700" strokeWidth="34" opacity=".8" />
      <path d="M800 905 C 1040 760, 1330 715, 1640 760" strokeWidth="12" opacity=".55" />
    </g>
    <rect width="1600" height="900" fill="url(#mpSheen)" />
    <rect width="1600" height="900" fill="url(#mpMesh)" />
    <rect width="1600" height="900" fill="url(#mpRead)" />
  </svg>;
}
