/**
 * S24 — /kundli page strings, both languages. Static chrome renders from the
 * dict directly; the inline script receives the JS-side keys through
 * define:vars (JSON-serialized — functions not allowed, so composed verdict
 * lines use prefix/suffix strings). signNames/planetNames are plain maps and
 * arrays, which define:vars passes fine.
 */
import type { Lang } from "../i18n";

export const KUNDLI: Record<
  Lang,
  {
    // page chrome
    title: string;
    description: string;
    h1: string;
    lede: string;
    birthDate: string;
    birthTime: string;
    chartStyle: string;
    styleNorth: string;
    styleSouth: string;
    ariaNorth: string;
    ariaSouth: string;
    placeLabel: string;
    submit: string;
    errGeneric: string;
    errPlace: string;
    figPre: string;
    figPost: string;
    h2Planets: string;
    h2Dasha: string;
    h2Doshas: string;
    h2Interp: string;
    fine: string;
    // result summary
    sumLagna: string;
    sumBirth: string;
    sumDasha: string;
    padaLbl: string;
    // planet table
    thPlanet: string;
    thLon: string;
    thSign: string;
    thNak: string;
    thD9: string;
    thMotion: string;
    retro: string;
    direct: string;
    // dasha table
    thLord: string;
    thStart: string;
    thEnd: string;
    thYears: string;
    // dosha verdicts (prefix/suffix composition)
    dMangal: string;
    dKaal: string;
    dSadeSati: string;
    vPresent: string;
    vNot: string;
    vMangCancel: string;
    cancelPre: string;
    kaalSuf: string;
    ssRunPre: string;
    ssRunPost: string;
    ssNotRun: string;
    ssPaused: string;
    ssSatPre: string;
    ssMid: string;
    ssSatPost: string;
    ssWinPre: string;
    ssTo: string;
    ssWinPost: string;
    ssNextPre: string;
    ssNextPost: string;
    // name maps (identity fallbacks on en)
    signNames: string[];
    planetNames: Record<string, string>;
    locale: string;
  }
