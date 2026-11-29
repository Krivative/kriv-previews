// The merch band's background as a sublimation print (Kriv, 29 Nov 2026: "up the BG there too like more tailored for
// sublimation background that has the EKourt branding"): ink to electric-blue dye fade, speed slashes like the logo's E, a
// halftone fade, the ball's lime swoosh, the EKOURT logo tiled at an angle, and a fine performance mesh.
// It is a pre-rendered image (public/ekourt/merch-print.jpg): drawn live as SVG under the moving shirts it dropped the page
// to 6 fps, because the browser repainted the mask, mesh and logo tiles every frame (Kriv: "the shirts feel laggy").
// The source SVG and the render script live in KRIV Brain outputs/ekourt/brand/ (merch-print.svg).
import Image from "next/image";

export function MerchPrint() {
  return <Image src="/for/ekourt/merch-print.jpg" alt="" fill sizes="100vw" aria-hidden="true"
    style={{ objectFit: "cover", objectPosition: "60% 50%", zIndex: 0, pointerEvents: "none" }} />;
}
