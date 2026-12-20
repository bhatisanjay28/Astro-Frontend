/**
 * Site-wide top-nav search vocabulary + category definitions.
 * One dictionary per language; the search index builder and SiteSearch
 * component both read from here so categories/labels never drift.
 */
import type { Lang } from "../i18n";

export type SearchCategoryId =
  | "tools"
  | "panchang"
  | "horoscope"
  | "astrologers"
  | "poojan"
  | "articles"
  | "vastu"
  | "pages";

export interface SearchCategoryCopy {
  label: string;
  short: string;
}

export const SEARCH_CATEGORY_ORDER: SearchCategoryId[] = [
  "tools",
  "panchang",
  "horoscope",
  "astrologers",
  "poojan",
  "articles",
  "vastu",
  "pages",
];

export const SEARCH: Record<
  Lang,
  {
    placeholder: string;
    ariaLabel: string;
    clear: string;
    scopeTitle: string;
    navigate: string;
    open: string;
    esc: string;
    footer: string;
    loading: string;
    unavailable: string;
    noResults: (query: string) => string;
    noResultsHint: string;
    results: (n: number) => string;
    trendingHeading: string;
    quickJumpHeading: string;
    panchangCardTitle: string;
    panchangCardDesc: string;
    panchangCardCta: string;
    consultCardTitle: string;
    consultCardDesc: string;
    consultCardCta: string;
    openResult: (title: string) => string;
    categories: Record<"all" | SearchCategoryId, SearchCategoryCopy>;
    badges: Record<SearchCategoryId, string>;
    fallbackDesc: Record<SearchCategoryId, string>;
    trending: Array<{ label: string; query: string }>;
    homeDesc: string;
    cityDesc: (city: string) => string;
    astrologerDesc: (title: string, years: string, languages: string) => string;
    pujaDesc: (name: string) => string;
    blogDesc: string;
    learnDesc: string;
    compatDesc: string;
    keywordPhrases: Record<string, string>;
  }
