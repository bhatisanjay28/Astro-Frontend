/**
 * S24 / S27 — Learn hub (/astrology/learn/ ↔ /hi/astrology/learn/) +
 * bilingual article chrome. Articles are API-backed (Supabase learn_articles);
 * Hindi editions may publish as topic highlights while full Hindi prose is
 * being authored via Admin.
 */
import type { Lang } from "../i18n";

export const LEARN_HUB: Record<
  Lang,
  {
    title: string;
    description: string;
    h1: string;
    ledePre: string;
    ledeLink: string;
    ledePost: string;
    empty: string;
    cta: string;
    highlightCta: string;
    highlightBadge: string;
  }
> = {
  en: {
    title: "Learn Vedic Astrology — Original Articles | Vyotish",
    description:
      "Original Vedic astrology scholarship: the 12 rashis, Navagraha, 27 nakshatras, houses, panchang yogas, doshas and Vimshottari dasha.",
    h1: "Learn Vedic Astrology",
    ledePre: "",
    ledeLink: "free calculators",
    ledePost: ".",
    empty: "Articles are being prepared — please check back shortly.",
    cta: "Read →",
    highlightCta: "View overview →",
    highlightBadge: "Overview · full article soon",
  },
  hi: {
    title: "वैदिक ज्योतिष सीखें — मौलिक लेख | Vyotish",
    description:
      "मौलिक वैदिक ज्योतिष: 12 राशियाँ, नवग्रह, 27 नक्षत्र, भाव, पंचांग योग, दोष और विंशोत्तरी दशा — शास्त्रीय पद्धति और आधुनिक गणना, सरल हिंदी में।",
    h1: "वैदिक ज्योतिष सीखें",
    ledePre: "",
    ledeLink: "मुफ़्त कैलकुलेटर",
    ledePost: "।",
    empty: "लेख तैयार किए जा रहे हैं — कृपया शीघ्र ही देखें।",
    cta: "पढ़ें →",
    highlightCta: "संक्षेप देखें →",
    highlightBadge: "संक्षेप · विस्तृत लेख शीघ्र",
  },
};

/** Full lede for the hub (composed so the inline calculators link stays). */
export function learnLede(lang: Lang, calcHref: string): string {
  if (lang === "en") {
    return `Original, no-fear scholarship: what the classical system actually says, how Vyotish computes it, and where interpretation schools differ. Pair the theory with the <a href="${calcHref}">${LEARN_HUB.en.ledeLink}</a>.`;
  }
  return `मौलिक, निडर अध्ययन: शास्त्रीय पद्धति वास्तव में क्या कहती है, व्योतिष उसे कैसे गणित करता है, और व्याख्या-परंपराएँ कहाँ भिन्न होती हैं। सिद्धांत को <a href="${calcHref}">${LEARN_HUB.hi.ledeLink}</a> के साथ जोड़ें।`;
}

export const LEARN_ART: Record<
  Lang,
  {
    siteSuffix: string;
    /** S35: title form used when "<article title> | siteSuffix" would be
     * under 25 graphemes (Hindi titles are short in graphemes). */
    longTitle: (title: string) => string;
    learnLabel: string;
    breadcrumbLabel: string;
    moreH: string;
    practicePre: string;
    calcLink: string;
    practiceMid: string;
    kundliLink: string;
    practicePost: string;
    comingSoonTitle: string;
    comingSoonBody: string;
    readOtherLang: string;
    readingMin: (mins: number) => string;
  }
> = {
  en: {
    siteSuffix: "Vyotish Learn",
    longTitle: (title) => `${title} — Vedic astrology guide | Vyotish Learn`,
    learnLabel: "Learn",
    breadcrumbLabel: "Breadcrumb",
    moreH: "Keep learning",
    practicePre: "Practice on the ",
    calcLink: "free calculators",
    practiceMid: " or generate your ",
    kundliLink: "free kundli",
    practicePost: ".",
    comingSoonTitle: "Full article coming soon",
    comingSoonBody:
      "The topic highlight is live above. Detailed study notes for this lesson are being prepared and will appear here shortly.",
    readOtherLang: "Read the full article in Hindi →",
    readingMin: (mins: number) => `${mins} min read`,
  },
  hi: {
    siteSuffix: "व्योतिष सीखें",
    longTitle: (title) => `${title} — ज्योतिष शिक्षा | व्योतिष`,
    learnLabel: "सीखें",
    breadcrumbLabel: "पृष्ठ मार्ग",
    moreH: "सीखते रहें",
    practicePre: "",
    calcLink: "मुफ़्त कैलकुलेटर",
    practiceMid: " पर अभ्यास करें या अपनी ",
    kundliLink: "मुफ़्त कुंडली",
    practicePost: " बनाएँ।",
    comingSoonTitle: "विस्तृत हिंदी लेख शीघ्र जोड़ा जा रहा है",
    comingSoonBody:
      "इस विषय का मुख्य संक्षेप ऊपर उपलब्ध है। विस्तृत हिंदी अध्ययन सामग्री तैयार की जा रही है और शीघ्र ही यहाँ प्रकाशित की जाएगी।",
    readOtherLang: "अंग्रेज़ी में पूरा लेख पढ़ें →",
    readingMin: (mins: number) => `${mins} मिनट का पठन`,
  },
};
