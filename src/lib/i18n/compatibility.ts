/**
 * S24 — /compatibility/ hub strings, both languages. The sign grid flips
 * primary/gloss names per language (both come from zodiac-signs.ts); pair
 * pages are dynamic twins (P3) so picker/card links go through withLang.
 */
import type { Lang } from "../i18n";

export const ZC_METHOD = {
  en: {
    why: "Why this score",
    angle: "Sign distance",
    elements: {
      same: "Same element",
      complementary: "Complementary elements",
      cross: "Different elements",
      contrary: "Contrasting elements",
    },
    rulers: "Traditional rulers",
    summary: "About the score",
    findSign: "Find your Sun sign",
    detail:
      "Vyotish compares the distance between two Western tropical Sun signs in 30° steps. Aspect base points are 80 for the same sign, 54 for adjacent signs, 78 for a sextile, 45 for a square, 88 for a trine, 48 for a quincunx and 62 for an opposition. Fire with air and earth with water add 3 points. Fire with water and earth with air subtract 3. Other combinations add 0. In each direction, a traditional ruler’s exaltation in the other sign adds 3, and detriment or fall subtracts 4. Together those two adjustments are limited to −6 to +5. Different signs with a shared traditional ruler add 2, or 1 when their modern rulers differ. Same-sign pairs skip ruler adjustments. The scale is capped at 35–95 points. Modality and polarity describe the pairing.",
    limit:
      "This editorial score is for reflection and entertainment. For a traditional birth-chart comparison, use Kundli Matching. Relationship choices depend on your experience together.",
    englishReading: "",
    categories: {
      love: "Love",
      sexual: "Sexual compatibility",
      friendship: "Friendship",
      communication: "Communication",
      trust: "Trust",
      emotional: "Emotional compatibility",
    },
  },
  hi: {
    why: "यह स्कोर क्यों?",
    angle: "राशियों के बीच की दूरी",
    elements: {
      same: "एक ही तत्व",
      complementary: "पूरक तत्व",
      cross: "अलग तत्व",
      contrary: "विपरीत स्वभाव वाले तत्व",
    },
    rulers: "पारंपरिक राशि स्वामी",
    summary: "स्कोर कैसे बनता है?",
    findSign: "अपनी सूर्य राशि जानें",
    detail:
      "Vyotish पाश्चात्य ट्रॉपिकल सूर्य राशियों की दूरी 30° के चरणों में देखता है। आधार अंक हैं: एक ही राशि 80, पड़ोसी राशियाँ 54, 60° पर 78, 90° पर 45, 120° पर 88, 150° पर 48 और 180° पर 62। अग्नि–वायु और पृथ्वी–जल में 3 अंक जुड़ते हैं। अग्नि–जल और पृथ्वी–वायु में 3 अंक घटते हैं। बाकी संयोजनों में कोई बदलाव नहीं होता। दोनों दिशाओं में एक राशि का पारंपरिक स्वामी दूसरे की राशि में उच्च हो तो 3 अंक जुड़ते हैं। अपनी राशि के विपरीत या नीच राशि में हो तो 4 अंक घटते हैं। इन दोनों दिशाओं का कुल बदलाव −6 से +5 के बीच रहता है। अलग राशियों के साझा पारंपरिक स्वामी के लिए 2 अंक जुड़ते हैं। आधुनिक स्वामी अलग हों तो 1 अंक जुड़ता है। एक ही राशि के लिए स्वामी वाले बदलाव लागू नहीं होते। अंतिम पैमाना 35–95 अंक है। राशि के गुण और ध्रुवीयता जोड़ी का वर्णन करते हैं।",
    limit:
      "यह स्कोर विचार और मनोरंजन के लिए Vyotish का बनाया हुआ पैमाना है। पारंपरिक जन्म-कुंडली की तुलना के लिए कुंडली मिलान खोलें। रिश्ते के फैसले अपने साझा अनुभव के आधार पर लें।",
    englishReading: "इस समय इस जोड़ी की विस्तृत व्याख्या और सुझाव अंग्रेज़ी में दिखाए जा रहे हैं।",
    categories: {
      love: "प्रेम",
      sexual: "यौन अनुकूलता",
      friendship: "मैत्री",
      communication: "संवाद",
      trust: "विश्वास",
      emotional: "भावनात्मक अनुकूलता",
    },
  },
} as const;

