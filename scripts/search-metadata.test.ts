/**
 * Unit tests for the search-metadata helpers (Epic 15 — S35 AC1, AC2, AC7).
 *   bun test scripts/search-metadata.test.ts
 */
import { describe, expect, test } from "bun:test";
import {
  DESCRIPTION_LIMIT,
  searchDescription,
  searchTitle,
  TITLE_LIMIT,
} from "../src/lib/search-metadata";

const graphemes = (text: string): number =>
  [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text)].length;

describe("searchTitle", () => {
  test("a short title is unchanged", () => {
    expect(searchTitle("Kundli Matching | Vyotish")).toBe("Kundli Matching | Vyotish");
    expect(searchTitle("  Panchang   by City | Vyotish ")).toBe("Panchang by City | Vyotish");
  });

  test("never adds an ellipsis", () => {
    const long = `${"Kundli matching explained ".repeat(6)}| Vyotish`;
    const out = searchTitle(long);
    expect(out).not.toContain("…");
    expect(out).not.toContain("...");
  });

  test("never cuts inside a word", () => {
    const long = `${"Compatibility readings for every zodiac pairing ".repeat(4)}| Vyotish`;
    const subject = searchTitle(long).replace(" | Vyotish", "");
    expect("Compatibility readings for every zodiac pairing".repeat(4)).toContain(subject);
    expect(graphemes(searchTitle(long))).toBeLessThanOrEqual(TITLE_LIMIT);
  });

  test("keeps every brand suffix on the list", () => {
    for (const label of [
      "Vyotish",
      "Vyotish Blog",
      "Vyotish Learn",
      "Vyotish Poojan",
      "Vyotish Consultations",
    ]) {
      const long = `${"A very long article subject line ".repeat(5)}| ${label}`;
      const short = long.slice(0, 20).trim();
      // The subject does not fit next to a qualifier, so the qualifier goes first.
      expect(searchTitle(long).endsWith("| Vyotish")).toBe(true);
      expect(graphemes(searchTitle(long))).toBeLessThanOrEqual(TITLE_LIMIT);
      // A short subject keeps the full suffix, qualifier included.
      expect(searchTitle(`${short} | ${label}`)).toBe(`${short} | ${label}`);
    }
    expect(searchTitle("राशियाँ | व्योतिष ब्लॉग")).toBe("राशियाँ | व्योतिष ब्लॉग");
  });

  test("drops the qualifier only when the subject needs the room", () => {
    expect(searchTitle("Pt. Ramesh Sharma — Vedic Astrologer | Vyotish Consultations")).toBe(
      "Pt. Ramesh Sharma — Vedic Astrologer | Vyotish Consultations",
    );
    expect(
      searchTitle("Acharya Suresh Pandey — Career & Business Consultant | Vyotish Consultations"),
    ).toBe("Acharya Suresh Pandey — Career & Business | Vyotish");
  });

  test("cuts at a clause boundary when it keeps 60 % of the budget", () => {
    // The em dash sits 32 graphemes in — past 60 % of the 51 left next to " | Vyotish".
    const long = "Ashtakoota Kundli Matching Guide — how each of the 36 gunas is scored | Vyotish";
    expect(searchTitle(long)).toBe("Ashtakoota Kundli Matching Guide | Vyotish");
    // A colon at 22 graphemes is too early: the cut falls back to a word boundary.
    expect(
      searchTitle("Rudraksha and gemstones: which one suits your chart and why | Vyotish"),
    ).toBe("Rudraksha and gemstones: which one suits your | Vyotish");
  });

  test("never ends on a dangling function word", () => {
    for (const word of ["and", "for", "the", "of", "with"]) {
      const out = searchTitle(
        `${"Planetary periods explained ".repeat(4)}${word} more text here | Vyotish`,
      );
      expect(out.replace(" | Vyotish", "").toLowerCase().endsWith(word)).toBe(false);
    }
    const hi = searchTitle(`${"ग्रह दशा की व्याख्या ".repeat(6)}के साथ | व्योतिष`);
    expect(hi.endsWith("के | व्योतिष")).toBe(false);
    expect(hi).not.toContain("…");
  });

  test("the brand is never the part that gets cut", () => {
    const out = searchTitle(`${"A long headline about Vedic astrology ".repeat(5)}| Vyotish Learn`);
    expect(out.endsWith("| Vyotish")).toBe(true);
  });

  test("Hindi titles are counted in graphemes", () => {
    const long = `${"वैदिक ज्योतिष की पूरी जानकारी ".repeat(8)}| व्योतिष`;
    const out = searchTitle(long);
    expect(graphemes(out)).toBeLessThanOrEqual(TITLE_LIMIT);
    expect(out.endsWith("| व्योतिष")).toBe(true);
  });

  test("a title with no brand is shortened on a word boundary", () => {
    const out = searchTitle(`${"Short words ".repeat(20)}`);
    expect(out).toHaveLength(59);
    expect(out.endsWith("words")).toBe(true);
  });

  test("a repeated brand is not repeated", () => {
    expect(searchTitle("Kundli Matching | Vyotish | Vyotish")).toBe("Kundli Matching | Vyotish");
  });
});

