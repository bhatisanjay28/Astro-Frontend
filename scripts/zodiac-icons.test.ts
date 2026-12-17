/**
 * Unit tests for the zodiac icon list (docs/plan/zodiac-icons.md).
 *   bun test scripts/zodiac-icons.test.ts
 */
import { describe, expect, test } from "bun:test";
import { ZODIAC_ICONS, zodiacIcon } from "../src/lib/zodiac-icons";

// The owner's list, in wheel order: Sanskrit name = Western name.
const WHEEL: [slug: string, sa: string, en: string][] = [
  ["aries", "Mesh", "Aries"],
  ["taurus", "Vrishabha", "Taurus"],
  ["gemini", "Mithun", "Gemini"],
  ["cancer", "Karka", "Cancer"],
  ["leo", "Simha", "Leo"],
  ["virgo", "Kanya", "Virgo"],
  ["libra", "Tula", "Libra"],
  ["scorpio", "Vrishchika", "Scorpio"],
  ["sagittarius", "Dhanu", "Sagittarius"],
  ["capricorn", "Makar", "Capricorn"],
  ["aquarius", "Kumbha", "Aquarius"],
  ["pisces", "Meen", "Pisces"],
];

// sha256 of each sign's path data (its paths joined with a newline), as checked against
// the upstream files of Tabler Icons v3.59.0 on 16 December 2026. After regenerating the
// list from another tag (scripts/prepare-zodiac-icons.ts), compare the old and new files
// sign by sign, then update these lines:
//   bun -e 'import { ZODIAC_ICONS } from "./src/lib/zodiac-icons"; for (const i of ZODIAC_ICONS) console.log(i.slug, new Bun.CryptoHasher("sha256").update(i.paths.join("\n")).digest("hex"))'
const DIGESTS: Record<string, string> = {
  aries: "371d5fd26c695230aca8445d1c631d373d714dd7fa8897d9d0b37349ce411f6c",
  taurus: "8e829d4185deafdccf09f659ccb35468f5754dcfdd8e914ed30d7715e7063b92",
  gemini: "778538d48a11067119defad92814a715b34381587bdf5d05736216ca213238e7",
  cancer: "c2e321328cfa8982a0d82ee76d251ff77749f45645d302bc555b58c1f7f16e79",
  leo: "0928f6509ca03608c506847912fc36ce57ba02bd6fe881a878b300c12027099f",
  virgo: "3123039ed2aebfe32a00a00ebdc878ef809e03f728b98a781041cee5aff261e3",
  libra: "c37ad8a08aa806721867eed790c0427150e13fd48b0f6867c3402000812bae48",
  scorpio: "a1e44c4e6ae6aec333b372c8e3a64548861e149d099339db0b939c53e9c268b4",
  sagittarius: "7f5910b9ade1838d15d19392932b57a0b5b806e4a447f29d0ccd3f3701d263bf",
  capricorn: "15fcbac7ba6d16c15b3fdc209a13481f0aa9e1bb162212f7eae61ca83af77c71",
  aquarius: "864eb595cbc926a5bb4164667655082d20f64500f867385449e1e24221107e17",
  pisces: "85372853fefc7160ceecf5709568040380f6f02baffbb3d171b0c6185e1adcf6",
};

describe("zodiacIcon", () => {
  test("every sign resolves by slug, Sanskrit name and Western name", () => {
    for (const [slug, sa, en] of WHEEL) {
      expect(zodiacIcon(slug)?.slug).toBe(slug);
      expect(zodiacIcon(sa)?.slug).toBe(slug);
      expect(zodiacIcon(en)?.slug).toBe(slug);
    }
  });

  test("letter case and surrounding spaces do not matter", () => {
    expect(zodiacIcon(" LEO ")?.slug).toBe("leo");
    expect(zodiacIcon("mITHUN")?.slug).toBe("gemini");
    expect(zodiacIcon("\tVrishabha\n")?.slug).toBe("taurus");
  });

  test("unknown, empty, null, undefined and non-string input return undefined", () => {
    for (const input of [
      "ophiuchus",
      "zodiac-aries",
      "aries icon",
      "",
      " ",
      "\n",
      null,
      undefined,
      0,
      1,
      true,
      {},
      { toString: () => "leo" },
      ["leo"],
    ]) {
      expect(zodiacIcon(input)).toBeUndefined();
    }
  });
});

describe("ZODIAC_ICONS", () => {
  test("is the owner's list — slug, Sanskrit name, Western name — in wheel order", () => {
    expect(ZODIAC_ICONS.map((i) => [i.slug, i.sa, i.en])).toEqual(WHEEL);
  });

  test("every entry names its upstream icon and carries clean path data", () => {
    expect(ZODIAC_ICONS).toHaveLength(12);
    for (const icon of ZODIAC_ICONS) {
      expect(icon.tabler).toBe(`zodiac-${icon.slug}`);
      expect(icon.paths.length).toBeGreaterThan(0);
      for (const d of icon.paths) {
        expect(d).toMatch(/^M/); // a path starts with a move
        expect(d).toMatch(/^[\x20-\x7e]+$/); // printable ASCII only
      }
    }
  });

  test("the twelve icons differ from each other", () => {
    const sets = ZODIAC_ICONS.map((i) => i.paths.join("\n"));
    expect(new Set(sets).size).toBe(12);
  });

  test("path data is the data checked against Tabler Icons v3.59.0", () => {
    for (const icon of ZODIAC_ICONS) {
      const digest = new Bun.CryptoHasher("sha256").update(icon.paths.join("\n")).digest("hex");
      expect(digest).toBe(DIGESTS[icon.slug]);
    }
  });
});
