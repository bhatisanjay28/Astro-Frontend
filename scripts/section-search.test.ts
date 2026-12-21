import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CALCULATOR_CATALOG, isCatalogCalculator } from "../src/lib/calculator-catalog";
import { formatSectionCount, SECTION_SEARCH_UI } from "../src/lib/i18n/section-search";
import {
  astrologerFilterCategories,
  astrologerSearchText,
  CALCULATOR_CATEGORY_BY_SLUG,
  CALCULATOR_CATEGORY_ORDER,
  CALCULATOR_SEARCH_KEYWORDS,
  calculatorCategory,
  calculatorSearchKeywords,
  calculatorSlugFromHref,
  matchesSectionSearch,
  normalizeSectionText,
  pujaFilterCategories,
  pujaSearchText,
} from "../src/lib/section-search";

describe("section search text matching", () => {
  test("matches single and multi-word queries in any order", () => {
    expect(matchesSectionSearch("Shani Sade Sati transit", "sade sati")).toBe(true);
    expect(matchesSectionSearch("Shani Sade Sati transit", "sati sade")).toBe(true);
    expect(matchesSectionSearch("Shani Sade Sati transit", "sade mars")).toBe(false);
    expect(matchesSectionSearch("anything", "   ")).toBe(true);
  });

  test("handles case, apostrophes and repeated spaces", () => {
    expect(normalizeSectionText("  Today's   Panchang ")).toBe("todays panchang");
    expect(matchesSectionSearch("Today's Panchang", "todays panchang")).toBe(true);
  });

  test("latin short queries do not match the middle of unrelated words", () => {
    expect(matchesSectionSearch("Name Compatibility", "om")).toBe(false);
    expect(matchesSectionSearch("Vedic Numerology", "lo")).toBe(false);
    expect(matchesSectionSearch("Love Compatibility (fun)", "lo")).toBe(false);
    expect(matchesSectionSearch("Lo Shu Grid", "lo")).toBe(true);
    expect(matchesSectionSearch("Age Calculator", "age")).toBe(true);
    expect(matchesSectionSearch("Name Compatibility", "age")).toBe(false);
    expect(matchesSectionSearch("Marriage", "age")).toBe(false);
    expect(matchesSectionSearch("Marriage", "marr")).toBe(true);
    expect(
      matchesSectionSearch(`Shani Sade Sati ${calculatorSearchKeywords("sade-sati")}`, "sadesati"),
    ).toBe(true);
    expect(matchesSectionSearch("Shani Sade Sati", "sade sati")).toBe(true);
  });

  test("keeps Devanagari matras whole while matching", () => {
    const keywords = calculatorSearchKeywords("sade-sati");
    expect(matchesSectionSearch(keywords, "साढ़े साती")).toBe(true);
    expect(matchesSectionSearch(keywords, "साढ़े")).toBe(true);
    expect(matchesSectionSearch(keywords, "साढ़ साती")).toBe(true);
    expect(matchesSectionSearch(keywords, "राशि")).toBe(false);
  });
});

