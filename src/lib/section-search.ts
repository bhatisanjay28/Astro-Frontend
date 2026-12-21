/**
 * Pure helpers for the Universal Section Search (home + hub pages).
 *
 * Build-time page code derives filter categories and keyword strings from the
 * real API rows, then the client filter matches those strings. Framework-free
 * so the classification and Devanagari-safe token matching are unit-tested in
 * scripts/section-search.test.ts.
 */
import type {
  AstrologerFilterCategory,
  CalculatorFilterCategory,
  PoojanFilterCategory,
} from "./i18n/section-search";

export const CALCULATOR_CATEGORY_ORDER: CalculatorFilterCategory[] = [
  "birth-charts",
  "doshas-transits",
  "numerology",
  "sun-moon-fun",
];

export const CALCULATOR_CATEGORY_BY_SLUG: Record<string, CalculatorFilterCategory> = {
  rashi: "birth-charts",
  nakshatra: "birth-charts",
  lagna: "birth-charts",
  "vimshottari-dasha": "birth-charts",
  karakas: "birth-charts",
  "ishta-devata": "birth-charts",
  "sade-sati": "doshas-transits",
  "mangal-dosha": "doshas-transits",
  "kaal-sarp": "doshas-transits",
  transits: "doshas-transits",
  numerology: "numerology",
  "destiny-number": "numerology",
  "lo-shu": "numerology",
  "name-numerology": "numerology",
  "mobile-numerology": "numerology",
  "vehicle-number": "numerology",
  "moon-phase": "sun-moon-fun",
  "sun-sign": "sun-moon-fun",
  age: "sun-moon-fun",
  "name-compatibility": "sun-moon-fun",
  love: "sun-moon-fun",
  friendship: "sun-moon-fun",
  flames: "sun-moon-fun",
};

export const CALCULATOR_SEARCH_KEYWORDS: Record<string, string> = {
  rashi: "rashi moon sign chandra rashifal राशि चंद्र राशिफल",
  nakshatra: "nakshatra lunar mansion birth star pada नक्षत्र",
  lagna: "lagna rising sign ascendant north_east लग्न",
  "sade-sati": "shani sadesati sade sati saturn transit साढ़े साती शनि",
  "mangal-dosha": "mangal mangaldosha dosha manglik mars मंगल दोष मांगलिक",
  "kaal-sarp": "kaal kaalsarp sarp yoga rahu ketu काल सर्प",
  numerology: "vedic numerology mulank bhagyank namank वैदिक अंक ज्योतिष मूलांक भाग्यांक",
  "destiny-number": "destiny number bhagyank भाग्यांक",
  "lo-shu": "lo loshu shu grid लो शु",
  "name-numerology": "name namenumerology numerology chaldean नाम अंक",
  "mobile-numerology": "mobile mobilenumerology numerology phone मोबाइल अंक",
  "vehicle-number": "lucky vehicle vehiclenumber number car bike शुभ वाहन अंक",
  "moon-phase": "moon moonphase phase tithi chandra चंद्र कला",
  "sun-sign": "sun sunsign sign surya rashi सूर्य राशि",
  age: "age agecalculator calculator birthday आयु",
  "name-compatibility": "name namecompatibility compatibility matching नाम मिलान",
  love: "love compatibility fun प्रेम मिलान",
  friendship: "friendship fun मित्रता",
  flames: "flames fun game फ्लेम्स",
  "vimshottari-dasha": "vimshottari vimshottaridasha dasha mahadasha antardasha विंशोत्तरी दशा",
  karakas: "atmakaraka darakaraka jaimini आत्मकारक दराकारक",
  "ishta-devata": "ishta ishtadevata devata deity इष्ट देवता",
  transits: "current transit transits chart gochar वर्तमान गोचर",
};

