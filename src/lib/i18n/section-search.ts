/**
 * Universal section-search copy (Vyotish Universal Section Search).
 * Kept separate from the page dictionaries because one typed vocabulary drives
 * the home sections and the three standalone hub pages in both languages.
 */
import type { Lang } from "../i18n";

export type SectionSearchKind = "calculators" | "consultations" | "poojan";
export type CalculatorFilterCategory =
  | "birth-charts"
  | "doshas-transits"
  | "numerology"
  | "sun-moon-fun";
export type AstrologerFilterCategory =
  | "vedic-kundli"
  | "marriage"
  | "muhurat"
  | "vastu"
  | "available";
export type PoojanFilterCategory = "graha-shanti" | "shiva" | "vastu-home" | "online";

export interface SectionSearchCopy {
  home: string;
  crumbAria: string;
  clearSearch: string;
  clearFilters: string;
  formLabels: Record<SectionSearchKind, string>;
  statusTemplates: Record<SectionSearchKind, string>;
  calculators: {
    placeholder: string;
    homePlaceholder: string;
    ariaLabel: string;
    homeAriaLabel: string;
    chipsGroupLabel: string;
    allLabel: string;
    categoryLabels: Record<CalculatorFilterCategory, string>;
    emptyText: string;
  };
  consultations: {
    placeholder: string;
    ariaLabel: string;
    chipsGroupLabel: string;
    filterLabels: Record<AstrologerFilterCategory | "all", string>;
    emptyText: string;
  };
  poojan: {
    placeholder: string;
    ariaLabel: string;
    chipsGroupLabel: string;
    filterLabels: Record<PoojanFilterCategory | "all", string>;
    emptyText: string;
  };
}

