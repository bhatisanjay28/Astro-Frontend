/**
 * Canonical 23-tool calculator catalogue used by the /calculators/ hub and
 * audited against the page registry in calculators/[tool].astro by
 * scripts/section-search.test.ts. API `content_blocks.calculators` rows are
 * presentation overrides only (icons/descriptions/CTA); they never decide
 * whether a tool exists in the hub list.
 */
export interface CalculatorCatalogEntry {
  slug: string;
  title: string;
  hi: string;
}

export const CALCULATOR_CATALOG: CalculatorCatalogEntry[] = [
  { slug: "rashi", title: "Rashi Calculator", hi: "राशि कैलकुलेटर" },
  { slug: "nakshatra", title: "Nakshatra Calculator", hi: "नक्षत्र" },
  { slug: "lagna", title: "Rising Sign (Lagna)", hi: "लग्न" },
  { slug: "sade-sati", title: "Shani Sade Sati", hi: "साढ़े साती" },
  { slug: "mangal-dosha", title: "Mangal Dosha Check", hi: "मंगल दोष" },
  { slug: "kaal-sarp", title: "Kaal Sarp Yoga", hi: "काल सर्प" },
  { slug: "numerology", title: "Vedic Numerology", hi: "वैदिक अंक ज्योतिष" },
  { slug: "vimshottari-dasha", title: "Vimshottari Dasha", hi: "विंशोत्तरी दशा" },
  { slug: "lo-shu", title: "Lo Shu Grid", hi: "लो शु" },
  { slug: "destiny-number", title: "Destiny Number (Bhagyank)", hi: "भाग्यांक" },
  { slug: "moon-phase", title: "Moon Phase", hi: "चंद्र कला" },
  { slug: "sun-sign", title: "Sun Sign (Surya Rashi)", hi: "सूर्य राशि" },
  { slug: "name-numerology", title: "Name Numerology", hi: "नाम अंक" },
  { slug: "mobile-numerology", title: "Mobile Numerology", hi: "मोबाइल अंक" },
  { slug: "vehicle-number", title: "Lucky Vehicle Number", hi: "शुभ वाहन अंक" },
  { slug: "age", title: "Age Calculator", hi: "आयु यंत्र" },
  { slug: "name-compatibility", title: "Name Compatibility", hi: "नाम मिलान" },
  { slug: "love", title: "Love Compatibility (fun)", hi: "प्रेम मिलान" },
  { slug: "friendship", title: "Friendship (fun)", hi: "मित्रता" },
  { slug: "flames", title: "FLAMES (fun)", hi: "फ्लेम्स" },
  { slug: "karakas", title: "Atmakaraka / Darakaraka", hi: "आत्मकारक / दराकारक" },
  { slug: "ishta-devata", title: "Ishta Devata", hi: "इष्ट देवता" },
  { slug: "transits", title: "Current Transit Chart", hi: "वर्तमान गोचर" },
];

const ORDER = new Set(CALCULATOR_CATALOG.map((entry) => entry.slug));

/** True when the slug belongs to the canonical 23-tool catalogue. */
export function isCatalogCalculator(slug: string): boolean {
  return ORDER.has(slug);
}
