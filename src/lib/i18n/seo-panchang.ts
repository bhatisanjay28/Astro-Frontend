/**
 * S40 — "About this panchang" copy for the city panchang pages (story AC-3).
 * Every limb statement mirrors the panchang engine and cites the file:
 * - tithi = Moon–Sun elongation in 12° steps, 30 per lunar month
 * - nakshatra = Moon's sidereal longitude in 13°20′ arcs, 27 total
 * - yoga = (Sun + Moon sidereal longitudes) in 13°20′ arcs, 27 total
 * - karana = half-tithi, 60 per lunar month
 * - Vedic day runs sunrise → next sunrise; weekday counted from sunrise;
 *   every occurrence of a limb listed with start and end; IANA time zones
 *   — all per backend/src/engine/panchang.ts; Lahiri zodiac per
 *   backend/src/engine/ayanamsha.ts
 */
import type { Lang } from "../i18n";
import type { SeoSection } from "./seo/types";

export interface PanchangSeo {
  heading: string;
  /** Intro paragraph naming the city (page-specific, story AC-3). */
  intro: (city: string) => string;
  qa: SeoSection[];
}

export const SEO_PANCHANG: Record<Lang, PanchangSeo> = {
  en: {
    heading: "About this panchang",
    intro: (city) =>
      `This page shows today's panchang for ${city}: the five limbs — vaar, tithi, nakshatra, yoga and karana — each with its start and end time, alongside sunrise, sunset and the inauspicious segments of the day. Every value is computed for ${city}'s coordinates and time zone, not for India in general.`,
    qa: [
      {
        q: "What are the five limbs?",
        a: [
          "Tithi tracks the Moon–Sun elongation in 12-degree steps, thirty of them per lunar month. Nakshatra is the Moon's sidereal longitude in 13°20′ arcs, of which there are 27. Yoga is the sum of the Sun's and Moon's sidereal longitudes, again in 13°20′ arcs, also 27. Karana is half a tithi, sixty per month. Vaar is the weekday.",
        ],
      },
      {
        q: "How is the Vedic day counted?",
        a: [
          "The Vedic day runs from sunrise to the next sunrise, not midnight. The weekday changes at sunrise, so a tithi or karana that begins after sunset still belongs to the same Vedic day.",
        ],
      },
      {
        q: "What do the times mean?",
        a: [
          "A limb can occur more than once in a day — for example two tithis starting — and every occurrence is listed separately with its start and end. All times are computed for the city's coordinates and its IANA time zone.",
        ],
      },
      {
        q: "What are the limits?",
        a: [
          "Panchang values are location-bound: the same instant gives different limbs in two cities. Near a limb boundary, minute-level differences against other printed panchangs are normal. This site computes with the Lahiri sidereal zodiac.",
        ],
      },
    ],
  },
  hi: {
    heading: "इस पंचांग के बारे में",
    intro: (city) =>
      `यह पेज ${city} का आज का पंचांग दिखाता है: पाँच अंग — वार, तिथि, नक्षत्र, योग और करण — हर एक अपने प्रारंभ और समाप्ति समय के साथ, और साथ में सूर्योदय, सूर्यास्त तथा दिन के अशुभ खंड। हर मान ${city} के निर्देशांक और समय-मंडल के लिए गणित है, समूचे भारत के लिए नहीं।`,
    qa: [
      {
        q: "पाँच अंग क्या हैं?",
        a: [
          "तिथि सूर्य और चंद्र की कोणीय दूरी को 12 डिग्री के पड़ावों में गिनती है — एक चंद्र मास में तीस। नक्षत्र चंद्र की निरयन रेखांश को 13°20′ के भागों में गिनता है — कुल 27। योग सूर्य और चंद्र की निरयन रेखांश के योग को 13°20′ के भागों में गिनता है — ये भी 27। करण आधी तिथि है — एक मास में साठ। और वार सप्ताह का दिन है।",
        ],
      },
      {
        q: "वैदिक दिन कैसे गिना जाता है?",
        a: [
          "वैदिक दिन सूर्योदय से अगले सूर्योदय तक चलता है, आधी रात से नहीं। सप्ताह का दिन सूर्योदय पर बदलता है, इसलिए सूर्यास्त के बाद शुरू होने वाली तिथि या करण भी उसी वैदिक दिन में गिनी जाती है।",
        ],
      },
      {
        q: "समय कैसे पढ़ें?",
        a: [
          "कोई अंग एक ही दिन में दो बार आ सकता है — जैसे दो तिथियों का प्रारंभ — और हर बार का प्रारंभ व समाप्ति अलग-अलग सूचीबद्ध होता है। सभी समय शहर के निर्देशांक और उसके IANA समय-मंडल के लिए गणित हैं।",
        ],
      },
      {
        q: "सीमाएँ क्या हैं?",
        a: [
          "पंचांग के मान स्थान-बद्ध हैं: एक ही क्षण दो शहरों में भिन्न अंग देता है। अंग-सीमा के पास छपे पंचांगों से मिनट-स्तर का अंतर सामान्य है। यह साइट लाहिड़ी निरयन चक्र से गणना करती है।",
        ],
      },
    ],
  },
};
