// Sports-object section backgrounds (EKOURT, Kriv 29 Nov 2026): every section rolls which objects fly around behind it,
// how they move and how they answer the pointer. Plain module (no "use client") so server pages and the seed rollers can
// import the pools; the canvas itself lives in SportsLayer.tsx. Reusable for any sports client: pick a kit, set the
// colour tokens (--ink, --paper, --court, --turf, --spark, --ball) on the page, and pass a brand label for the merch.

export const SPORT_OBJECTS = ["balls", "paddles", "merch", "mix"] as const;          // what flies around
export const SPORT_MOTIONS = ["bounce", "rally", "drift", "orbit", "knock"] as const;  // how it moves by itself
export const SPORT_TOUCHES = ["hit", "follow", "tilt", "throw"] as const;              // how it answers the pointer or a finger
// Generation 5 (calm, realistic): the arsenal layers rebuilt with small balls, plus orbit, merch and a single paddle rally (SportsArsenal.tsx).
export const SPORT_FX = ["field", "rise", "trail", "net", "rings", "orbit", "merch", "rally",
  "rack", "spin", "court", "stream", "rain", "bokeh", "lines", "shine", "pile", "wave", "atom"] as const; // second set: sports-fx-more.ts
export const SPORT_KITS = ["pickleball", "tennis"] as const;                           // ball and bat drawings (merch is shared)

export type SportObjects = (typeof SPORT_OBJECTS)[number];
export type SportMotion = (typeof SPORT_MOTIONS)[number];
export type SportTouch = (typeof SPORT_TOUCHES)[number];
export type SportKit = (typeof SPORT_KITS)[number];
export type SportFx = (typeof SPORT_FX)[number];
export type SportRoll = { objects: SportObjects; motion: SportMotion; touch: SportTouch };

/** A short on-page hint for the roll, worded for mouse and touch alike. */
export function sportHint({ objects, touch }: SportRoll, kit: SportKit = "pickleball") {
  const bats = kit === "tennis" ? "rackets" : "paddles";
  const things = objects === "balls" ? "balls" : objects === "paddles" ? bats : objects === "merch" ? "shirts" : "kit";
  if (touch === "hit") return objects === "balls" ? "Hit a ball" : `Swat the ${things}`;
  if (touch === "follow") return `Move · the ${things} follow`;
  if (touch === "tilt") return `Point at the ${things}`;
  return "Grab one and throw it";
}

/** Small seeded generator shared by the rollers (mulberry32). */
export function sportRng(seed: number) {
  let a = (seed >>> 0) || 1;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/**
 * Rolls one background per section so that every section differs: all four object sets appear (when there are at least
 * four sections), every motion and interaction is used before any repeats, neighbours never share objects, motion or
 * interaction, and no two sections get the same triple. `want` pins a section to some object sets (EKOURT's merch band
 * always shows merch). Deterministic for a seed.
 */
export function rollSportSections<S extends string>(seed: number, sections: readonly S[], want: Partial<Record<S, readonly SportObjects[]>> = {}): Record<S, SportRoll> {
  const r = sportRng(seed * 7919 + 29);
  const shuffle = <T,>(list: readonly T[]) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fill = <T,>(pool: readonly T[]) => { const out: T[] = []; while (out.length < sections.length) out.push(...shuffle(pool)); return out.slice(0, sections.length); };
  const okNeighbours = <T,>(list: T[]) => list.every((x, i) => i === 0 || x !== list[i - 1]);
  for (let tries = 0; tries < 500; tries++) {
    const objects = fill(SPORT_OBJECTS), motions = fill(SPORT_MOTIONS), touches = fill(SPORT_TOUCHES);
    if (!okNeighbours(objects) || !okNeighbours(motions) || !okNeighbours(touches)) continue;
    if (sections.some((s, i) => want[s] && !want[s]!.includes(objects[i]))) continue;
    const keys = new Set(sections.map((_, i) => `${objects[i]}/${motions[i]}/${touches[i]}`));
    if (keys.size !== sections.length) continue;
    return Object.fromEntries(sections.map((s, i) => [s, { objects: objects[i], motion: motions[i], touch: touches[i] }])) as Record<S, SportRoll>;
  }
  // Practically unreachable; a fixed, still valid spread keeps the page working.
  return Object.fromEntries(sections.map((s, i) => [s, { objects: want[s]?.[0] ?? SPORT_OBJECTS[i % 4], motion: SPORT_MOTIONS[i % 5], touch: SPORT_TOUCHES[i % 4] }])) as Record<S, SportRoll>;
}