> = {
  en: {
    title: "Free Kundli (Janam Kundali) — No Signup | Vyotish",
    description:
      "Generate a free Janam Kundli with D1 and D9 charts, birth Panchang, planetary positions, all three Vimshottari Dasha levels and dosha notes. No signup required.",
    h1: "Free Kundli",
    lede: "Enter your recorded birth date, local time and birthplace to generate your Vedic birth chart. No account is required.",
    birthDate: "Birth date",
    birthTime: "Birth time",
    chartStyle: "Chart style",
    styleNorth: "North Indian",
    styleSouth: "South Indian",
    ariaNorth: "North Indian chart",
    ariaSouth: "South Indian chart",
    placeLabel: "Place of birth",
    submit: "Generate Kundli",
    errGeneric: "Could not generate the Kundli — please check the inputs.",
    errPlace: "Please select your place of birth from the suggestions.",
    figPre: "Chart (",
    figPost: ") — printable SVG",
    h2Planets: "Planetary positions",
    h2Dasha: "Vimshottari Dasha",
    h2Doshas: "Dosha notes",
    h2Interp: "Understanding your kundli",
    fine: "This report describes traditional Vedic astrology. Doshas are classifications within these rules and do not predict harm or outcomes.",
    sumLagna: "Lagna",
    sumBirth: "Birth (local)",
    sumDasha: "Current Maha-dasha",
    padaLbl: " pada ",
    thPlanet: "Planet",
    thLon: "Longitude",
    thSign: "Sign",
    thNak: "Nakshatra (pada)",
    thD9: "Navamsha (D9)",
    thMotion: "Motion",
    retro: "Retrograde",
    direct: "Direct",
    thLord: "Lord",
    thStart: "Start",
    thEnd: "End",
    thYears: "Years",
    dMangal: "Mangal Dosha",
    dKaal: "Kaal Sarp",
    dSadeSati: "Shani Sade Sati",
    vPresent: "Present",
    vNot: "Not indicated",
    vMangCancel: "Present but cancelled",
    cancelPre: "Cancellation: ",
    kaalSuf: " — present",
    ssRunPre: "Running — phase ",
    ssRunPost: " of 3",
    ssNotRun: "Not running",
    ssPaused: "Sade Sati pause",
    ssSatPre: "Saturn in ",
    ssMid: " vs natal Moon in ",
    ssSatPost: ".",
    ssWinPre: " Window: ",
    ssTo: " to ",
    ssWinPost: ".",
    ssNextPre: "Next window: ",
    ssNextPost: ".",
    signNames: [
      "Aries",
      "Taurus",
      "Gemini",
      "Cancer",
      "Leo",
      "Virgo",
      "Libra",
      "Scorpio",
      "Sagittarius",
      "Capricorn",
      "Aquarius",
      "Pisces",
    ],
    planetNames: {},
    locale: "en-IN",
  },
  hi: {
    title: "मुफ़्त कुंडली (जन्म कुंडली) — बिना साइनअप | Vyotish",
    description:
      "बिना खाते के मुफ़्त जन्म कुंडली बनाएँ। लग्न और नवमांश कुंडली, जन्म पंचांग, ग्रह स्थितियाँ, विंशोत्तरी दशा के तीन स्तर और दोष विवरण देखें।",
    h1: "मुफ़्त कुंडली",
    lede: "वैदिक जन्म कुंडली बनाने के लिए दर्ज जन्म तिथि, स्थानीय समय और जन्म स्थान भरें। खाते की आवश्यकता नहीं है।",
    birthDate: "जन्म तिथि",
    birthTime: "जन्म समय",
    chartStyle: "चार्ट शैली",
    styleNorth: "उत्तर भारतीय",
    styleSouth: "दक्षिण भारतीय",
    ariaNorth: "उत्तर भारतीय कुंडली चार्ट",
    ariaSouth: "दक्षिण भारतीय कुंडली चार्ट",
    placeLabel: "जन्म स्थान",
    submit: "कुंडली बनाएँ",
    errGeneric: "कुंडली नहीं बनाई जा सकी — कृपया विवरण जाँच लें।",
    errPlace: "कृपया सुझावों में से अपना जन्म स्थान चुनें।",
    figPre: "चार्ट (",
    figPost: ") — प्रिंट योग्य SVG",
    h2Planets: "ग्रह स्थितियाँ",
    h2Dasha: "विंशोत्तरी दशा",
    h2Doshas: "दोष नोट्स",
    h2Interp: "अपनी कुंडली समझें",
    fine: "यह रिपोर्ट पारंपरिक वैदिक ज्योतिष पर आधारित है। दोष इन नियमों के वर्गीकरण हैं और किसी हानि या परिणाम की भविष्यवाणी नहीं करते।",
    sumLagna: "लग्न",
    sumBirth: "जन्म (स्थानीय समय)",
    sumDasha: "वर्तमान महादशा",
    padaLbl: " पद ",
    thPlanet: "ग्रह",
    thLon: "रेखांश",
    thSign: "राशि",
    thNak: "नक्षत्र (पद)",
    thD9: "नवमांश (D9)",
    thMotion: "गति",
    retro: "वक्री",
    direct: "मार्गी",
    thLord: "स्वामी",
    thStart: "प्रारंभ",
    thEnd: "समाप्ति",
    thYears: "वर्ष",
    dMangal: "मंगल दोष",
    dKaal: "काल सर्प",
    dSadeSati: "शनि साढ़ेसाती",
    vPresent: "उपस्थित",
    vNot: "संकेत नहीं",
    vMangCancel: "उपस्थित पर निरस्त",
    cancelPre: "निरस्तीकरण: ",
    kaalSuf: " — उपस्थित",
    ssRunPre: "चल रही है — चरण ",
    ssRunPost: "/3",
    ssNotRun: "नहीं चल रही",
    ssPaused: "साढ़े साती में विराम",
    ssSatPre: "शनि ",
    ssMid: " राशि में बनाम जन्म-चंद्र ",
    ssSatPost: " राशि में।",
    ssWinPre: " अवधि: ",
    ssTo: " से ",
    ssWinPost: "।",
    ssNextPre: "अगली अवधि: ",
    ssNextPost: "।",
    signNames: [
      "मेष",
      "वृषभ",
      "मिथुन",
      "कर्क",
      "सिंह",
      "कन्या",
      "तुला",
      "वृश्चिक",
      "धनु",
      "मकर",
      "कुम्भ",
      "मीन",
    ],
    planetNames: {
      Sun: "सूर्य",
      Moon: "चंद्र",
      Mars: "मंगल",
      Mercury: "बुध",
      Jupiter: "गुरु",
      Venus: "शुक्र",
      Saturn: "शनि",
      Rahu: "राहु",
      Ketu: "केतु",
    },
    locale: "hi-IN",
  },
};