describe("searchDescription", () => {
  test("a short description is unchanged", () => {
    expect(searchDescription("Free Janam Kundli with Lahiri Ayanamsha.")).toBe(
      "Free Janam Kundli with Lahiri Ayanamsha.",
    );
  });

  test("always within 160 graphemes and never an ellipsis", () => {
    const long = "शनि की साढ़े साती ".repeat(40);
    const out = searchDescription(long);
    expect(graphemes(out)).toBeLessThanOrEqual(DESCRIPTION_LIMIT);
    expect(out).not.toContain("…");
    expect(long).toContain(out);
  });

  test("cuts at a sentence end inside the limit", () => {
    const long = `${"Vedic astrology explained in plain words. ".repeat(6)}End.`;
    // Each sentence is 42 graphemes: three fit inside 160, the fourth does not.
    expect(searchDescription(long)).toBe(
      "Vedic astrology explained in plain words. ".repeat(3).trim(),
    );
  });

  test("otherwise cuts on a word boundary", () => {
    const long = `${" nakshatra".repeat(40)}`.trim();
    const out = searchDescription(long);
    expect(graphemes(out)).toBeLessThanOrEqual(DESCRIPTION_LIMIT);
    expect(out.startsWith("nakshatra nakshatra")).toBe(true);
    expect(out.endsWith("nakshatra")).toBe(true);
  });

  test("a decimal number is not a sentence end", () => {
    const long = `The rule uses a value of 24.5 ${"degrees of longitude ".repeat(12)}`;
    const out = searchDescription(long);
    expect(out).not.toMatch(/24\.$/);
    expect(out.endsWith(" ")).toBe(false);
  });
});

describe("searchDescription — sentence end with a floor", () => {
  test("an early sentence end is skipped when it would leave a thin snippet", () => {
    // First full stop at 26 graphemes: too thin — the cut falls to a word boundary near 160.
    const long =
      "Vedic panchang has five limbs. " +
      "Each limb has its own rule and start time in the day. ".repeat(6);
    const out = searchDescription(long);
    expect(graphemes(out)).toBeGreaterThanOrEqual(70);
    expect(graphemes(out)).toBeLessThanOrEqual(160);
    expect(long.startsWith(out.trimEnd())).toBe(true);
  });

  test("a late sentence end is still used", () => {
    const first =
      "Vedic astrology readings on Vyotish are computed from an ephemeris and explained in plain language for every reader. ";
    const long = first + "More detail follows here. ".repeat(10);
    const out = searchDescription(long);
    // the last full stop inside the window that leaves a usable snippet
    expect(out).toBe(`${first}More detail follows here.`);
  });

  test("Hindi: a full stop counted in UTF-16 units must not pass as long enough", () => {
    // The first danda sits ~73 UTF-16 units in but is only ~41 graphemes.
    const sentence = "वैदिक ज्योतिष में ग्रह गणना महत्वपूर्ण है। ";
    const long = sentence + "हर ग्रह की स्थिति जन्म समय के अनुसार बदलती है। ".repeat(12);
    const out = searchDescription(long);
    expect(graphemes(out)).toBeGreaterThanOrEqual(70);
    expect(graphemes(out)).toBeLessThanOrEqual(160);
  });

  test("Hindi: a clause boundary is measured in graphemes too", () => {
    // 23 graphemes before the comma is under 60 % of the 51 left next to the brand.
    const long = "राशि, चंद्र और लग्न तीनों मिलकर कुंडली की मूल संरचना तय करते हैं | Vyotish";
    const out = searchTitle(long);
    expect(out.endsWith("| Vyotish")).toBe(true);
    expect(graphemes(out)).toBeLessThanOrEqual(60);
    expect(out).not.toBe("राशि | Vyotish");
  });
});
