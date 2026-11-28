import { describe, expect, it } from "vitest";
import { EK_FX_CANDIDATES, EK_SECTIONS, ekourtFxFor, ekourtFxSeed } from "@/sections/ekourt/ekourt-fx";
import { SPORT_MOTIONS, SPORT_OBJECTS, SPORT_TOUCHES, rollSportSections, sportHint } from "@/sections/sports-fx";

describe("EKOURT sports-object backgrounds", () => {
  const seeds = Array.from({ length: 300 }, (_, i) => i + 1);

  it("gives every section its own roll and keeps neighbours apart", () => {
    for (const seed of seeds) {
      const rolls = EK_SECTIONS.map((x) => ekourtFxFor(seed).rolls[x]);
      expect(new Set(rolls.map((r) => `${r.objects}/${r.motion}/${r.touch}`)).size).toBe(EK_SECTIONS.length);
      rolls.forEach((r, i) => {
        if (!i) return;
        expect(r.objects).not.toBe(rolls[i - 1].objects);
        expect(r.motion).not.toBe(rolls[i - 1].motion);
        expect(r.touch).not.toBe(rolls[i - 1].touch);
      });
    }
  });

  it("uses every object set, motion and interaction on each page", () => {
    for (const seed of seeds) {
      const rolls = Object.values(ekourtFxFor(seed).rolls);
      for (const o of SPORT_OBJECTS) expect(rolls.some((r) => r.objects === o)).toBe(true);
      for (const m of SPORT_MOTIONS) expect(rolls.some((r) => r.motion === m)).toBe(true);
      for (const t of SPORT_TOUCHES) expect(rolls.some((r) => r.touch === t)).toBe(true);
    }
  });

  it("always shows merch in the merch band", () => {
    for (const seed of seeds) expect(["merch", "mix"]).toContain(ekourtFxFor(seed).rolls.merch.objects);
  });

  it("is deterministic and differs between seeds", () => {
    expect(ekourtFxFor(42)).toEqual(ekourtFxFor(42));
    expect(JSON.stringify(ekourtFxFor(42).rolls)).not.toBe(JSON.stringify(ekourtFxFor(43).rolls));
  });

  it("candidates differ in every section", () => {
    const [a, b, c] = EK_FX_CANDIDATES.map(ekourtFxFor);
    for (const x of EK_SECTIONS) {
      const keys = [a, b, c].map((f) => JSON.stringify(f.rolls[x]));
      expect(new Set(keys).size).toBe(3);
    }
  });

  it("honours ?fx= only outside production", () => {
    expect(ekourtFxSeed("123", true)).toBe(123);
    expect(ekourtFxSeed("123", false)).toBe(EK_FX_CANDIDATES[0]);
    expect(ekourtFxSeed("nope", true)).toBe(EK_FX_CANDIDATES[0]);
  });

  it("is reusable for other sports pages with any section list", () => {
    const rolls = rollSportSections(7, ["a", "b", "c", "d", "e"] as const);
    expect(Object.keys(rolls)).toHaveLength(5);
    expect(sportHint({ objects: "paddles", motion: "orbit", touch: "follow" }, "tennis")).toBe("Move · the rackets follow");
  });
});