export const KUNDLI_REPORT = {
  en: {
    title: "Your Janam Kundli",
    namedTitle: "{name} Janam Kundli",
    fullName: "Full name (optional)",
    consult: "Consult astrologer",
    loading: "Calculating your Kundli…",
    ready: "Your Kundli is ready.",
    east: "East Indian",
    timeHint:
      "Use the time on the birth record. A small difference can change the ascendant or a divisional placement.",
    timeGap: "This local time did not occur at the selected birthplace. Check the recorded time.",
    timeFold: "This local time occurred twice. Choose the occurrence recorded at birth.",
    occurrence: "Birth time occurrence",
    choose: "Choose an occurrence",
    earlier: "Earlier occurrence",
    later: "Later occurrence",
    charts: "Birth charts",
    divisions: {
      D1: "Lagna (D1)",
      D9: "Navamsha (D9)",
      D3: "Drekkana (D3)",
      D7: "Saptamsha (D7)",
      D10: "Dashamsha (D10)",
      D12: "Dwadashamsha (D12)",
    },
    additional: "More divisional charts",
    legend:
      "Numbers are zodiac signs from 1 (Aries) to 12 (Pisces). Asc marks the ascendant and ℞ marks retrograde motion.",
    combustion: "Combustion",
    combust: "Combust",
    clear: "Outside orb",
    notApplicable: "Not applicable",
    unavailable: "Unavailable",
    panchang: "Panchang at birth",
    limbs: { tithi: "Tithi", nakshatra: "Nakshatra", yoga: "Yoga", karana: "Karana", vara: "Vara" },
    dashaHint:
      "Open a Mahadasha to see its Antardashas, then open an Antardasha to see its Pratyantardashas. Times use the birth timezone.",
    levels: ["Mahadasha", "Antardasha", "Pratyantardasha"],
    balance: "Mahadasha balance at birth",
    matching: "Open 36-point Kundli matching",
    print: "Print report",
    method: "How this Kundli was calculated",
    methodSky:
      "Planetary positions use Astronomy Engine, the sidereal zodiac with Lahiri ayanamsha, and mean lunar nodes for Rahu and Ketu. Houses use whole signs. The divisional charts use Parashari rules.",
    methodTime:
      "Birth time uses the selected place’s IANA timezone, including historical offsets available in the timezone database. City coordinates and older local records can differ. Vara follows local sunrise and is unavailable when a nearby sunrise cannot be determined.",
    methodCombustion:
      "Combustion compares the shortest difference in longitude from the Sun with the listed orb. Mercury and Venus use smaller orbs when retrograde. The Sun and lunar nodes are excluded.",
    methodDasha:
      "Vimshottari starts from the Moon’s birth nakshatra. The report shows the balance of the first period plus the next eight Mahadashas, up to one 120-year cycle. Each year is 365.25 days. Subperiods retain their original boundaries when the timeline is clipped at birth.",
    methodDosha:
      "Manglik checks houses 1, 2, 4, 7, 8 and 12 from the ascendant, Moon and Venus, with an exception for Mars in its own or exaltation sign. Kaal Sarp requires all seven non-node grahas in one nodal arc. Sade Sati compares Saturn’s current sign with the natal Moon’s sign and its two neighbours.",
    privacy:
      "The chart request uses date, time, coordinates and timezone for calculation. Birthplace suggestions can use Google Places.",
    privacyLink: "Privacy policy",
  },
  hi: {
    title: "आपकी जन्म कुंडली",
    namedTitle: "{name} की जन्म कुंडली",
    fullName: "पूरा नाम (वैकल्पिक)",
    consult: "ज्योतिषी से परामर्श लें",
    loading: "कुंडली की गणना हो रही है…",
    ready: "आपकी कुंडली तैयार है।",
    east: "पूर्व भारतीय",
    timeHint: "जन्म रिकॉर्ड में दर्ज समय भरें। थोड़ा सा अंतर भी लग्न या वर्ग कुंडली बदल सकता है।",
    timeGap: "चुने गए जन्म स्थान पर यह स्थानीय समय नहीं आया था। दर्ज समय जाँचें।",
    timeFold: "यह स्थानीय समय दो बार आया था। जन्म के समय की सही आवृत्ति चुनें।",
    occurrence: "जन्म समय की आवृत्ति",
    choose: "आवृत्ति चुनें",
    earlier: "पहली बार",
    later: "दूसरी बार",
    charts: "जन्म कुंडलियाँ",
    divisions: {
      D1: "लग्न (D1)",
      D9: "नवमांश (D9)",
      D3: "द्रेष्काण (D3)",
      D7: "सप्तमांश (D7)",
      D10: "दशमांश (D10)",
      D12: "द्वादशांश (D12)",
    },
    additional: "अन्य वर्ग कुंडलियाँ",
    legend: "अंक 1 (मेष) से 12 (मीन) तक की राशियाँ हैं। लग्न का चिह्न उदित राशि और ℞ वक्री गति बताता है।",
    combustion: "अस्त स्थिति",
    combust: "अस्त",
    clear: "अस्त सीमा से बाहर",
    notApplicable: "लागू नहीं",
    unavailable: "उपलब्ध नहीं",
    panchang: "जन्म के समय का पंचांग",
    limbs: { tithi: "तिथि", nakshatra: "नक्षत्र", yoga: "योग", karana: "करण", vara: "वार" },
    dashaHint:
      "अंतर्दशाएँ देखने के लिए महादशा खोलें, फिर प्रत्यंतर्दशाएँ देखने के लिए अंतर्दशा खोलें। समय जन्म स्थान के समय क्षेत्र में दिया गया है।",
    levels: ["महादशा", "अंतर्दशा", "प्रत्यंतर्दशा"],
    balance: "जन्म के समय महादशा का शेष",
    matching: "36 गुण कुंडली मिलान खोलें",
    print: "रिपोर्ट प्रिंट करें",
    method: "इस कुंडली की गणना कैसे हुई",
    methodSky:
      "ग्रहों की स्थिति के लिए Astronomy Engine, लाहिड़ी अयनांश के साथ निरयन राशि चक्र और राहु-केतु के लिए मध्यम चंद्र नोड लिए गए हैं। भाव पूर्ण राशि पर आधारित हैं। वर्ग कुंडलियाँ पाराशरी नियमों का पालन करती हैं।",
    methodTime:
      "जन्म समय चुने गए स्थान के IANA समय क्षेत्र और उपलब्ध ऐतिहासिक समयांतरों से तय होता है। शहर के निर्देशांक और पुराने स्थानीय रिकॉर्ड अलग हो सकते हैं। वार सूर्योदय से आरंभ होता है। निकट का सूर्योदय निर्धारित न होने पर वार उपलब्ध नहीं होता।",
    methodCombustion:
      "अस्त स्थिति सूर्य से रेखांश के सबसे छोटे अंतर और दी गई सीमा पर आधारित है। वक्री बुध और शुक्र की सीमाएँ छोटी हैं। सूर्य और चंद्र नोड पर यह नियम लागू नहीं होता।",
    methodDasha:
      "विंशोत्तरी दशा जन्म के चंद्र नक्षत्र से शुरू होती है। रिपोर्ट पहली महादशा का शेष और अगली आठ महादशाएँ दिखाती है। यह चक्र अधिकतम 120 वर्षों का है। एक वर्ष 365.25 दिनों का है। जन्म से पहले शुरू हुई उपदशाओं की मूल सीमाएँ बनी रहती हैं।",
    methodDosha:
      "मांगलिक जाँच लग्न, चंद्र और शुक्र से 1, 2, 4, 7, 8 और 12वें भाव देखती है। मंगल के स्वराशि या उच्च राशि में होने पर अपवाद लागू है। काल सर्प में सातों ग्रह एक ही राहु-केतु चाप में होते हैं। साढ़ेसाती में शनि की वर्तमान राशि की तुलना जन्म चंद्र की राशि और उसकी दोनों पड़ोसी राशियों से होती है।",
    privacy:
      "गणना के लिए जन्म तिथि, समय, निर्देशांक और समय क्षेत्र इस्तेमाल होते हैं। जन्म स्थान के सुझावों में Google Places का इस्तेमाल हो सकता है।",
    privacyLink: "गोपनीयता नीति",
  },
};
