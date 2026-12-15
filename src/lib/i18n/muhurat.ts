/**
 * S24 — /muhurat/ hub strings, both languages. Event option labels are
 * localized per language (the option VALUE stays the API slug); window names
 * and verdicts shown in the islands are mapped client-side with a raw-value
 * fallback until the API serves hi (P5 audit).
 */
import type { Lang } from "../i18n";

export const MUHURAT: Record<
  Lang,
  {
    title: string;
    description: string;
    h1: string;
    lede: string;
    todayH: string;
    yourCity: string;
    defNote: string;
    loading: string;
    enableJs: string;
    avoid: string;
    unavailToday: string;
    finderH: string;
    eventLabel: string;
    from: string;
    to: string;
    city: string;
    submit: string;
    errFinder: string;
    errCity: string;
    errRange: string;
    noSolarDay: string;
    noSolarDates: string;
    resultsReady: string;
    noWindows: string;
    partialRules: string;
    consultPrompt: string;
    consultLink: string;
    failPre: string;
    events: Record<string, string>;
    verdicts: Record<string, string>;
    windowNames: Record<string, string>;
    locale: string;
  }
> = {
  en: {
    title: "Muhurat Today & Finder | Vyotish",
    description:
      "Today's auspicious and inauspicious windows (Abhijit, Brahma Muhurta, Rahu Kaal) and an event-wise muhurat finder.",
    h1: "Muhurat",
    lede: "See today's traditional time periods or find windows for an event in your city's local time.",
    todayH: "Today",
    yourCity: "Your city",
    defNote: "Defaults to New Delhi — pick your city above for local windows.",
    loading: "Loading…",
    enableJs: "Enable JavaScript to load local windows and use the finder.",
    avoid: "avoid",
    unavailToday: "Unavailable right now.",
    finderH: "Muhurat finder",
    eventLabel: "Event",
    from: "From",
    to: "To",
    city: "City",
    submit: "Find muhurat windows",
    errFinder: "The finder is temporarily unavailable. Please try again.",
    errCity: "Please select the city from the suggestions.",
    errRange: "Enter a valid date range of 1 to 62 days.",
    noSolarDay: "Sunrise or sunset is unavailable for this place and date.",
    noSolarDates: "Sunrise or sunset is unavailable for the selected dates.",
    resultsReady: "Search complete.",
    noWindows: "No matching windows in this date range.",
    partialRules:
      "These windows use calendar-based criteria. A personalised muhurat also depends on birth charts and the ceremony.",
    consultPrompt: "Our expert astrologers can help you choose a personalised muhurat.",
    consultLink: "Consult",
    failPre: "Criteria not met: ",
    events: {
      marriage: "Marriage",
      engagement: "Engagement",
      griha_pravesh: "Griha Pravesh",
      vehicle: "Vehicle purchase",
      property: "Property purchase",
      business: "Business start",
      naamkaran: "Naamkaran",
      mundan: "Mundan",
      annaprashan: "Annaprashan",
      travel: "Travel",
    },
    verdicts: {
      suitable: "Matching window",
      conditional: "Conditional",
      unsuitable: "No matching window",
      unavailable: "Unavailable",
    },
    windowNames: {
      Abhijit: "Abhijit",
      "Abhijit Muhurat": "Abhijit Muhurat",
      "Eligible window": "Eligible window",
      "Choghadiya window": "Choghadiya window",
      "Brahma Muhurta": "Brahma Muhurta",
      "Rahu Kaal": "Rahu Kaal",
      Yamaganda: "Yamaganda",
      "Gulika Kaal": "Gulika Kaal",
      "Dur Muhurat": "Dur Muhurat",
      "Vijaya Muhurat": "Vijaya Muhurat",
    },
    locale: "en-GB",
  },
  hi: {
    title: "आज का मुहूर्त और मुहूर्त खोज | Vyotish",
    description:
      "आज की शुभ और अशुभ अवधियाँ (अभिजीत, ब्रह्म मुहूर्त, राहु काल) और अवसर-वार मुहूर्त खोज — अपने शहर के स्थानीय समय के अनुसार।",
    h1: "मुहूर्त",
    lede: "अपने शहर के स्थानीय समय में आज की पारंपरिक अवधियाँ देखें या किसी अवसर का मुहूर्त खोजें।",
    todayH: "आज",
    yourCity: "आपका शहर",
    defNote: "डिफ़ॉल्ट नई दिल्ली — स्थानीय अवधियों के लिए ऊपर अपना शहर चुनें।",
    loading: "लोड हो रहा है…",
    enableJs: "स्थानीय समय और मुहूर्त खोज के लिए जावास्क्रिप्ट चालू करें।",
    avoid: "से बचें",
    unavailToday: "अभी उपलब्ध नहीं।",
    finderH: "मुहूर्त खोज",
    eventLabel: "अवसर",
    from: "से",
    to: "तक",
    city: "शहर",
    submit: "मुहूर्त अवधियाँ खोजें",
    errFinder: "मुहूर्त खोज अभी उपलब्ध नहीं है। कृपया फिर कोशिश करें।",
    errCity: "कृपया सुझावों में से शहर चुनें।",
    errRange: "1 से 62 दिनों की मान्य अवधि चुनें।",
    noSolarDay: "इस स्थान और तिथि के लिए सूर्योदय या सूर्यास्त उपलब्ध नहीं है।",
    noSolarDates: "चुनी हुई तिथियों के लिए सूर्योदय या सूर्यास्त उपलब्ध नहीं है।",
    resultsReady: "खोज पूरी हुई।",
    noWindows: "इस अवधि में कोई उपयुक्त समय नहीं मिला।",
    partialRules:
      "ये अवधियाँ पंचांग के नियमों पर आधारित हैं। व्यक्तिगत मुहूर्त में जन्म कुंडली और संस्कार का भी विचार होता है।",
    consultPrompt: "व्यक्तिगत मुहूर्त चुनने के लिए हमारे विशेषज्ञ ज्योतिषियों से मार्गदर्शन लें।",
    consultLink: "परामर्श लें",
    failPre: "अपूर्ण मानदंड: ",
    events: {
      marriage: "विवाह",
      engagement: "सगाई",
      griha_pravesh: "गृह प्रवेश",
      vehicle: "वाहन क्रय",
      property: "संपत्ति क्रय",
      business: "व्यापार प्रारंभ",
      naamkaran: "नामकरण",
      mundan: "मुंडन",
      annaprashan: "अन्नप्राशन",
      travel: "यात्रा",
    },
    verdicts: {
      suitable: "मान्य अवधि",
      conditional: "सशर्त",
      unsuitable: "उपयुक्त समय नहीं",
      unavailable: "उपलब्ध नहीं",
    },
    windowNames: {
      Abhijit: "अभिजीत",
      "Abhijit Muhurat": "अभिजीत मुहूर्त",
      "Eligible window": "उपयुक्त अवधि",
      "Choghadiya window": "चौघड़िया अवधि",
      "Brahma Muhurta": "ब्रह्म मुहूर्त",
      "Rahu Kaal": "राहु काल",
      Yamaganda: "यमगंड",
      "Gulika Kaal": "गुलिक काल",
      "Dur Muhurat": "दुर्मुहूर्त",
      "Vijaya Muhurat": "विजया मुहूर्त",
    },
    locale: "hi-IN",
  },
};