/** Extract the tool slug from a calculator href (`/calculators/rashi/` -> `rashi`). */
export function calculatorSlugFromHref(href: string | undefined | null): string {
  const clean = (href ?? "").split(/[?#]/)[0].replace(/\/+$/, "");
  const segment = clean.split("/").filter(Boolean).pop() ?? "";
  return segment === "calculators" ? "" : segment;
}

export function calculatorCategory(slug: string): CalculatorFilterCategory | null {
  return CALCULATOR_CATEGORY_BY_SLUG[slug] ?? null;
}

export function calculatorSearchKeywords(slug: string): string {
  return CALCULATOR_SEARCH_KEYWORDS[slug] ?? "";
}

export function normalizeSectionText(value: string): string {
  return value.normalize("NFC").toLowerCase().replace(/['’]/g, "").replace(/\s+/g, " ").trim();
}

export function sectionSearchWords(value: string): string[] {
  return normalizeSectionText(value)
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter(Boolean);
}

export function sectionSearchTokens(query: string): string[] {
  return sectionSearchWords(query).slice(0, 8);
}

const DEVANAGARI = /[\u0900-\u097F]/u;

/**
 * Latin queries match whole words or at least a 3-character word prefix, so
 * short queries like "om"/"lo" cannot match the middle of unrelated words
 * ("compatibility", "numerology"). Devanagari queries keep substring matching
 * because inflected/compound forms commonly share stems.
 */
export function matchesSectionSearch(haystack: string, query: string): boolean {
  const tokens = sectionSearchTokens(query);
  if (tokens.length === 0) return true;
  const text = normalizeSectionText(haystack);
  const words = sectionSearchWords(haystack);
  return tokens.every((token) => {
    if (DEVANAGARI.test(token)) return text.includes(token);
    if (words.includes(token)) return true;
    if (token.length < 3) return false;
    return words.some((word) => word.startsWith(token));
  });
}

export interface AstrologerSearchLike {
  slug?: string | null;
  name?: string | null;
  title?: string | null;
  title_hi?: string | null;
  about?: string | null;
  about_hi?: string | null;
  expertise?: string[] | null;
  languages?: string[] | null;
  availability_label?: string | null;
  availability_label_hi?: string | null;
  is_available?: boolean;
}

export function astrologerFilterCategories(a: AstrologerSearchLike): AstrologerFilterCategory[] {
  const text = normalizeSectionText(
    [
      a.slug,
      a.name,
      a.title,
      a.title_hi,
      a.about,
      a.about_hi,
      ...(a.expertise ?? []),
      ...(a.languages ?? []),
    ]
      .filter(Boolean)
      .join(" "),
  );
  const out: AstrologerFilterCategory[] = [];
  // Keep this chip specific to natal-chart / horary practice. Generic words
  // like "Jyotish", "Astrologer" or "Astrology" are not enough (a Vastu or
  // corporate astrologer may carry them without practising Kundli reading).
  if (/(kundli|kundali|horoscope|prashna|rashi|nakshatra)/.test(text)) {
    out.push("vedic-kundli");
  }
  if (/(matching|marriage|ashtakoota|guna|compatib|wedding)/.test(text)) {
    out.push("marriage");
  }
  if (/(muhurat|muhurta|auspicious timing|shubh)/.test(text)) {
    out.push("muhurat");
  }
  if (/(vastu)/.test(text)) {
    out.push("vastu");
  }
  if (a.is_available) {
    out.push("available");
  }
  return out;
}

export function astrologerSearchText(a: AstrologerSearchLike): string {
  const categories = astrologerFilterCategories(a);
  const categoryTerms: string[] = [];
  if (categories.includes("vedic-kundli")) {
    categoryTerms.push("वैदिक कुंडली कुंडली कुंडलि ज्योतिष वैदिक ज्योतिष kundali");
  }
  if (categories.includes("marriage")) {
    categoryTerms.push("विवाह मिलान मैचिंग विवाह मिलान");
  }
  if (categories.includes("muhurat")) {
    categoryTerms.push("मुहूर्त शुभ मुहूर्त");
  }
  if (categories.includes("vastu")) {
    categoryTerms.push("वास्तु वास्तु शास्त्र");
  }
  if (categories.includes("available")) {
    categoryTerms.push("उपलब्ध बुकिंग available booking");
  }
  return [
    a.slug,
    a.name,
    a.title,
    a.title_hi,
    a.about,
    a.about_hi,
    ...(a.expertise ?? []),
    ...(a.languages ?? []),
    a.availability_label,
    a.availability_label_hi,
    ...categories,
    ...categoryTerms,
  ]
    .filter(Boolean)
    .join(" ");
}

export interface PujaSearchLike {
  slug?: string | null;
  category?: string | null;
  purpose?: string | null;
  name?: string | null;
  name_hi?: string | null;
  description?: string | null;
  description_hi?: string | null;
  mode?: string[] | null;
  includes?: string[] | null;
  muhurat_note?: string | null;
}

function pujaCategoriesForText(text: string, mode: string[] = []): PoojanFilterCategory[] {
  const out: PoojanFilterCategory[] = [];
  if (/(navagraha|graha|grah)/.test(text)) out.push("graha-shanti");
  if (/(shiv|rudra|mahadev)/.test(text)) out.push("shiva");
  if (/(vastu|griha pravesh|gruha pravesh|housewarming|dwelling)/.test(text)) {
    out.push("vastu-home");
  }
  if (mode.some((m) => normalizeSectionText(m) === "online") || text.includes("online")) {
    out.push("online");
  }
  return out;
}

export function pujaFilterCategories(p: PujaSearchLike): PoojanFilterCategory[] {
  const text = normalizeSectionText(
    [
      p.slug,
      p.category?.replace(/_/g, " "),
      p.purpose,
      p.name,
      p.name_hi,
      p.description,
      p.description_hi,
      ...(p.mode ?? []),
      ...(p.includes ?? []),
      p.muhurat_note,
    ]
      .filter(Boolean)
      .join(" "),
  );
  return pujaCategoriesForText(text, p.mode ?? []);
}

export function pujaSearchText(p: PujaSearchLike): string {
  const categories = pujaFilterCategories(p);
  const terms: string[] = [];
  if (categories.includes("graha-shanti")) terms.push("ग्रह शांति नवग्रह");
  if (categories.includes("shiva")) terms.push("शिव आराधना रुद्राभिषेक");
  if (categories.includes("vastu-home")) terms.push("वास्तु गृह प्रवेश");
  if (categories.includes("online")) terms.push("ऑनलाइन संकल्प");
  return [
    p.slug,
    p.category?.replace(/_/g, " "),
    p.purpose,
    p.name,
    p.name_hi,
    p.description,
    p.description_hi,
    ...(p.mode ?? []),
    ...(p.includes ?? []),
    p.muhurat_note,
    ...categories,
    ...terms,
  ]
    .filter(Boolean)
    .join(" ");
}
