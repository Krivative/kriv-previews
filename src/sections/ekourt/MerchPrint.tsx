// The merch band's background (Kriv, 29 Nov 2026: "on the BG the mascot sporting full gear"): Agila, EKOURT's eagle mascot,
// in the full kit on a sublimation-print scene with the EKOURT logo (Magnific, approved; the shoes' look-alike swoosh painted
// out). A still image, so it costs nothing per frame under the moving shirts. The earlier drawn print stays as
// public/ekourt/merch-print.jpg (source: KRIV Brain outputs/ekourt/brand/merch-print.svg).
import Image from "next/image";

export function MerchPrint() {
  return <Image src="/for/ekourt/merch/merch-bg.jpg" alt="" fill sizes="100vw" aria-hidden="true"
    style={{ objectFit: "cover", objectPosition: "72% 40%", zIndex: 0, pointerEvents: "none" }} />;
}
