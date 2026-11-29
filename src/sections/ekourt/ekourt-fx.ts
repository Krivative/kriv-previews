// EKOURT Pickleball (4 indoor courts, Lapu-Lapu City; soft opening 28 Nov 2026) as a randomizer site.
// Kriv, 29 Nov 2026: every section rolls its own interactive background built from pickleball objects (paddles, balls,
// EKOURT merch), each one different in objects, motion and interaction. The pools live in ../sports-fx.ts and stay
// in the arsenal (docs/EFFECTS-ARSENAL.md); pinning a seed later removes nothing.

import { rollSportSections, sportRng, type SportFx, type SportRoll } from "../sports-fx";
import { EK_COURT_BGS, type CourtBg } from "./CourtArt";

export const EK_SECTIONS = ["hero", "courts", "booking", "merch", "visit", "footer"] as const;
export type EkSection = (typeof EK_SECTIONS)[number];
export const EK_PALETTES = ["court", "night", "turf"] as const; // light paper with court blue / dark ink / court green
export const EK_HERO_SIDES = ["left", "right"] as const;
export const EK_FOOTERS = ["repel", "wave", "drag"] as const;  // PhLogoPlay modes with the EKOURT letters
export const EK_MARQUEES = ["one", "two"] as const;

export type EkourtFx = {
  seed: number;
  rolls: Record<EkSection, SportRoll>;
  palette: (typeof EK_PALETTES)[number];
  heroSide: (typeof EK_HERO_SIDES)[number];
  footer: (typeof EK_FOOTERS)[number];
  marquee: (typeof EK_MARQUEES)[number];
  gen: 4 | 5;
  /** Generation 5 (seeds 1000 and up): one calm, realistic layer per section. */
  layers?: Record<EkSection, SportFx>;
  /** Layers for the sections added on 29 Nov (highlights perk, experience): never one the seed already uses. */
  extra?: Record<EkExtra, SportFx>;
  /** The courts band's base (Kriv, 29 Nov 2026: "I need the bg of the courts randomized again, very bland right now"). */
  courtsBg: CourtBg;
};
export const EK_EXTRA = ["highlights", "experience"] as const;
export type EkExtra = (typeof EK_EXTRA)[number];
// Per-seed refinements Kriv asked for. 3376 (Kriv, 29 Nov 2026: "I like 3376, but maybe more atom like connections"):
// its courts band trades the net for the atom layer.
// Kriv, 29 Nov 2026: "I like the blueprint" (courts band on 3376). The other bases stay in the pool for other seeds.
export const EK_COURTS_BG_PINNED: Record<number, CourtBg> = { 3376: "blueprint" };
export const EK_OVERRIDES: Record<number, Partial<Record<EkSection, SportFx>>> = { 3376: { courts: "atom" } };

// Generation 5 (Kriv, 29 Nov 2026: "too much playing around"; liked 800's merch band and the direction of 930's bookings;
// then "there should be no recycled effect for the three samples to choose from"). Calm, realistic layers only. Merch rolls
// one of three merch takes (800's knocked and gathering shirts, a hanging rail, a carousel), booking one of three (930's
// ball orbit, a court in perspective, a stream of balls); the other four sections take four different small-ball layers.
// Paddles appear only in the rally. The three samples are picked so their 18 backgrounds never repeat.
export const EK_MERCH_5: readonly SportFx[] = ["merch", "rack", "spin"];
export const EK_BOOKING_5: readonly SportFx[] = ["orbit", "court", "stream"];
export const EK_POOL_5: readonly SportFx[] = ["field", "rise", "trail", "net", "rings", "rally", "rain", "bokeh", "lines", "shine", "pile", "wave"];

export function ekourtFxFor(seed: number): EkourtFx {
  const r = sportRng(seed * 131 + 7);
  const pick = <T,>(list: readonly T[]) => list[Math.floor(r() * list.length)];
  // rolled on its own stream so adding it changed nothing else a seed already showed
  const courtsBg = EK_COURTS_BG_PINNED[seed] ?? EK_COURT_BGS[Math.floor(sportRng(seed * 29 + 11)() * EK_COURT_BGS.length)];
  const base = {
    seed, courtsBg,
    rolls: rollSportSections(seed, EK_SECTIONS, { merch: ["merch", "mix"] }),
    palette: pick(EK_PALETTES), heroSide: pick(EK_HERO_SIDES), footer: pick(EK_FOOTERS), marquee: pick(EK_MARQUEES),
  };
  if (seed < 1000) return { ...base, gen: 4 };
  const pool = EK_POOL_5.slice();
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  let n = 0;
  const fixed: Partial<Record<EkSection, SportFx>> = { merch: pick(EK_MERCH_5), booking: pick(EK_BOOKING_5) };
  const layers = Object.fromEntries(EK_SECTIONS.map((x) => [x, fixed[x] ?? pool[n++]])) as Record<EkSection, SportFx>;
  Object.assign(layers, EK_OVERRIDES[seed] ?? {});
  const used = new Set(Object.values(layers));
  const spare = [...EK_POOL_5, "atom" as SportFx].filter((x) => !used.has(x) && x !== "rally");
  const extra = { highlights: spare[0], experience: spare[1] } as Record<EkExtra, SportFx>;
  return { ...base, gen: 5, layers, extra };
}

// Three seeds picked from the randomizer's draws so they differ in palette, footer and every section's roll.
export const EK_FX_CANDIDATES = [800, 847, 930] as const; // night + wave footer · turf + repel + two marquees · court + drag
// Generation 5 samples: 18 different backgrounds across the three (no effect repeats), three palettes.
export const EK_FX_CANDIDATES_5 = [1000, 1138, 3376] as const; // turf, 800 merch + 930 orbit · night, rail + stream · court, carousel + court
export const EK_FX_PINNED: number | null = 3376; // Kriv, 29 Nov 2026: "I like 3376" (refined: atom courts, vector logo footer)

/** ?cbg=<background> outside production: preview the courts band on another base. */
export function ekourtCourtsBg(value: unknown, allowOverride: boolean): CourtBg | null {
  const raw = Array.isArray(value) ? value[0] : value;
  return allowOverride && (EK_COURT_BGS as readonly unknown[]).includes(raw) ? (raw as CourtBg) : null;
}

/** ?fx=<seed> outside production, otherwise the pinned seed (or the first candidate). */
export function ekourtFxSeed(value: unknown, allowOverride: boolean): number {
  const raw = Array.isArray(value) ? value[0] : value;
  if (allowOverride && typeof raw === "string" && /^\d{1,6}$/.test(raw)) return Number(raw);
  return EK_FX_PINNED ?? EK_FX_CANDIDATES_5[0];
}
