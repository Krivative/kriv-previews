import Image from "next/image";
import { PhLogoPlay } from "@/sections/PhLogoPlay";
import { PhMarquee } from "@/sections/PhMarquee";
import { ShirtArt, SportsFx } from "@/sections/SportsArsenal";
import { SportsLayer } from "@/sections/SportsLayer";
import { sportHint, type SportKit } from "@/sections/sports-fx";
import { EK_FX_CANDIDATES, EK_FX_CANDIDATES_5, EK_SECTIONS, type EkSection, type EkourtFx } from "./ekourt-fx";
import s from "./ekourt.module.css";

// EKOURT concept site for the randomizer. Facts only from EKOURT itself and the brief: 4 indoor courts in Lapu-Lapu City,
// soft opening 28 Nov 2026, the sign's tagline, the booking demo KRIV built (pickleball.kriv.agency). Hours, prices and
// merch are not confirmed, so the page says so instead of inventing them.
const FACTS = ["4 indoor courts", "Lapu-Lapu City, Cebu", "Soft opening 28 Nov 2026", "Book a court online", "Drive your Energy. Own your Balance"];
const BOOKING = "https://pickleball.kriv.agency";
// EKOURT's official logo (Kriv, 29 Nov 2026), also printed on the merch. Brand pack: KRIV Brain outputs/ekourt/brand/.
const PRINT = "/for/ekourt/logo-print.png";
const MAP = "https://www.google.com/maps/search/?api=1&query=10.3321311%2C123.9829649";

function Bg({ fx, at, kit }: { fx: EkourtFx; at: EkSection; kit: SportKit }) {
  const seed = fx.seed * 10 + EK_SECTIONS.indexOf(at);
  // generation 5: one calm, realistic layer, no hint chip (discovered, not announced)
  if (fx.layers) return <SportsFx kind={fx.layers[at]} kit={kit} seed={seed} label="EK" word="EKOURT" print={PRINT} className={s.layer} />;
  const roll = fx.rolls[at];
  return <>
    <SportsLayer {...roll} kit={kit} seed={seed} label="EK" word="EKOURT" print={PRINT} className={s.layer} />
    <span className={s.hint} aria-hidden="true">{sportHint(roll, kit)}</span>
  </>;
}

const Shirt = ({ jersey }: { jersey: boolean }) => <ShirtArt jersey={jersey} tint={jersey ? 0 : 2} print={PRINT} className={s.shirt} />;

