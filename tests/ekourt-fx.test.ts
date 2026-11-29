import { describe, expect, it } from "vitest";
import { EK_BOOKING_5, EK_FX_CANDIDATES, EK_FX_CANDIDATES_5, EK_FX_PINNED, EK_MERCH_5, EK_SECTIONS, ekourtFxFor, ekourtFxSeed } from "@/sections/ekourt/ekourt-fx";
import { SPORT_FX, SPORT_MOTIONS, SPORT_OBJECTS, SPORT_TOUCHES, rollSportSections, sportHint } from "@/sections/sports-fx";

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
    expect(ekourtFxSeed("123", false)).toBe(EK_FX_PINNED);
    expect(ekourtFxSeed("nope", true)).toBe(EK_FX_PINNED);
  });

  it("is reusable for other sports pages with any section list", () => {
    const rolls = rollSportSections(7, ["a", "b", "c", "d", "e"] as const);
    expect(Object.keys(rolls)).toHaveLength(5);
    expect(sportHint({ objects: "paddles", motion: "orbit", touch: "follow" }, "tennis")).toBe("Move · the rackets follow");
  });

  describe("generation 5 (calm, realistic)", () => {
    it("gives every section a different layer, merch and booking from their own takes", () => {
      for (let seed = 1000; seed < 1300; seed++) {
        const f = ekourtFxFor(seed);
        expect(f.gen).toBe(5);
        expect(new Set(Object.values(f.layers!)).size).toBe(EK_SECTIONS.length);
        expect(EK_MERCH_5).toContain(f.layers!.merch);
        expect(EK_BOOKING_5).toContain(f.layers!.booking);
        for (const x of Object.values(f.layers!)) expect(SPORT_FX).toContain(x);
      }
    });

    it("three samples never recycle an effect (18 different backgrounds)", () => {
      const all = EK_FX_CANDIDATES_5.flatMap((s) => Object.values(ekourtFxFor(s).layers!));
      expect(all).toHaveLength(18);
      expect(new Set(all).size).toBe(18);
      expect(new Set(EK_FX_CANDIDATES_5.map((s) => ekourtFxFor(s).palette)).size).toBe(3);
    });

    it("keeps Kriv's two favourites in the samples and paddles in at most one section", () => {
      const layers = EK_FX_CANDIDATES_5.map((s) => Object.values(ekourtFxFor(s).layers!));
      expect(layers.flat()).toContain("merch"); // 800's merch band
      expect(layers.flat()).toContain("orbit"); // 930's booking direction
      expect(layers.flat().filter((x) => x === "rally").length).toBeLessThanOrEqual(1);
    });

    it("pins 3376 with atom courts, and the new sections never reuse a layer", () => {
      expect(EK_FX_PINNED).toBe(3376);
      const f = ekourtFxFor(3376);
      expect(f.layers!.courts).toBe("atom");
      const all = [...Object.values(f.layers!), ...Object.values(f.extra!)];
      expect(new Set(all).size).toBe(all.length);
    });

    it("leaves older seeds on generation 4", () => {
      expect(ekourtFxFor(800).gen).toBe(4);
      expect(ekourtFxFor(800).layers).toBeUndefined();
    });
  });
});
