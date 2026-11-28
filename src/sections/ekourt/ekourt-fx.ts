// EKOURT Pickleball (4 indoor courts, Lapu-Lapu City; soft opening 28 Nov 2026) as a randomizer site.
// Kriv, 29 Nov 2026: every section rolls its own interactive background built from pickleball objects (paddles, balls,
// EKOURT merch), each one different in objects, motion and interaction. The pools live in ../sports-fx.ts and stay
// in the arsenal (docs/EFFECTS-ARSENAL.md); pinning a seed later removes nothing.

import { rollSportSections, sportRng, type SportRoll } from "../sports-fx";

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
};

export function ekourtFxFor(seed: number): EkourtFx {
  const r = sportRng(seed * 131 + 7);
  const pick = <T,>(list: readonly T[]) => list[Math.floor(r() * list.length)];
  return {
    seed,
    rolls: rollSportSections(seed, EK_SECTIONS, { merch: ["merch", "mix"] }),
    palette: pick(EK_PALETTES), heroSide: pick(EK_HERO_SIDES), footer: pick(EK_FOOTERS), marquee: pick(EK_MARQUEES),
  };
}

// Three seeds picked from the randomizer's draws so they differ in palette, footer and every section's roll.
export const EK_FX_CANDIDATES = [800, 847, 930] as const; // night + wave footer · turf + repel + two marquees · court + drag
export const EK_FX_PINNED: number | null = null; // Kriv picks; until then production shows the first candidate

/** ?fx=<seed> outside production, otherwise the pinned seed (or the first candidate). */
export function ekourtFxSeed(value: unknown, allowOverride: boolean): number {
  const raw = Array.isArray(value) ? value[0] : value;
  if (allowOverride && typeof raw === "string" && /^\d{1,6}$/.test(raw)) return Number(raw);
  return EK_FX_PINNED ?? EK_FX_CANDIDATES[0];
}
