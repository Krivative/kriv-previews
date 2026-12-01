import Image from "next/image";
import { PhMarquee } from "@/sections/PhMarquee";
import { SportsFx } from "@/sections/SportsArsenal";
import { SportsLayer } from "@/sections/SportsLayer";
import { sportHint, type SportKit } from "@/sections/sports-fx";
import { EkourtBooking } from "./EkourtBooking";
import { CourtCard, CourtsBackdrop } from "./CourtArt";
import { MerchPrint } from "./MerchPrint";
import { EkourtLogoPlay } from "./EkourtLogo";
import { EK_FX_CANDIDATES, EK_FX_CANDIDATES_5, EK_SECTIONS, type EkExtra, type EkSection, type EkourtFx } from "./ekourt-fx";
import s from "./ekourt.module.css";

// EKOURT concept site for the randomizer. Facts from EKOURT itself: www.ekourt.co (four covered courts, indoor acrylic surface,
// 8am–12am daily, weekday ₱450 until 4pm / ₱500 after, weekend ₱500 / ₱550, address, desk phone, FAQ), the sign's tagline,
// the soft opening date, and Kriv's word (29 Nov 2026): USAPA standard courts (confirmed), and highlight reels as a perk you
// get only at courts partnered with KRIV (EKOURT is the pilot).
const FACTS = ["4 USAPA standard courts", "Your own highlight reel, only here", "Indoor acrylic surface", "Open 8am–12am daily", "From ₱450 an hour", "Pusok, Lapu-Lapu City", "Drive your Energy. Own your Balance"];
const PHONE = "(0999) 222-1998";
const ADDRESS = "Mactan Economic Zone 1, M.L. Quezon National Highway, Pusok, Lapu-Lapu City, 6015 Cebu";
const FAQ = [
  ["Do I need previous pickleball experience?", "Not at all. EKOURT welcomes players of all experience levels, whether it's your first time holding a paddle or your hundredth game."],
  ["Can beginners play at EKOURT?", "Absolutely. Pickleball is easy to learn and enjoyable for players of different ages and skill levels."],
  ["Can I book a court in advance?", "Yes. Reserve your preferred schedule through the booking system, up to 12 months ahead."],
  ["Can I play with friends?", "Of course. Bring your friends, family or playing group and enjoy a game together."],
  ["What should I bring?", "Comfortable sportswear, appropriate footwear and your enthusiasm for the game."],
  ["Where is EKOURT located?", "In Pusok, Lapu-Lapu City, Cebu, Philippines: Mactan Economic Zone 1, along M.L. Quezon National Highway."],
] as const;
const EXPERIENCE = [["Casual play", "Relaxed games with friends and family."], ["Competitive play", "Challenge your skills and push yourself to improve."], ["First-time players", "Discover a new sport in a welcoming place."], ["Group sessions", "Bring your crew together for an active day on court."]] as const;
const REELS = [["reel-1", "From deep to dangerous"], ["reel-2", "Plant, turn, go"], ["reel-3", "Good rallies, great company"]] as const;
// EKOURT's official logo (Kriv, 29 Nov 2026), also printed on the merch. Brand pack: KRIV Brain outputs/ekourt/brand/.
const PRINT = "/for/ekourt/logo-print.png";
// Photoreal sublimated EKOURT merch with the Agila mascot (Magnific, approved by Kriv 29 Nov 2026), cut out on transparent
// backgrounds. The moving merch layers spin these; the cards show three of them. Masters: KRIV Brain outputs/ekourt/brand/merch/.
const SHIRTS = ["volt-tee", "night-jersey", "lime-tee", "volt-jersey", "night-tee", "lime-jersey"].map((n) => `/for/ekourt/merch/${n}-sm.webp`);
const CARDS = [["volt-tee", "Volt tee"], ["night-tee", "Night tee"], ["lime-jersey", "Lime match jersey"]] as const;
const MAP = "https://www.google.com/maps/search/?api=1&query=EKourt+Pickleball+Pusok+Lapu-Lapu+City";

function Bg({ fx, at, kit }: { fx: EkourtFx; at: EkSection | EkExtra; kit: SportKit }) {
  const seed = fx.seed * 10 + (EK_SECTIONS as readonly string[]).indexOf(at) + (at === "highlights" ? 7 : at === "experience" ? 8 : 0);
  if (at === "highlights" || at === "experience") return fx.extra ? <SportsFx kind={fx.extra[at]} kit={kit} seed={seed} print={PRINT} className={s.layer} /> : null;
  // generation 5: one calm, realistic layer, no hint chip (discovered, not announced)
  if (fx.layers) return <SportsFx kind={fx.layers[at]} kit={kit} seed={seed} label="EK" word="EKOURT" print={PRINT} sublimation shirtImages={SHIRTS} className={s.layer} />;
  const roll = fx.rolls[at];
  return <>
    <SportsLayer {...roll} kit={kit} seed={seed} label="EK" word="EKOURT" print={PRINT} className={s.layer} />
    <span className={s.hint} aria-hidden="true">{sportHint(roll, kit)}</span>
  </>;
}