export const COMPATIBILITY: Record<
  Lang,
  {
    title: string;
    description: string;
    crumbsRoot: string;
    crumbsCurrent: string;
    kicker: string;
    h1: string;
    lede: string;
    pickerAria: string;
    yourSign: string;
    chooseYour: string;
    partnerSign: string;
    chooseTheir: string;
    swapAria: string;
    check: string;
    hint: string;
    howAria: string;
    howH: string;
    steps: { h3: string; p: string }[];
    gridAria: string;
    gridPre: string;
    gridSuf: string;
    gridNote: string;
    stripAria: string;
    strip: string;
    vedicAria: string;
    vedicH: string;
    vedicP: string;
    vedicBtn: string;
  }
> = {
  en: {
    title: "Zodiac Sign Compatibility — Check Your Sun Sign Match | Vyotish",
    description:
      "Compare two Western Sun signs. See one editorial score, readings for love, sex, friendship, communication, trust and emotions, and practical tips.",
    crumbsRoot: "Astrology",
    crumbsCurrent: "Zodiac Sign Compatibility",
    kicker: "Western tropical Sun signs",
    h1: "Zodiac Sign Compatibility",
    lede: "Choose two Sun signs for one compatibility score, six relationship readings and practical tips for the pairing.",
    pickerAria: "Check compatibility",
    yourSign: "Your Sun sign",
    chooseYour: "Choose your Sun sign",
    partnerSign: "Partner’s Sun sign",
    chooseTheir: "Choose their Sun sign",
    swapAria: "Swap the two signs",
    check: "Check Compatibility",
    hint: "Choosing the same sign twice is allowed.",
    howAria: "How this works",
    howH: "How we calculate this",
    steps: [
      {
        h3: "Pick both signs",
        p: "Either order works — every pairing is symmetrical, so Aries & Cancer reads the same as Cancer & Aries.",
      },
      {
        h3: "We compare two Sun signs",
        p: "The distance around the zodiac gives the starting score. The elements and traditional sign rulers adjust it.",
      },
      {
        h3: "You get one score and practical tips",
        p: "The overall score uses Vyotish’s 35–95 point scale. Six relationship readings describe where the pairing may find ease and where it may take effort.",
      },
    ],
    gridAria: "All pairings by sign",
    gridPre: "Browse all ",
    gridSuf: " pairings",
    gridNote:
      "Each card opens the sign with itself — similarities and friction points of two identical natures. Every other pairing is reachable from any sign page.",
    stripAria: "Method and disclaimer",
    strip:
      "Sun-sign compatibility is an interpretive method, not a scientific measure — scores are a structured way to think about a pairing, not a verdict on any real relationship. All readings are for guidance and entertainment.",
    vedicAria: "Vedic alternative",
    vedicH: "Want the Vedic view?",
    vedicP:
      "Kundli Matching scores a real birth-chart pair across 36 gunas, rather than sun signs.",
    vedicBtn: "Open Kundli Matching",
  },
  hi: {
    title: "राशियों की अनुकूलता — अपनी सूर्य राशि का मिलान देखें | Vyotish",
    description:
      "दो पाश्चात्य सूर्य राशियाँ चुनें। एक समग्र स्कोर, प्रेम, यौन अनुकूलता, मैत्री, संवाद, विश्वास व भावनाओं की व्याख्या और व्यावहारिक सुझाव देखें।",
    crumbsRoot: "ज्योतिष",
    crumbsCurrent: "राशियों की अनुकूलता",
    kicker: "पाश्चात्य ट्रॉपिकल सूर्य राशियाँ",
    h1: "राशियों की अनुकूलता",
    lede: "दो सूर्य राशियाँ चुनें। एक समग्र स्कोर, संबंध के छह पहलुओं की व्याख्या और इस जोड़ी के लिए व्यावहारिक सुझाव देखें।",
    pickerAria: "अनुकूलता जाँचें",
    yourSign: "आपकी सूर्य राशि",
    chooseYour: "अपनी सूर्य राशि चुनें",
    partnerSign: "साथी की सूर्य राशि",
    chooseTheir: "साथी की सूर्य राशि चुनें",
    swapAria: "दोनों राशियाँ आपस में बदलें",
    check: "अनुकूलता देखें",
    hint: "दोनों में एक ही राशि चुनना भी संभव है।",
    howAria: "यह कैसे काम करता है",
    howH: "स्कोर कैसे बनता है?",
    steps: [
      {
        h3: "दोनों राशियाँ चुनें",
        p: "कोई भी क्रम चलेगा — हर जोड़ी सममित है, इसलिए मेष और कर्क वैसा ही पढ़ा जाता है जैसा कर्क और मेष।",
      },
      {
        h3: "हम दो सूर्य राशियों की तुलना करते हैं",
        p: "राशि चक्र में दूरी से आधार अंक तय होते हैं। तत्व और पारंपरिक राशि स्वामी इन अंकों को बदलते हैं।",
      },
      {
        h3: "एक स्कोर और व्यावहारिक सुझाव",
        p: "समग्र स्कोर Vyotish के 35–95 अंकों के पैमाने पर है। छह पहलुओं की व्याख्या में इस जोड़ी की सहजता और प्रयास के बिंदु बताए गए हैं।",
      },
    ],
    gridAria: "राशि-वार सभी जोड़ियाँ",
    gridPre: "सभी ",
    gridSuf: " जोड़ियाँ देखें",
    gridNote:
      "हर कार्ड उसी राशि को उसी के साथ खोलता है — दो एक-समान स्वभावों की समानताएँ और टकराव के बिंदु। बाकी हर जोड़ी किसी भी राशि पृष्ठ से पहुँची जा सकती है।",
    stripAria: "पद्धति और अस्वीकरण",
    strip:
      "सूर्य-राशि अनुकूलता एक व्याख्यात्मक पद्धति है, वैज्ञानिक माप नहीं — स्कोर किसी जोड़ी के बारे में सोचने का संरचित तरीका हैं, किसी असली संबंध पर निर्णय नहीं। सभी वाचन मार्गदर्शन और मनोरंजन के लिए हैं।",
    vedicAria: "वैदिक विकल्प",
    vedicH: "वैदिक दृष्टि चाहिए?",
    vedicP: "कुंडली मिलान सूर्य राशि की जगह असली जन्म-कुंडली जोड़ी को 36 गुणों पर आँकता है।",
    vedicBtn: "कुंडली मिलान खोलें",
  },
};