export const SECTION_SEARCH_UI: Record<Lang, SectionSearchCopy> = {
  en: {
    home: "Home",
    crumbAria: "Breadcrumb",
    clearSearch: "Clear search",
    clearFilters: "Clear search & filters",
    formLabels: {
      calculators: "Search calculators",
      consultations: "Search astrologers",
      poojan: "Search pujas",
    },
    statusTemplates: {
      calculators: "Showing {shown} of {total} calculators",
      consultations: "Showing {shown} of {total} scholars",
      poojan: "Showing {shown} of {total} pujas",
    },
    calculators: {
      placeholder:
        "Search calculators by name, Hindi term, or topic (e.g. Rashi, Sade Sati, Lo Shu, FLAMES)...",
      homePlaceholder:
        "Search featured calculators by name, Hindi term, or topic (e.g. Rashi, Sade Sati, Numerology)...",
      ariaLabel: "Search astrology and numerology calculators",
      homeAriaLabel: "Search featured calculators",
      chipsGroupLabel: "Calculator categories",
      allLabel: "All",
      categoryLabels: {
        "birth-charts": "Birth Charts",
        "doshas-transits": "Doshas & Transits",
        numerology: "Numerology",
        "sun-moon-fun": "Sun, Moon & Fun",
      },
      emptyText: "No calculators match your current search or category.",
    },
    consultations: {
      placeholder:
        "Search scholar by name, expertise, or language (e.g. Hindi, Vastu, Kundli, Prashna)...",
      ariaLabel: "Search astrologers by name, expertise, or language",
      chipsGroupLabel: "Consultation specializations and availability",
      filterLabels: {
        all: "All Specializations",
        "vedic-kundli": "Vedic Kundli",
        marriage: "Marriage",
        muhurat: "Muhurat",
        vastu: "Vastu Shastra",
        available: "Available Now",
      },
      emptyText: "No scholars match your current search or specialization filter.",
    },
    poojan: {
      placeholder:
        "Search pujas by name, deity, or mode (e.g. Navagraha, Rudrabhishek, Griha Pravesh, Online)...",
      ariaLabel: "Search Vedic pujas by name, deity, or mode",
      chipsGroupLabel: "Pooja categories and modes",
      filterLabels: {
        all: "All Pujas",
        "graha-shanti": "Graha Shanti",
        shiva: "Shiva Aradhana",
        "vastu-home": "Vastu & Home",
        online: "Online Sankalp",
      },
      emptyText: "No pujas match your current search or category filter.",
    },
  },
  hi: {
    home: "होम",
    crumbAria: "ब्रेडक्रंब",
    clearSearch: "खोज साफ़ करें",
    clearFilters: "खोज और फ़िल्टर साफ़ करें",
    formLabels: {
      calculators: "कैलकुलेटर खोजें",
      consultations: "ज्योतिषी खोजें",
      poojan: "पूजा खोजें",
    },
    statusTemplates: {
      calculators: "कुल {total} कैलकुलेटर में से {shown} दिखाए जा रहे हैं",
      consultations: "कुल {total} ज्योतिषियों में से {shown} दिखाए जा रहे हैं",
      poojan: "कुल {total} पूजाओं में से {shown} दिखाई जा रही हैं",
    },
    calculators: {
      placeholder: "कैलकुलेटर नाम, हिंदी शब्द या विषय से खोजें (जैसे राशि, साढ़े साती, लो शु, FLAMES)...",
      homePlaceholder: "फ़ीचर्ड कैलकुलेटर नाम, हिंदी शब्द या विषय से खोजें (जैसे राशि, साढ़े साती, अंक ज्योतिष)...",
      ariaLabel: "ज्योतिष और अंक ज्योतिष कैलकुलेटर खोजें",
      homeAriaLabel: "फ़ीचर्ड कैलकुलेटर खोजें",
      chipsGroupLabel: "कैलकुलेटर श्रेणियाँ",
      allLabel: "सभी",
      categoryLabels: {
        "birth-charts": "जन्म कुंडली",
        "doshas-transits": "दोष और गोचर",
        numerology: "अंक ज्योतिष",
        "sun-moon-fun": "सूर्य, चंद्र और मनोरंजन",
      },
      emptyText: "आपकी वर्तमान खोज या श्रेणी से कोई कैलकुलेटर मेल नहीं खाता।",
    },
    consultations: {
      placeholder: "नाम, विशेषज्ञता या भाषा से ज्योतिषी खोजें (जैसे हिंदी, वास्तु, कुंडली, प्रश्न)...",
      ariaLabel: "नाम, विशेषज्ञता या भाषा से ज्योतिषी खोजें",
      chipsGroupLabel: "परामर्श विशेषज्ञताएँ और उपलब्धता",
      filterLabels: {
        all: "सभी विशेषज्ञताएँ",
        "vedic-kundli": "वैदिक कुंडली",
        marriage: "विवाह",
        muhurat: "मुहूर्त",
        vastu: "वास्तु शास्त्र",
        available: "अभी उपलब्ध",
      },
      emptyText: "आपकी वर्तमान खोज या विशेषज्ञता फ़िल्टर से कोई ज्योतिषी मेल नहीं खाता।",
    },
    poojan: {
      placeholder: "नाम, देवता या माध्यम से पूजा खोजें (जैसे नवग्रह, रुद्राभिषेक, गृह प्रवेश, ऑनलाइन)...",
      ariaLabel: "नाम, देवता या माध्यम से वैदिक पूजा खोजें",
      chipsGroupLabel: "पूजा श्रेणियाँ और माध्यम",
      filterLabels: {
        all: "सभी पूजाएँ",
        "graha-shanti": "ग्रह शांति",
        shiva: "शिव आराधना",
        "vastu-home": "वास्तु और गृह",
        online: "ऑनलाइन संकल्प",
      },
      emptyText: "आपकी वर्तमान खोज या श्रेणी फ़िल्टर से कोई पूजा मेल नहीं खाती।",
    },
  },
};

/** Fill the localized count template used by the server render and client filter. */
export function formatSectionCount(template: string, shown: number, total: number): string {
  return template.replaceAll("{shown}", String(shown)).replaceAll("{total}", String(total));
}