describe("calculator categories", () => {
  test("covers all 23 tools with the four design category counts", () => {
    expect(CALCULATOR_CATALOG).toHaveLength(23);
    expect(new Set(CALCULATOR_CATALOG.map((entry) => entry.slug)).size).toBe(23);
    expect(Object.keys(CALCULATOR_CATEGORY_BY_SLUG)).toHaveLength(23);
    expect(Object.keys(CALCULATOR_SEARCH_KEYWORDS)).toHaveLength(23);
    const counts = Object.fromEntries(CALCULATOR_CATEGORY_ORDER.map((cat) => [cat, 0]));
    for (const cat of Object.values(CALCULATOR_CATEGORY_BY_SLUG)) counts[cat]++;
    expect(counts).toEqual({
      "birth-charts": 6,
      "doshas-transits": 4,
      numerology: 6,
      "sun-moon-fun": 7,
    });
  });

  test("canonical catalogue matches the calculator detail registry", () => {
    const src = readFileSync(
      join(import.meta.dir, "../src/pages/calculators/[tool].astro"),
      "utf8",
    );
    const registrySlugs = [...src.matchAll(/\n\s{6}slug: "([^"]+)"/g)].map((m) => m[1]);
    expect(registrySlugs).toHaveLength(23);
    expect(new Set(registrySlugs)).toEqual(new Set(CALCULATOR_CATALOG.map((entry) => entry.slug)));
    expect(isCatalogCalculator("rashi")).toBe(true);
    expect(isCatalogCalculator("not-a-real-tool")).toBe(false);
    for (const entry of CALCULATOR_CATALOG) {
      expect(entry.title).toBeTruthy();
      expect(entry.hi).toBeTruthy();
      expect(calculatorCategory(entry.slug)).toBeTruthy();
    }
  });

  test("concatenated transliterations are searchable", () => {
    expect(matchesSectionSearch(calculatorSearchKeywords("sade-sati"), "sadesati")).toBe(true);
    expect(matchesSectionSearch(calculatorSearchKeywords("kaal-sarp"), "kaalsarp")).toBe(true);
    expect(matchesSectionSearch(calculatorSearchKeywords("lo-shu"), "loshu")).toBe(true);
    expect(matchesSectionSearch(calculatorSearchKeywords("mangal-dosha"), "mangaldosha")).toBe(
      true,
    );
  });

  test("extracts slugs and resolves categories from API hrefs", () => {
    expect(calculatorSlugFromHref("/calculators/rashi")).toBe("rashi");
    expect(calculatorSlugFromHref("/calculators/sade-sati/?x=1#top")).toBe("sade-sati");
    expect(calculatorSlugFromHref("/calculators")).toBe("");
    expect(calculatorCategory("flames")).toBe("sun-moon-fun");
    expect(calculatorCategory("unknown")).toBeNull();
  });
});

describe("astrologer categories and keywords", () => {
  const vidyadhar = {
    slug: "vidyadhar-shastri",
    name: "Pt. Vidyadhar Shastri",
    title: "Vedic Jyotish & Muhurat Expert",
    about:
      "Traditional pandit practising Janam Kundli reading, career guidance and Vivah Muhurat selection trained in Sanskrit classics.",
    expertise: ["Janam Kundli", "Career", "Vivah Muhurat"],
    languages: ["Hindi", "Sanskrit", "English"],
    is_available: true,
  };
  const ananya = {
    slug: "ananya-dave",
    name: "Acharya Ananya Dave",
    title: "Kundli Matching & Prashna Shastra",
    about:
      "Jyotish acharya specialising in Ashtakoota Kundli matching and Prashna (horary) guidance with classical methods.",
    expertise: ["Kundli Matching", "Prashna"],
    languages: ["English", "Hindi", "Gujarati"],
    is_available: true,
  };
  const rakesh = {
    slug: "rakesh-mishra",
    name: "Dr. Rakesh Mishra",
    title: "Vedic Vastu & Corporate Astrology",
    about:
      "Vastu consultant and corporate astrologer advising on homes, workplaces and business timing using classical principles.",
    expertise: ["Vastu", "Corporate Astrology"],
    languages: ["Hindi", "English"],
    is_available: false,
  };

  test("classifies the directory rows into the Stitch filter chips", () => {
    expect(astrologerFilterCategories(vidyadhar)).toEqual(["vedic-kundli", "muhurat", "available"]);
    expect(astrologerFilterCategories(ananya)).toEqual(["vedic-kundli", "marriage", "available"]);
    expect(astrologerFilterCategories(rakesh)).toEqual(["vastu"]);
    expect(
      astrologerFilterCategories({
        name: "Generic Vedic Astrologer",
        title: "Vedic Astrologer",
        about: "Astrology consultation using classical methods.",
        expertise: ["Career Guidance"],
        is_available: true,
      }),
    ).toEqual(["available"]);
  });

  test("search keywords include bilingual terms and expertise", () => {
    const text = astrologerSearchText(vidyadhar);
    expect(text).toContain("vidyadhar-shastri");
    expect(text).toContain("Vivah Muhurat");
    expect(text).toContain("वैदिक कुंडली");
    expect(matchesSectionSearch(text, "muhurat")).toBe(true);
    expect(matchesSectionSearch(text, "sanskrit")).toBe(true);
    expect(matchesSectionSearch(text, "vastu")).toBe(false);
  });
});