export function EkourtSite({ fx, review, kit = "pickleball" }: { fx: EkourtFx; review: boolean; kit?: SportKit }) {
  return <div className={s.page} data-palette={fx.palette} data-gen={fx.gen}>
    <p className={s.banner}>Website concept by KRIV for EKOURT Pickleball · not the live booking system · hours and prices to confirm</p>
    <header className={s.top}>
      <a href="#top" className={s.brand}><Image src="/for/ekourt/logo.png" alt="EKOURT Pickleball" width={2000} height={584} sizes="220px" priority /></a>
      <nav aria-label="Main"><a href="#courts">Courts</a><a href="#visit">Visit</a><a className={s.pill} href="#booking">Book a court</a></nav>
    </header>

    <main id="top">
      <section className={s.hero} data-sport data-side={fx.heroSide} aria-labelledby="ek-title">
        {/* EKOURT's own footage (clip 233540): doubles in play, ball in the air, every court busy. The earlier wide venue photo (court.jpg) is kept for later sections. */}
        <Image className={s.heroPhoto} src="/for/ekourt/hero-play.jpg" alt="Players mid-rally on the EKOURT indoor courts" fill priority sizes="100vw" />
        <Bg fx={fx} kit={kit} at="hero" />
        <div className={s.heroCopy}>
          <p className={s.kicker}>Indoor pickleball · Lapu-Lapu City</p>
          <h1 id="ek-title">Play at <em>EKOURT.</em></h1>
          <p>Four indoor courts under one roof. Soft opening 28 November 2026. Bring your paddle and your crew.</p>
          <div className={s.actions}><a className={s.pill} href="#booking">See how booking works</a><a className={s.ghost} href="#visit">Plan a visit</a></div>
        </div>
      </section>
      <PhMarquee items={FACTS} label="EKOURT at a glance" seconds={36} />

      <section className={s.band} id="courts" data-sport data-tone="paper" aria-labelledby="courts-title">
        <Bg fx={fx} kit={kit} at="courts" />
        <div className={s.inner}>
          <p className={s.kicker}>The courts</p>
          <h2 id="courts-title">Four courts. Blue, green, indoors.</h2>
          <p className={s.lead}>Every court is indoors with a blue playing area and green surround, so the weather never cancels a game.</p>
          <ol className={s.courts}>
            {[1, 2, 3, 4].map((n) => <li key={n}><span className={s.court} aria-hidden="true" /><strong>Court {n}</strong><small>Indoor</small></li>)}
          </ol>
        </div>
      </section>

      <section className={s.band} id="booking" data-sport data-tone="ink" aria-labelledby="booking-title">
        <Bg fx={fx} kit={kit} at="booking" />
        <div className={s.inner}>
          <p className={s.kicker}>Court bookings</p>
          <h2 id="booking-title">When are we playing?</h2>
          <ol className={s.steps}>
            <li><strong>Pick a day</strong><span>Today, tomorrow or any date ahead.</span></li>
            <li><strong>Tap an open hour</strong><span>Each court books in one-hour slots.</span></li>
            <li><strong>Pay or hold</strong><span>Members can hold a slot for an hour and pay later.</span></li>
            <li><strong>Join the waitlist</strong><span>Get the slot when someone cancels.</span></li>
          </ol>
          <a className={s.pill} href={BOOKING} target="_blank" rel="noopener">Try the booking demo</a>
        </div>
      </section>

      {fx.marquee === "two" && <PhMarquee items={["Jerseys", "Court tees", "Paddles", "Balls", "Bring your crew"]} tone="big" reverse seconds={44} />}

      <section className={s.band} id="merch" data-sport data-tone="turf" aria-labelledby="merch-title">
        <Bg fx={fx} kit={kit} at="merch" />
        <div className={s.inner}>
          <p className={s.kicker}>Merch</p>
          <h2 id="merch-title">Wear the court.</h2>
          <p className={s.lead}>Jerseys and tees in EKOURT blue and green are being designed. Concept drawings only, not on sale yet.</p>
          <div className={s.merch}>
            <figure><Shirt jersey /><figcaption>Match jersey · concept</figcaption></figure>
            <figure><Shirt jersey={false} /><figcaption>Court tee · concept</figcaption></figure>
          </div>
        </div>
      </section>

      <section className={s.band} id="visit" data-sport data-tone="paper" aria-labelledby="visit-title">
        <Bg fx={fx} kit={kit} at="visit" />
        <div className={`${s.inner} ${s.visit}`}>
          <div>
            <p className={s.kicker}>Plan your visit</p>
            <h2 id="visit-title">See you on court.</h2>
            <ul className={s.facts}>
              <li><strong>Where</strong><span>Lapu-Lapu City, Cebu</span></li>
              <li><strong>Courts</strong><span>4 indoor pickleball courts</span></li>
              <li><strong>Hours</strong><span>To confirm with EKOURT</span></li>
            </ul>
            <a className={s.ghostDark} href={MAP} target="_blank" rel="noopener">Open in Google Maps</a>
          </div>
          <Image className={s.signPhoto} src="/for/ekourt/sign.jpg" alt="The EKOURT Pickleball sign above the blue and green indoor courts" width={720} height={1280} sizes="(min-width: 800px) 360px, 90vw" />
        </div>
      </section>
    </main>

    <footer className={s.footer} data-sport>
      <Bg fx={fx} kit={kit} at="footer" />
      <PhLogoPlay mode={fx.footer} letters={["E", "K", "O", "U", "R", "T"]} className={s.play} lastClass={s.playLast} spin={false}
        hint={fx.footer === "drag" ? "Pick up a letter and throw it" : fx.footer === "wave" ? "Make waves · click to splash" : "Push the letters around"} />
      <p className={s.small}>Drive your Energy. Own your Balance. · Website concept by KRIV Agency</p>
    </footer>

    {review && <details className={s.seedBar} aria-label="Randomizer seed">
      <summary><strong>fx {fx.seed}</strong> {fx.palette} · hero {fx.heroSide} · footer {fx.footer}</summary>
      <span>{EK_SECTIONS.map((x) => `${x}: ${fx.layers ? fx.layers[x] : `${fx.rolls[x].objects}/${fx.rolls[x].motion}/${fx.rolls[x].touch}`}`).join(" · ")}</span>
      <nav>{[...EK_FX_CANDIDATES_5, ...EK_FX_CANDIDATES].map((n) => <a key={n} href={`?fx=${n}`}>{n}</a>)}<a href={`?fx=${fx.seed + 1}`}>next</a></nav>
    </details>}
  </div>;
}