export function EkourtSite({ fx, review, kit = "pickleball" }: { fx: EkourtFx; review: boolean; kit?: SportKit }) {
  return <div className={s.page} data-palette={fx.palette} data-gen={fx.gen}>
    <p className={s.banner}>Website concept by KRIV for EKOURT Pickleball · bookings here are a demo and stay in your browser</p>
    <header className={s.top}>
      <a href="#top" className={s.brand}><Image src="/for/ekourt/logo.png" alt="EKOURT Pickleball" width={2000} height={584} sizes="220px" priority /></a>
      <nav aria-label="Main"><a href="#courts">Courts</a><a href="#highlights">Highlights</a><a href="#experience">Experience</a><a href="#visit">Find us</a><a className={s.pill} href="#booking">Book a court</a></nav>
    </header>

    <main id="top">
      <section className={s.hero} data-sport data-side={fx.heroSide} aria-labelledby="ek-title">
        {/* EKOURT's own footage (clip 233540): doubles in play, ball in the air, every court busy. The earlier wide venue photo (court.jpg) is kept for later sections. */}
        <Image className={s.heroPhoto} src="/for/ekourt/hero-play.jpg" alt="Players mid-rally on the EKOURT indoor courts" fill priority sizes="100vw" />
        <Bg fx={fx} kit={kit} at="hero" />
        <div className={s.heroCopy}>
          <p className={s.kicker}>Play more. Connect more. Live more.</p>
          <h1 id="ek-title">Play at <em>EKOURT.</em></h1>
          <p>Four USAPA standard courts under one roof in Lapu-Lapu City. Open 8am to 12am, from ₱450 an hour. And your own highlight reel, which no other court gives you.</p>
          <div className={s.actions}><a className={s.limeAction} href="#booking">Book a court</a><a className={s.ghost} href="#highlights">Get your highlights</a></div>
        </div>
      </section>
      <PhMarquee items={FACTS} label="EKOURT at a glance" seconds={36} />

      <section className={s.band} id="courts" data-sport data-tone="acrylic" data-cbg={fx.courtsBg} aria-labelledby="courts-title">
        <CourtsBackdrop variant={fx.courtsBg} />
        <Bg fx={fx} kit={kit} at="courts" />
        <div className={s.inner}>
          <p className={s.kicker}>The courts</p>
          <h2 id="courts-title">USAPA standard courts.</h2>
          <p className={s.lead}>Four courts built to USA Pickleball standard size, on an indoor acrylic surface under the warehouse roof. Rain never cancels a game, day or night.</p>
          <ol className={s.courts}>
            {[1, 2, 3, 4].map((n) => <li key={n}><CourtCard className={s.courtArt} /><strong>Court {n}</strong><small>USAPA standard · indoor acrylic · from ₱450/hr</small></li>)}
          </ol>
          <ul className={s.rates}>
            <li><strong>Weekdays</strong><span>₱450 until 4pm · ₱500 after</span></li>
            <li><strong>Weekends</strong><span>₱500 until 4pm · ₱550 after</span></li>
            <li><strong>Open</strong><span>8am–12am daily</span></li>
          </ul>
        </div>
      </section>

      <section className={s.band} id="booking" data-sport data-tone="ink" aria-labelledby="booking-title">
        <Bg fx={fx} kit={kit} at="booking" />
        <div className={s.inner}>
          <p className={s.kicker}>Court bookings</p>
          <h2 id="booking-title">Book a court.</h2>
          <p className={s.lead}>Pick a court and a day, then tap any open hours. Members can hold a court for an hour; booked hours take a waitlist.</p>
          <EkourtBooking />
        </div>
      </section>

      <section className={s.band} id="highlights" data-sport data-tone="ink" aria-labelledby="hl-title">
        <Bg fx={fx} kit={kit} at="highlights" />
        <div className={s.inner}>
          {/* Kriv, 29 Nov 2026: highlights are a unique experience, only at courts partnered with KRIV; EKOURT is the pilot.
              Customer copy sells the exclusivity without naming the agency. */}
          <p className={s.kicker}>Only at EKOURT</p>
          <h2 id="hl-title">Your own highlight reel.</h2>
          <p className={s.lead}>Play here and walk away starring in your own reel: your best rallies cut together and called play by play, like the pros get. It&apos;s an experience you won&apos;t find at other courts.</p>
          <div className={s.reels}>
            {REELS.map(([f, t]) => <figure key={f}><video src={`/for/ekourt/reels/${f}.mp4`} poster={`/for/ekourt/reels/${f}.jpg`} controls playsInline preload="none" /><figcaption>{t}</figcaption></figure>)}
          </div>
          <p className={s.tiny}>Narrated by Janna B, an AI commentator voice. Sample reels from EKOURT&apos;s soft opening.</p>
        </div>
      </section>

      <section className={s.band} id="experience" data-sport data-tone="paper" aria-labelledby="xp-title">
        <Bg fx={fx} kit={kit} at="experience" />
        <div className={s.inner}>
          <p className={s.kicker}>The experience</p>
          <h2 id="xp-title">Find your kind of game.</h2>
          <ul className={s.xp}>{EXPERIENCE.map(([t, d]) => <li key={t}><strong>{t}</strong><span>{d}</span></li>)}</ul>
          <div className={s.together}>
            <div><h3>Better together.</h3><p>Pickleball is more than a sport. Come for the game, stay for the people: bring your regular group or show up to meet new ones.</p></div>
            <ul className={s.stats}><li><strong>4</strong><span>USAPA standard courts</span></li><li><strong>16</strong><span>hours a day</span></li><li><strong>₱450</strong><span>starting rate, per hour</span></li></ul>
          </div>
        </div>
      </section>

      {fx.marquee === "two" && <PhMarquee items={["Jerseys", "Court tees", "Paddles", "Balls", "Bring your crew"]} tone="big" reverse seconds={44} />}

      <section className={s.band} id="merch" data-sport data-tone="turf" data-print="" aria-labelledby="merch-title">
        <MerchPrint />
        <Bg fx={fx} kit={kit} at="merch" />
        <div className={s.inner}>
          <p className={s.kicker}>Merch</p>
          <h2 id="merch-title">Wear the court.</h2>
          <p className={s.lead}>Sublimated jerseys and tees starring Agila, the EKOURT eagle: the whole shirt is the print, dyed into the fabric so it never cracks or peels. Concept designs, not on sale yet.</p>
          <div className={s.merch}>
            {CARDS.map(([f, t]) => <figure key={f}><Image src={`/for/ekourt/merch/${f}.webp`} alt={`EKOURT ${t}, sublimated, with the Agila mascot (concept)`} width={900} height={900} className={s.shirtPhoto} sizes="220px" /><figcaption>{t} · concept</figcaption></figure>)}
          </div>
        </div>
      </section>

      <section className={s.band} id="visit" data-sport data-tone="paper" aria-labelledby="visit-title">
        <Bg fx={fx} kit={kit} at="visit" />
        <div className={`${s.inner} ${s.visit}`}>
          <div>
            <p className={s.kicker}>Find us</p>
            <h2 id="visit-title">Find us. Meet us. Play with us.</h2>
            <ul className={s.facts}>
              <li><strong>Where</strong><span>{ADDRESS}</span></li>
              <li><strong>Desk</strong><span><a href="tel:+639992221998">{PHONE}</a></span></li>
              <li><strong>Hours</strong><span>8am–12am daily</span></li>
              <li><strong>The hall</strong><span>Covered courts · indoor acrylic · the mezzanine above the courts</span></li>
            </ul>
            <a className={s.ghostDark} href={MAP} target="_blank" rel="noopener">Get directions</a>
          </div>
          <Image className={s.signPhoto} src="/for/ekourt/sign.jpg" alt="The EKOURT Pickleball sign above the blue and green indoor courts" width={720} height={1280} sizes="(min-width: 800px) 360px, 90vw" />
        </div>
        <div className={`${s.inner} ${s.faq}`}>
          <h3>Quick answers</h3>
          {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </section>
    </main>

    <footer className={s.footer} data-sport>
      <Bg fx={fx} kit={kit} at="footer" />
      <EkourtLogoPlay mode={fx.footer} hint={fx.footer === "drag" ? "Pick up a piece and throw it · the ball spins" : fx.footer === "wave" ? "Make waves · click to splash" : "Push the logo around · click the ball"} />
      <p className={s.small}>Drive your Energy. Own your Balance. · {PHONE} · Website concept by KRIV Agency</p>
    </footer>

    {review && <details className={s.seedBar} aria-label="Randomizer seed">
      <summary><strong>fx {fx.seed}</strong> {fx.palette} · hero {fx.heroSide} · footer {fx.footer} · courts bg {fx.courtsBg}</summary>
      <span>{EK_SECTIONS.map((x) => `${x}: ${fx.layers ? fx.layers[x] : `${fx.rolls[x].objects}/${fx.rolls[x].motion}/${fx.rolls[x].touch}`}`).join(" · ")}{fx.extra ? ` · highlights: ${fx.extra.highlights} · experience: ${fx.extra.experience}` : ""}</span>
      <nav>{[...EK_FX_CANDIDATES_5, ...EK_FX_CANDIDATES].map((n) => <a key={n} href={`?fx=${n}`}>{n}</a>)}<a href={`?fx=${fx.seed + 1}`}>next</a></nav>
    </details>}
  </div>;
}
