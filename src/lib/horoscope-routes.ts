import { PERIOD_LABEL } from "./horoscope-l10n";

export const HOROSCOPE_SIGNS = [
  { slug: "aries", symbol: "♈", hi: "मेष", en: "Mesh (Aries)", zodiac: "Aries", lord: "Mars" },
  {
    slug: "taurus",
    symbol: "♉",
    hi: "वृषभ",
    en: "Vrishabha (Taurus)",
    zodiac: "Taurus",
    lord: "Venus",
  },
  {
    slug: "gemini",
    symbol: "♊",
    hi: "मिथुन",
    en: "Mithun (Gemini)",
    zodiac: "Gemini",
    lord: "Mercury",
  },
  {
    slug: "cancer",
    symbol: "♋",
    hi: "कर्क",
    en: "Karka (Cancer)",
    zodiac: "Cancer",
    lord: "Moon",
  },
  { slug: "leo", symbol: "♌", hi: "सिंह", en: "Simha (Leo)", zodiac: "Leo", lord: "Sun" },
  {
    slug: "virgo",
    symbol: "♍",
    hi: "कन्या",
    en: "Kanya (Virgo)",
    zodiac: "Virgo",
    lord: "Mercury",
  },
  { slug: "libra", symbol: "♎", hi: "तुला", en: "Tula (Libra)", zodiac: "Libra", lord: "Venus" },
  {
    slug: "scorpio",
    symbol: "♏",
    hi: "वृश्चिक",
    en: "Vrishchika (Scorpio)",
    zodiac: "Scorpio",
    lord: "Mars",
  },
  {
    slug: "sagittarius",
    symbol: "♐",
    hi: "धनु",
    en: "Dhanu (Sagittarius)",
    zodiac: "Sagittarius",
    lord: "Jupiter",
  },
  {
    slug: "capricorn",
    symbol: "♑",
    hi: "मकर",
    en: "Makar (Capricorn)",
    zodiac: "Capricorn",
    lord: "Saturn",
  },
  {
    slug: "aquarius",
    symbol: "♒",
    hi: "कुम्भ",
    en: "Kumbha (Aquarius)",
    zodiac: "Aquarius",
    lord: "Saturn",
  },
  {
    slug: "pisces",
    symbol: "♓",
    hi: "मीन",
    en: "Meen (Pisces)",
    zodiac: "Pisces",
    lord: "Jupiter",
  },
];

export const HOROSCOPE_PERIODS = Object.keys(PERIOD_LABEL.en);
export type HoroscopeSign = (typeof HOROSCOPE_SIGNS)[number];
