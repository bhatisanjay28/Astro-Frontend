/**
 * /sitemap/ + /hi/sitemap/ page strings (S39) and the bilingual label maps
 * the shared entry builder (lib/sitemap-entries.ts) uses for static pages and
 * calculator tools.
 *
 * Calculator labels mirror the registry inside
 * src/pages/calculators/[tool].astro getStaticPaths — that registry is not
 * importable from a lib module, so keep the two in sync when a tool title
 * changes (the dev-server verification diffs them via /sitemap/).
 */
import type { Lang } from "../i18n";
import type { SitemapGroup } from "../sitemap-entries";

interface Bilingual {
  en: string;
  hi: string;
}

/** HTML sitemap sections, in render order (top of page first). */
export const SITEMAP_GROUP_ORDER: SitemapGroup[] = [
  "home",
  "horoscope",
  "panchang",
  "calculators",
  "compatibility",
  "learn",
  "blog",
  "tools",
  "consultations",
  "poojan",
  "pages",
];

/** Section headings (EN page uses English names, HI page Hindi names). */
export const SITEMAP_GROUP_LABELS: Record<SitemapGroup, Bilingual> = {
  home: { en: "Home", hi: "होम" },
  horoscope: { en: "Horoscope (Rashiphal)", hi: "राशिफल" },
  panchang: { en: "Panchang by city", hi: "शहर के अनुसार पंचांग" },
  calculators: { en: "Calculators", hi: "कैलकुलेटर" },
  compatibility: { en: "Zodiac compatibility", hi: "राशियों की अनुकूलता" },
  learn: { en: "Learn astrology", hi: "ज्योतिष सीखें" },
  blog: { en: "Blog", hi: "ब्लॉग" },
  tools: { en: "Kundli, Matching & Muhurat", hi: "कुंडली, मिलान और मुहूर्त" },
  consultations: { en: "Consultations", hi: "परामर्श" },
  poojan: { en: "Poojan", hi: "पूजन" },
  pages: { en: "Site pages", hi: "साइट के पेज" },
};

/** Anchor text per static path ("" = the EN home apex URL). Keys mirror
 * STATIC_PATHS in lib/sitemap-entries.ts. */
export const SITEMAP_PATH_LABELS: Record<string, Bilingual> = {
  "": { en: "Home", hi: "होम" },
  "/about": { en: "About Vyotish", hi: "व्योतिष के बारे में" },
  "/astrology": { en: "Astrology", hi: "ज्योतिष" },
  "/astrology/learn": { en: "Learn Vedic Astrology", hi: "वैदिक ज्योतिष सीखें" },
  "/blog": { en: "Blog", hi: "ब्लॉग" },
  "/calculators": { en: "Calculators", hi: "कैलकुलेटर" },
  "/compatibility": { en: "Zodiac Sign Compatibility", hi: "राशियों की अनुकूलता" },
  "/consultations": { en: "Consultations", hi: "ज्योतिष परामर्श" },
  "/contact": { en: "Contact", hi: "संपर्क करें" },
  "/disclaimer": { en: "Astrological Disclaimer", hi: "ज्योतिषीय अस्वीकरण" },
  "/horoscope": { en: "Horoscope (Rashiphal)", hi: "राशिफल" },
  "/kundli": { en: "Free Kundli", hi: "मुफ़्त कुंडली" },
  "/matching": { en: "Kundli Matching", hi: "कुंडली मिलान" },
  "/muhurat": { en: "Muhurat", hi: "मुहूर्त" },
  "/panchang": { en: "Panchang", hi: "पंचांग" },
  "/poojan": { en: "Poojan (Puja Booking)", hi: "पूजन (पूजा बुकिंग)" },
  "/privacy": { en: "Privacy Policy", hi: "गोपनीयता नीति" },
  "/refund": { en: "Refund & Cancellation", hi: "रिफ़ंड और रद्दीकरण" },
  "/sitemap": { en: "Sitemap", hi: "साइटमैप" },
  "/terms": { en: "Terms of Use", hi: "उपयोग की शर्तें" },
};

