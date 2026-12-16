import { PERIOD_LABEL } from "./horoscope-l10n";

// The sign icons are in zodiac-icons.ts, drawn by ZodiacIcon.astro.
export const HOROSCOPE_SIGNS = [
  { slug: "aries", hi: "मेष", en: "Mesh (Aries)", zodiac: "Aries", lord: "Mars" },
  {
    slug: "taurus",
    hi: "वृषभ",
    en: "Vrishabha (Taurus)",
    zodiac: "Taurus",
    lord: "Venus",
  },
  {
    slug: "gemini",
    hi: "मिथुन",
    en: "Mithun (Gemini)",
    zodiac: "Gemini",
    lord: "Mercury",
  },
  {
    slug: "cancer",
    hi: "कर्क",
    en: "Karka (Cancer)",
    zodiac: "Cancer",
    lord: "Moon",
  },
  { slug: "leo", hi: "सिंह", en: "Simha (Leo)", zodiac: "Leo", lord: "Sun" },
  {
    slug: "virgo",
    hi: "कन्या",
    en: "Kanya (Virgo)",
    zodiac: "Virgo",
    lord: "Mercury",
  },
  { slug: "libra", hi: "तुला", en: "Tula (Libra)", zodiac: "Libra", lord: "Venus" },
  {
    slug: "scorpio",
    hi: "वृश्चिक",
    en: "Vrishchika (Scorpio)",
    zodiac: "Scorpio",
    lord: "Mars",
  },
  {
    slug: "sagittarius",
    hi: "धनु",
    en: "Dhanu (Sagittarius)",
    zodiac: "Sagittarius",
    lord: "Jupiter",
  },
  {
    slug: "capricorn",
    hi: "मकर",
    en: "Makar (Capricorn)",
    zodiac: "Capricorn",
    lord: "Saturn",
  },
  {
    slug: "aquarius",
    hi: "कुम्भ",
    en: "Kumbha (Aquarius)",
    zodiac: "Aquarius",
    lord: "Saturn",
  },
  {
    slug: "pisces",
    hi: "मीन",
    en: "Meen (Pisces)",
    zodiac: "Pisces",
    lord: "Jupiter",
  },
];

export const HOROSCOPE_PERIODS = Object.keys(PERIOD_LABEL.en);
export type HoroscopeSign = (typeof HOROSCOPE_SIGNS)[number];