> = {
  en: {
    placeholder: "Search Kundli, Panchang…",
    ariaLabel: "Search Vyotish",
    clear: "Clear search",
    scopeTitle: "Cycle search category",
    navigate: "navigate",
    open: "open",
    esc: "Esc to close",
    footer: "Lahiri Ayanamsha • 23 free calculators • ~70,000 cities",
    loading: "Loading search…",
    unavailable: "Search is temporarily unavailable. Please try again.",
    noResults: (query) => `No results for "${query}"`,
    noResultsHint: "Try searching for Kundli, Panchang, Horoscope, or a city name.",
    results: (n) => `${n} ${n === 1 ? "result" : "results"}`,
    trendingHeading: "Trending searches",
    quickJumpHeading: "Quick jump",
    panchangCardTitle: "Today's Panchang",
    panchangCardDesc: "Daily tithi, nakshatra, sunrise and Rahu Kaal for your city.",
    panchangCardCta: "Open Panchang",
    consultCardTitle: "Consult a Scholar",
    consultCardDesc: "Browse astrologer profiles and request a consultation.",
    consultCardCta: "View astrologers",
    openResult: (title) => `Open ${title}`,
    categories: {
      all: { label: "All", short: "All" },
      tools: { label: "Free Calculators", short: "Tools" },
      panchang: { label: "Panchang & Muhurat", short: "Panchang" },
      horoscope: { label: "Horoscope", short: "Horoscope" },
      astrologers: { label: "Consultations", short: "Astrologers" },
      poojan: { label: "Poojan", short: "Poojan" },
      articles: { label: "Blog", short: "Blog" },
      vastu: { label: "Vastu", short: "Vastu" },
      pages: { label: "Pages", short: "Pages" },
    },
    badges: {
      tools: "Free",
      panchang: "Daily",
      horoscope: "Daily",
      astrologers: "Profile",
      poojan: "Pooja",
      articles: "Guide",
      vastu: "Vastu",
      pages: "Page",
    },
    fallbackDesc: {
      tools: "Free calculator with an instant result and plain-language explanation.",
      panchang: "Daily panchang and muhurat timings for your city.",
      horoscope: "Daily, weekly, monthly and yearly horoscope reading.",
      astrologers: "Astrologer profile and consultation request.",
      poojan: "Pooja details, inclusions and booking request.",
      articles: "Vedic astrology article and study guide on Vyotish.",
      vastu: "Vastu guidance, tools and traditional room planning.",
      pages: "Vyotish site page.",
    },
    trending: [
      { label: "Janam Kundli", query: "Janam Kundli" },
      { label: "Today's Panchang", query: "Today's Panchang" },
      { label: "36 Guna Milan", query: "36 Guna Milan" },
      { label: "Shani Sade Sati", query: "Shani Sade Sati" },
      { label: "Abhijit Muhurat", query: "Abhijit Muhurat" },
      { label: "Mangal Dosha", query: "Mangal Dosha" },
    ],
    homeDesc: "Vyotish home — Vedic astrology, panchang, kundli and consultations.",
    cityDesc: (city) => `Daily panchang for ${city}: tithi, nakshatra, sunrise and Rahu Kaal.`,
    astrologerDesc: (title, years, languages) =>
      `${title || "Vedic astrologer"} · ${years} yrs · ${languages}`,
    pujaDesc: (name) => `Pooja details, inclusions and booking for ${name}.`,
    blogDesc: "Article on Vyotish Blog — Vedic astrology explained.",
    learnDesc: "Learn astrology guide from Vyotish.",
    compatDesc: "Zodiac sign compatibility reading and score.",
    keywordPhrases: {
      home: "vyotish home",
      kundli: "janam kundli free kundli birth chart kundli",
      matching: "36 guna milan kundli matching ashtakoota matching",
      panchang: "today panchang daily panchang panchang city today's panchang",
      muhurat: "abhijit muhurat shubh muhurat muhurat finder today's muhurat",
      horoscope: "horoscope rashifal daily horoscope moon sign today's horoscope",
      "sade-sati": "shani sade sati sade sati shani",
      "mangal-dosha": "mangal dosha manglik dosha manglik",
      poojan: "pooja puja booking poojan",
      navagraha: "navagraha shanti pooja puja",
    },
  },
  hi: {
    placeholder: "कुंडली, पंचांग खोजें…",
    ariaLabel: "व्योतिष में खोजें",
    clear: "खोज साफ़ करें",
    scopeTitle: "खोज श्रेणी बदलें",
    navigate: "चलें",
    open: "खोलें",
    esc: "बंद करने के लिए Esc",
    footer: "लहरी अयनांश • 23 मुफ्त गणना यंत्र • ~70,000 शहर",
    loading: "खोज लोड हो रही है…",
    unavailable: "खोज अभी उपलब्ध नहीं है। कृपया फिर से प्रयास करें।",
    noResults: (query) => `"${query}" के लिए कोई परिणाम नहीं`,
    noResultsHint: "कुंडली, पंचांग, राशिफल या किसी शहर का नाम खोजकर देखें।",
    results: (n) => `${n} परिणाम`,
    trendingHeading: "लोकप्रिय खोजें",
    quickJumpHeading: "तुरंत जाएँ",
    panchangCardTitle: "आज का पंचांग",
    panchangCardDesc: "अपने शहर के लिए दैनिक तिथि, नक्षत्र, सूर्योदय और राहु काल।",
    panchangCardCta: "पंचांग खोलें",
    consultCardTitle: "ज्योतिषी से परामर्श",
    consultCardDesc: "ज्योतिषी प्रोफ़ाइल देखें और परामर्श का अनुरोध करें।",
    consultCardCta: "ज्योतिषी देखें",
    openResult: (title) => `${title} खोलें`,
    categories: {
      all: { label: "सभी", short: "सभी" },
      tools: { label: "मुफ्त गणना यंत्र", short: "यंत्र" },
      panchang: { label: "पंचांग और मुहूर्त", short: "पंचांग" },
      horoscope: { label: "राशिफल", short: "राशिफल" },
      astrologers: { label: "परामर्श", short: "ज्योतिषी" },
      poojan: { label: "पूजन", short: "पूजन" },
      articles: { label: "ब्लॉग", short: "ब्लॉग" },
      vastu: { label: "वास्तु", short: "वास्तु" },
      pages: { label: "पृष्ठ", short: "पृष्ठ" },
    },
    badges: {
      tools: "मुफ्त",
      panchang: "दैनिक",
      horoscope: "दैनिक",
      astrologers: "प्रोफ़ाइल",
      poojan: "पूजा",
      articles: "लेख",
      vastu: "वास्तु",
      pages: "पृष्ठ",
    },
    fallbackDesc: {
      tools: "मुफ्त गणना यंत्र — तुरंत परिणाम और सरल भाषा में व्याख्या।",
      panchang: "आपके शहर के लिए दैनिक पंचांग और मुहूर्त समय।",
      horoscope: "दैनिक, साप्ताहिक, मासिक और वार्षिक राशिफल।",
      astrologers: "ज्योतिषी प्रोफ़ाइल और परामर्श अनुरोध।",
      poojan: "पूजा विवरण, सामग्री और बुकिंग अनुरोध।",
      articles: "व्योतिष पर वैदिक ज्योतिष लेख और अध्ययन मार्गदर्शिका।",
      vastu: "वास्तु मार्गदर्शन, उपकरण और पारंपरिक कक्ष नियोजन।",
      pages: "व्योतिष का पृष्ठ।",
    },
    trending: [
      { label: "जन्म कुंडली", query: "जन्म कुंडली" },
      { label: "आज का पंचांग", query: "आज का पंचांग" },
      { label: "36 गुण मिलान", query: "36 गुण मिलान" },
      { label: "शनि साढ़े साती", query: "शनि साढ़े साती" },
      { label: "अभिजीत मुहूर्त", query: "अभिजीत मुहूर्त" },
      { label: "मंगल दोष", query: "मंगल दोष" },
    ],
    homeDesc: "व्योतिष मुखपृष्ठ — वैदिक ज्योतिष, पंचांग, कुंडली और परामर्श।",
    cityDesc: (city) => `${city} का दैनिक पंचांग: तिथि, नक्षत्र, सूर्योदय और राहु काल।`,
    astrologerDesc: (title, years, languages) =>
      `${title || "वैदिक ज्योतिषी"} · ${years} वर्ष · ${languages}`,
    pujaDesc: (name) => `${name} की पूजा विवरण, सामग्री और बुकिंग।`,
    blogDesc: "व्योतिष ब्लॉग पर लेख — वैदिक ज्योतिष की सरल व्याख्या।",
    learnDesc: "व्योतिष से ज्योतिष सीखने की मार्गदर्शिका।",
    compatDesc: "राशि अनुकूलता वाचन और स्कोर।",
    keywordPhrases: {
      home: "व्योतिष मुखपृष्ठ",
      kundli: "जन्म कुंडली मुफ्त कुंडली कुंडली",
      matching: "36 गुण मिलान कुंडली मिलान अष्टकूट मिलान",
      panchang: "आज का पंचांग दैनिक पंचांग पंचांग शहर",
      muhurat: "अभिजीत मुहूर्त शुभ मुहूर्त मुहूर्त",
      horoscope: "राशिफल आज का राशिफल दैनिक राशिफल राशि फल",
      "sade-sati": "शनि साढ़े साती साढ़े साती शनि",
      "mangal-dosha": "मंगल दोष मांगलिक दोष मांगलिक",
      poojan: "पूजा पूजन बुकिंग",
      navagraha: "नवग्रह शांति पूजा",
    },
  },
};