/** Calculator tool labels (S39-4: meaningful anchors on the HTML sitemap). */
export const SITEMAP_TOOL_LABELS: Record<string, Bilingual> = {
  rashi: { en: "Rashi Calculator", hi: "चंद्र राशि कैलकुलेटर" },
  nakshatra: { en: "Nakshatra Calculator", hi: "नक्षत्र कैलकुलेटर" },
  lagna: { en: "Rising Sign (Lagna) Calculator", hi: "लग्न कैलकुलेटर" },
  "vimshottari-dasha": { en: "Vimshottari Dasha Calculator", hi: "विंशोत्तरी दशा कैलकुलेटर" },
  "sade-sati": { en: "Shani Sade Sati Check", hi: "साढ़े साती जाँच" },
  "mangal-dosha": { en: "Mangal Dosha Check", hi: "मंगल दोष जाँच" },
  "kaal-sarp": { en: "Kaal Sarp Yoga Check", hi: "काल सर्प योग जाँच" },
  karakas: { en: "Atmakaraka & Jaimini Karakas", hi: "आत्मकारक और जैमिनी कारक" },
  "ishta-devata": { en: "Ishta Devata Calculator", hi: "इष्ट देवता कैलकुलेटर" },
  transits: { en: "Current Transit Chart", hi: "वर्तमान गोचर कुंडली" },
  "moon-phase": { en: "Moon Phase Calculator", hi: "चंद्र कला कैलकुलेटर" },
  "sun-sign": { en: "Sun Sign Calculator", hi: "सूर्य राशि कैलकुलेटर" },
  numerology: { en: "Vedic Numerology", hi: "वैदिक अंक ज्योतिष" },
  "destiny-number": { en: "Destiny Number (Bhagyank)", hi: "भाग्यांक कैलकुलेटर" },
  "lo-shu": { en: "Lo Shu Grid", hi: "लो शु ग्रिड" },
  "vehicle-number": { en: "Lucky Vehicle Number", hi: "शुभ वाहन अंक" },
  "name-numerology": { en: "Lucky Name Numerology", hi: "शुभ नाम अंक ज्योतिष" },
  "mobile-numerology": { en: "Mobile Number Numerology", hi: "मोबाइल नंबर अंक ज्योतिष" },
  age: { en: "Age Calculator", hi: "आयु कैलकुलेटर" },
  "name-compatibility": { en: "Name Compatibility", hi: "नाम मिलान" },
  love: { en: "Love Compatibility (fun)", hi: "प्रेम मिलान (मनोरंजन)" },
  friendship: { en: "Friendship Compatibility (fun)", hi: "मित्रता मिलान (मनोरंजन)" },
  flames: { en: "FLAMES (fun)", hi: "फ्लेम्स (मनोरंजन)" },
};

/** The HTML sitemap pages' own chrome (S39-4). */
export const SITEMAP_PAGE: Record<
  Lang,
  {
    title: string;
    description: string;
    h1: string;
    lede: string;
    crumbsHome: string;
    crumbsCurrent: string;
    crumbsAria: string;
    countNote: (n: number) => string;
  }
> = {
  en: {
    title: "HTML Sitemap — Every Public Page | Vyotish",
    description:
      "Browse every indexable page on Vyotish: daily horoscopes, panchang by city, Vedic calculators, 78 compatibility pairings, learn articles and the blog.",
    h1: "Sitemap",
    lede: "Every public page of Vyotish, grouped by section.",
    crumbsHome: "Home",
    crumbsCurrent: "Sitemap",
    crumbsAria: "Breadcrumb",
    countNote: (n) => `${n} URLs are listed below.`,
  },
  hi: {
    title: "साइटमैप — व्योतिष के सभी पेज | व्योतिष",
    description:
      "व्योतिष के सभी अनुक्रमणिका-योग्य पेज देखें: दैनिक राशिफल, हर शहर का पंचांग, वैदिक कैलकुलेटर, 78 अनुकूलता जोड़ियाँ, ज्योतिष सीखने के लेख और ब्लॉग।",
    h1: "साइटमैप",
    lede: "व्योतिष के सभी सार्वजनिक पेज, अनुभाग के अनुसार।",
    crumbsHome: "होम",
    crumbsCurrent: "साइटमैप",
    crumbsAria: "पृष्ठ मार्ग",
    countNote: (n) => `नीचे ${n} URL सूचीबद्ध हैं।`,
  },
};
