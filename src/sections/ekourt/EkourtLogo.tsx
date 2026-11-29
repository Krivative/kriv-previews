import { PhLogoPlay, type LogoPlay } from "@/sections/PhLogoPlay";
import { EK_LOGO } from "./ekourt-logo-vector";
import s from "./ekourt.module.css";

// EKOURT's official logo as vectors (traced from Kriv's PNG, 29 Nov 2026), split into E, K, "urt" and the ball so the footer
// logo can play: the pieces bob, lean away or get thrown, and the ball (last piece) spins. Gradients are defined once.
const { W, H, defs, parts } = EK_LOGO;

const piece = (i: number) => {
  const [x, y, w, h] = parts[i].box;
  return <svg viewBox={`${x} ${y} ${w} ${h}`} width="100%" height="100%" aria-hidden="true" dangerouslySetInnerHTML={{ __html: parts[i].body }} />;
};
const place = parts.map(({ box: [x, y, w, h] }) => ({ position: "absolute" as const, left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`, width: `${(w / W) * 100}%`, height: `${(h / H) * 100}%` }));

export function EkourtLogoPlay({ mode, hint }: { mode: LogoPlay; hint?: string }) {
  return <>
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: defs }} />
    <PhLogoPlay mode={mode} parts={parts.map((_, i) => piece(i))} partStyles={place} className={s.logoPlay} lastClass={s.logoBall} hint={hint} label="EKOURT Pickleball" />
  </>;
}

/** The whole logo as one vector (headers, cards). */
export function EkourtLogo({ className, title = "EKOURT Pickleball" }: { className?: string; title?: string }) {
  return <svg className={className} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title}
    dangerouslySetInnerHTML={{ __html: defs + parts.map((p) => p.body).join("") }} />;
}
