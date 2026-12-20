import { describe, expect, test } from "bun:test";
import {
  normalizeSearchText,
  prepareSearchEntry,
  rankSearchEntries,
  type SearchScoreSource,
  scorePreparedEntry,
  searchTokens,
} from "../src/lib/search-score";

const entry = (
  href: string,
  title: string,
  description: string,
  keywords = "",
  category = "tools",
): SearchScoreSource => ({ href, title, description, keywords, category });

const QUICK = ["/kundli/", "/matching/", "/panchang/", "/muhurat/"];

describe("search tokenization", () => {
  test("keeps Devanagari vowel signs and anusvara inside tokens", () => {
    expect(searchTokens("कुंडली राशिफल")).toEqual(["कुंडली", "राशिफल"]);
    expect(searchTokens("शनि साढ़े साती")).toEqual(["शनि", "साढ़े", "साती"]);
    expect(searchTokens("मंगल दोष")).toEqual(["मंगल", "दोष"]);
  });

  test("normalizes apostrophes and case", () => {
    expect(normalizeSearchText("Today's Panchang")).toBe("todays panchang");
    expect(searchTokens("Today's Panchang")).toEqual(["Todays", "Panchang"]);
  });
});

describe("search ranking", () => {
  const prepared = [
    entry("/kundli/", "Free Janam Kundli", "Full birth chart", "janam kundli free kundli kundli"),
    entry(
      "/matching/",
      "Kundli Matching (36 Guna)",
      "Ashtakoota 36-guna milan + Manglik",
      "matching 36 guna milan kundli matching",
    ),
    entry("/panchang/", "Today's Panchang", "City panchang", "today panchang panchang"),
    entry(
      "/muhurat/",
      "Shubh Muhurat Finder",
      "Today's auspicious windows for your city",
      "muhurat abhijit muhurat shubh muhurat muhurat finder",
    ),
    entry(
      "/blog/choghadiya-abhijit-muhurat-everyday-decisions/",
      "How to Use Choghadiya & Abhijit Muhurat for Everyday Decisions",
      "Article on Vyotish Blog",
      "",
      "articles",
    ),
    entry(
      "/horoscope/aries/yesterday/",
      "Aries horoscope - Yesterday",
      "Daily to yearly predictions",
      "",
      "horoscope",
    ),
    entry(
      "/horoscope/aries/daily/",
      "Aries horoscope - Today",
      "Daily to yearly predictions",
      "",
      "horoscope",
    ),
    entry("/hi/kundli/", "मुफ्त जन्म कुंडली", "पूर्ण जन्म कुंडली", "जन्म कुंडली मुफ्त कुंडली", "tools"),
    entry(
      "/hi/matching/",
      "कुंडली मिलान (36 गुण)",
      "अष्टकूट 36 गुण मिलान",
      "36 गुण मिलान कुंडली मिलान",
      "tools",
    ),
    entry("/hi/muhurat/", "शुभ मुहूर्त खोजक", "आज के शुभ समय", "अभिजीत मुहूर्त शुभ मुहूर्त", "panchang"),
    entry("/hi/horoscope/aries/yesterday/", "मेष राशिफल - कल", "दैनिक राशिफल", "", "horoscope"),
    entry("/hi/horoscope/aries/daily/", "मेष राशिफल - आज", "दैनिक राशिफल", "", "horoscope"),
    entry(
      "/hi/blog/choghadiya-abhijit-muhurat/",
      "चौघड़िया और अभिजीत मुहूर्त रोज़मर्रा के निर्णयों के लिए",
      "व्योतिष ब्लॉग पर लेख",
      "",
      "articles",
    ),
  ].map(prepareSearchEntry);

  const top = (query: string) =>
    rankSearchEntries(prepared, query, { quickJump: QUICK }).ranked[0]?.entry.href;

  test("primary portals win short head terms", () => {
    expect(top("kundli")).toBe("/kundli/");
    expect(top("matching")).toBe("/matching/");
    expect(top("Janam Kundli")).toBe("/kundli/");
    expect(top("Today's Panchang")).toBe("/panchang/");
    expect(top("36 Guna Milan")).toBe("/matching/");
  });

  test("Abhijit Muhurat lands on the Muhurat portal rather than the article", () => {
    expect(top("Abhijit Muhurat")).toBe("/muhurat/");
  });

  test("single sign query prefers the daily horoscope page", () => {
    expect(top("Aries")).toBe("/horoscope/aries/daily/");
  });

  test("Hindi queries keep matras and rank accurately", () => {
    expect(top("जन्म कुंडली")).toBe("/hi/kundli/");
    expect(top("36 गुण मिलान")).toBe("/hi/matching/");
    expect(top("अभिजीत मुहूर्त")).toBe("/hi/muhurat/");
    expect(top("मेष")).toBe("/hi/horoscope/aries/daily/");
  });

  test("phrase keyword bonus only applies to multi-word queries", () => {
    const [kundli] = prepared;
    if (!kundli) throw new Error("fixture missing");
    const single = scorePreparedEntry(kundli, ["kundli"], "kundli", QUICK);
    const multi = scorePreparedEntry(kundli, ["janam", "kundli"], "janam kundli", QUICK);
    expect(single).toBeGreaterThan(0);
    expect(multi).toBeGreaterThan(single);
  });
});