describe("pooja categories and keywords", () => {
  const navagraha = {
    slug: "navagraha-shanti",
    name: "Navagraha Shanti Pooja",
    category: "navagraha",
    purpose: "Graha Shanti",
    description:
      "Harmonizes malefic planetary influences and strengthens benefic grahas in your natal chart.",
    mode: ["home", "online"],
    includes: ["Mode: At Home or Online Sankalp", "Samagri: Complete sacred dravya included"],
  };
  const rudrabhishek = {
    slug: "maha-rudrabhishek",
    name: "Maha Rudrabhishek Pooja",
    category: "rudrabhishek",
    purpose: "Shiva Aradhana",
    description:
      "Consecrated abhishek of Shiva with Panchamrit and Shukla Yajurveda Rudrashtadhyayi mantras.",
    mode: ["temple", "home"],
    includes: ["Mode: Temple Consecration or Home", "Ideal Timing: Pradosh or Somwar"],
  };
  const griha = {
    slug: "griha-pravesh-vastu",
    name: "Griha Pravesh & Vastu Shanti",
    category: "griha_pravesh",
    purpose: "Vastu & Home",
    description:
      "Purification of new dwelling, Havan, and Vastu Purusha invocation for domestic peace and abundance.",
    mode: ["home"],
    includes: ["Mode: At Premises (Custom Muhurat)", "Complete Vastu mandala & Havan samagri"],
  };

  test("classifies the pooja rows into the Stitch filter chips", () => {
    expect(pujaFilterCategories(navagraha)).toEqual(["graha-shanti", "online"]);
    expect(pujaFilterCategories(rudrabhishek)).toEqual(["shiva"]);
    expect(pujaFilterCategories(griha)).toEqual(["vastu-home"]);
    expect(
      pujaFilterCategories({
        slug: "shiv-abhishek",
        category: "shiv_abhishek",
        name: "Shiv Abhishek",
        mode: ["home"],
      }),
    ).toEqual(["shiva"]);
    expect(
      pujaFilterCategories({
        slug: "griha-pravesh",
        category: "griha_pravesh",
        mode: ["home"],
      }),
    ).toEqual(["vastu-home"]);
  });

  test("search keywords include the puja fields and Hindi synonyms", () => {
    const text = pujaSearchText(navagraha);
    expect(text).toContain("Navagraha Shanti Pooja");
    expect(text).toContain("online");
    expect(text).toContain("ऑनलाइन संकल्प");
    expect(matchesSectionSearch(pujaSearchText(rudrabhishek), "rudrabhishek")).toBe(true);
    expect(matchesSectionSearch(pujaSearchText(griha), "vastu")).toBe(true);
  });
});

describe("section search copy", () => {
  test("count templates fill shown and total in both languages", () => {
    expect(formatSectionCount(SECTION_SEARCH_UI.en.statusTemplates.consultations, 2, 3)).toBe(
      "Showing 2 of 3 scholars",
    );
    expect(formatSectionCount(SECTION_SEARCH_UI.hi.statusTemplates.poojan, 1, 3)).toBe(
      "कुल 3 पूजाओं में से 1 दिखाई जा रही हैं",
    );
  });

  test("both languages define every chip label and empty state", () => {
    for (const lang of ["en", "hi"] as const) {
      const ui = SECTION_SEARCH_UI[lang];
      expect(ui.formLabels.calculators).toBeTruthy();
      expect(ui.formLabels.consultations).toBeTruthy();
      expect(ui.formLabels.poojan).toBeTruthy();
      expect(ui.consultations.filterLabels.all).toBeTruthy();
      expect(ui.consultations.filterLabels["vedic-kundli"]).toBeTruthy();
      expect(ui.consultations.filterLabels.available).toBeTruthy();
      expect(ui.poojan.filterLabels.online).toBeTruthy();
      expect(ui.calculators.categoryLabels["sun-moon-fun"]).toBeTruthy();
      expect(ui.calculators.homeAriaLabel).toBeTruthy();
      expect(ui.calculators.emptyText).toBeTruthy();
      expect(ui.poojan.emptyText).toBeTruthy();
    }
  });

  test("owner copy fixes: calculator lede and gemstones CTA are theme-safe", () => {
    const hubs = readFileSync(join(import.meta.dir, "../src/lib/i18n/hubs.ts"), "utf8");
    expect(hubs).not.toContain("(/api/v1)");
    const gemstones = readFileSync(join(import.meta.dir, "../src/pages/gemstones.astro"), "utf8");
    expect(gemstones).not.toContain("lockDark");
    expect(gemstones).toContain("color: var(--color-on-primary)");
    expect(gemstones).toContain("background: var(--color-primary)");
  });
});