/**
 * S24 — /compatibility/[sign1]/[sign2] pair-page chrome. The reading itself
 * comes from the backend API in the chosen language; these strings localize the
 * page around it, including the picker and the script-rendered states.
 */
export const ZC_PAIR: Record<
  Lang,
  {
    title: (a: string, b: string) => string;
    description: (a: string, b: string) => string;
    crumbsRoot: string;
    crumbsHub: string;
    pairLabel: (a: string, b: string) => string;
    h1: (a: string, b: string) => string;
    ledeSame: (a: string) => string;
    ledeDiff: (a: string, b: string) => string;
    loading: string;
    pickerAria: string;
    pickerH: string;
    yourSign: string;
    partnerSign: string;
    swapAria: string;
    check: string;
    hint: string;
    moreAria: string;
    matchingLink: string;
    horoLink: (sign: string) => string;
    errUnavailable: string;
    errGeneric: string;
    errNetwork: string;
    retry: string;
  }
> = {
  en: {
    title: (a, b) => `${a} & ${b} Compatibility — Sun Sign Match Score & Tips | Vyotish`,
    description: (a, b) =>
      `Read the ${a}–${b} sun-sign match: love, sexual, friendship, communication, trust and emotional compatibility with an overall score and original relationship tips.`,
    crumbsRoot: "Astrology",
    crumbsHub: "Zodiac Compatibility",
    pairLabel: (a, b) => `${a} & ${b}`,
    h1: (a, b) => `${a} & ${b} Compatibility`,
    ledeSame: (a) =>
      `Two ${a} partners — how the same sign pairs with itself, and where the similarities help or pinch.`,
    ledeDiff: (a, b) =>
      `A Western Sun-sign reading for ${a} and ${b}, with an overall score and practical tips.`,
    loading: "Loading the Sun-sign reading…",
    pickerAria: "Check another pair",
    pickerH: "Check another pairing",
    yourSign: "Your Sun sign",
    partnerSign: "Partner’s Sun sign",
    swapAria: "Swap the two signs",
    check: "Check Compatibility",
    hint: "Choosing the same sign twice is allowed.",
    moreAria: "Related readings",
    matchingLink: "Vedic Kundli Matching →",
    horoLink: (s) => `${s} horoscope →`,
    errUnavailable:
      "This pairing's reading isn't published yet — it should appear shortly. Meanwhile, every pairing is available from the Zodiac Compatibility hub.",
    errGeneric: "Couldn't load this reading right now. Please try again in a moment.",
    errNetwork: "Couldn't reach the astrology engine. Check your connection and try again.",
    retry: "Try again",
  },
  hi: {
    title: (a, b) => `${a} और ${b} अनुकूलता — सूर्य राशि मिलान स्कोर और सुझाव | Vyotish`,
    description: (a, b) =>
      `${a}–${b} सूर्य-राशि मिलान पढ़ें: प्रेम, यौन, मैत्री, संवाद, विश्वास और भावनात्मक अनुकूलता, समग्र स्कोर और मौलिक संबंध सुझाव।`,
    crumbsRoot: "ज्योतिष",
    crumbsHub: "राशियों की अनुकूलता",
    pairLabel: (a, b) => `${a} और ${b}`,
    h1: (a, b) => `${a} और ${b} अनुकूलता`,
    ledeSame: (a) =>
      `दो ${a} साथी — एक ही राशि अपने आप से कैसे जुड़ती है, और समानताएँ कहाँ मदद करती हैं या चुभती हैं।`,
    ledeDiff: (a, b) =>
      `${a} और ${b} की पाश्चात्य सूर्य-राशि की व्याख्या, एक समग्र स्कोर और व्यावहारिक सुझाव।`,
    loading: "सूर्य-राशि की व्याख्या लोड हो रही है…",
    pickerAria: "दूसरी जोड़ी जाँचें",
    pickerH: "दूसरी जोड़ी जाँचें",
    yourSign: "आपकी सूर्य राशि",
    partnerSign: "साथी की सूर्य राशि",
    swapAria: "दोनों राशियाँ आपस में बदलें",
    check: "अनुकूलता देखें",
    hint: "दोनों में एक ही राशि चुनना भी संभव है।",
    moreAria: "संबंधित वाचन",
    matchingLink: "वैदिक कुंडली मिलान →",
    horoLink: (s) => `${s} राशिफल →`,
    errUnavailable:
      "इस जोड़ी का वाचन अभी प्रकाशित नहीं हुआ — शीघ्र ही आ जाएगा। तब तक हर जोड़ी राशियों की अनुकूलता हब से उपलब्ध है।",
    errGeneric: "यह वाचन अभी लोड नहीं हो सका। कृपया थोड़ी देर बाद फिर कोशिश करें।",
    errNetwork: "ज्योतिष इंजन तक पहुँच नहीं। अपना कनेक्शन जाँचकर फिर कोशिश करें।",
    retry: "फिर कोशिश करें",
  },
};
