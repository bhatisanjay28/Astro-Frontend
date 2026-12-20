/**
 * S24 — /consultations/[slug] astrologer-profile chrome, both languages.
 * DB content (about, expertise, titles) stays as served until the hi-block
 * merge; these strings localize the page around it.
 */
import type { Lang } from "../i18n";

export const CONSULT_SLUG: Record<
  Lang,
  {
    titleSuffix: string;
    descFallback: (name: string, title: string, expertise: string) => string;
    home: string;
    hub: string;
    crumbAria: string;
    availYes: string;
    availNo: string;
    expK: string;
    yearsV: (n: number | null) => string;
    rateK: string;
    onRequest: string;
    rateV: (r: number | null) => string;
    langK: string;
    methodK: string;
    methodV: string;
    dash: string;
    aboutH: string;
    prepareH: string;
    prepareKundliTitle: string;
    prepareKundliDesc: string;
    prepareMatchingTitle: string;
    prepareMatchingDesc: string;
    expertiseH: string;
    sessionsH: string;
    sessionFallback: string;
    minV: (n: number) => string;
    noAdvance: string;
    prefWindowH: string;
    prefWindowNote: string;
    windowMorning: string;
    windowAfternoon: string;
    windowEvening: string;
    ctaAll: string;
    responseNote: string;
    requestH: (name: string) => string;
    subjectLabel: string;
    submitLabel: string;
    finePre: string;
    fineLink: string;
    finePost: string;
  }
> = {
  en: {
    titleSuffix: " | Vyotish Consultations",
    descFallback: (name, title, expertise) =>
      `${name} — ${title || "Vedic astrologer"} on Vyotish: ${expertise}. Request a consultation directly.`,
    home: "Home",
    hub: "Consultations",
    crumbAria: "Breadcrumb",
    availYes: "Available",
    availNo: "Unavailable",
    expK: "Experience",
    yearsV: (n) => `${n ?? "—"} years`,
    rateK: "Consultation rate",
    onRequest: "On request",
    rateV: (r) => (r === null ? "On request" : `₹${r} / min`),
    langK: "Languages",
    methodK: "Calculation method",
    methodV: "Lahiri Ayanamsha",
    dash: "—",
    aboutH: "About & Classical Approach",
    prepareH: "Prepare Before Your Session",
    prepareKundliTitle: "Free Janam Kundli",
    prepareKundliDesc: "Generate your D-1 & D-9 charts with no signup.",
    prepareMatchingTitle: "Kundli Matching (36 Guna)",
    prepareMatchingDesc: "Review Ashtakoota compatibility and Manglik Dosha factors.",
    expertiseH: "Expertise",
    sessionsH: "Session types",
    sessionFallback: "Session",
    minV: (n) => ` · ${n} min`,
    noAdvance: "No payment online",
    prefWindowH: "Preferred time window",
    prefWindowNote: "Optional — fills Preferred time in the form below.",
    windowMorning: "Morning (10:00 AM – 01:00 PM)",
    windowAfternoon: "Afternoon (02:00 PM – 05:00 PM)",
    windowEvening: "Evening (06:00 PM – 09:00 PM)",
    ctaAll: "View all astrologers",
    responseNote: "Sent to the Vyotish team — they will contact you to confirm availability.",
    requestH: (name) => `Request a consultation with ${name}`,
    subjectLabel: "Topic",
    submitLabel: "Request Consultation",
    finePre: "Looking for someone else? ",
    fineLink: "Back to the full directory",
    finePost: ".",
  },
  hi: {
    titleSuffix: " | व्योतिष परामर्श",
    descFallback: (name, title, expertise) =>
      `${name} — ${title || "वैदिक ज्योतिषी"} व्योतिष पर: ${expertise}। सीधे परामर्श का अनुरोध करें।`,
    home: "मुखपृष्ठ",
    hub: "परामर्श",
    crumbAria: "पृष्ठ मार्ग",
    availYes: "उपलब्ध",
    availNo: "उपलब्ध नहीं",
    expK: "अनुभव",
    yearsV: (n) => `${n ?? "—"} वर्ष`,
    rateK: "परामर्श शुल्क",
    onRequest: "अनुरोध पर",
    rateV: (r) => (r === null ? "अनुरोध पर" : `₹${r} / मिनट`),
    langK: "भाषाएँ",
    methodK: "गणना पद्धति",
    methodV: "लहरी अयनांश",
    dash: "—",
    aboutH: "परिचय और शास्त्रीय दृष्टिकोण",
    prepareH: "परामर्श से पहले तैयारी",
    prepareKundliTitle: "मुफ्त जन्म कुंडली",
    prepareKundliDesc: "बिना साइनअप अपनी D-1 और D-9 कुंडलियाँ बनाएँ।",
    prepareMatchingTitle: "कुंडली मिलान (36 गुण)",
    prepareMatchingDesc: "अष्टकूट अनुकूलता और मांगलिक दोष के कारक देखें।",
    expertiseH: "विशेषज्ञता",
    sessionsH: "सत्र प्रकार",
    sessionFallback: "सत्र",
    minV: (n) => ` · ${n} मिनट`,
    noAdvance: "ऑनलाइन भुगतान नहीं",
    prefWindowH: "पसंदीदा समय खिड़की",
    prefWindowNote: "वैकल्पिक — नीचे फ़ॉर्म का पसंदीदा समय भरता है।",
    windowMorning: "सुबह (10:00 – 13:00)",
    windowAfternoon: "दोपहर (14:00 – 17:00)",
    windowEvening: "शाम (18:00 – 21:00)",
    ctaAll: "सभी ज्योतिषी देखें",
    responseNote: "व्योतिष टीम को भेजा जाता है — उपलब्धता की पुष्टि के लिए आपसे संपर्क किया जाएगा।",
    requestH: (name) => `${name} से परामर्श का अनुरोध करें`,
    subjectLabel: "विषय",
    submitLabel: "परामर्श का अनुरोध करें",
    finePre: "किसी और की तलाश है? ",
    fineLink: "पूरी निर्देशिका पर लौटें",
    finePost: "।",
  },
};
