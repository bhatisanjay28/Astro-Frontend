/**
 * Kundli Matching page vocabulary (S24) — labels, hints and the
 * JS-injected result lines (verdicts, Manglik rows, table headers). JS
 * phrases are prefix strings composed client-side (define:vars is JSON-only).
 */
import type { Lang } from "../i18n";

export const MATCHING: Record<
  Lang,
  {
    title: string;
    description: string;
    h1: string;
    lede: string;
    boy: string;
    girl: string;
    boyDate: string;
    boyTime: string;
    boyPlace: string;
    girlDate: string;
    girlTime: string;
    girlPlace: string;
    submit: string;
    hint: string;
    fine: string;
    // JS-injected
    errFields: string;
    matching: string;
    fail: string;
    thKoota: string;
    thPoints: string;
    thDetail: string;
    manglikH3: string;
    rowBoyManglik: string;
    rowGirlManglik: string;
    rowReading: string;
    rowBoyProfile: string;
    rowGirlProfile: string;
    moonLbl: string;
    padaLbl: string;
    errBackend: string;
  }
> = {
  en: {
    title: "Kundli Matching — Ashtakoota Guna Milan | Vyotish",
    description:
      "36-guna Ashtakoota marriage matching with per-koota explanations, plus classical Manglik checks from Lagna, Moon and Venus — computed by the Vyotish engine.",
    h1: "Kundli Matching",
    lede: "Compare two birth charts using eight traditional Ashtakoota factors for a score out of 36. The report also checks Manglik placements from Lagna, Moon and Venus.",
    boy: "Boy",
    girl: "Girl",
    boyDate: "Boy birth date",
    boyTime: "Boy birth time",
    boyPlace: "Boy birth place",
    girlDate: "Girl birth date",
    girlTime: "Girl birth time",
    girlPlace: "Girl birth place",
    submit: "Match Kundlis",
    hint: "The Ashtakoota table and Manglik checks appear here.",
    fine: "This score describes a traditional astrological method. Scoring rules vary across schools and these results do not predict relationship outcomes.",
    errFields: "Please pick both birth dates and select each birth place from the suggestions.",
    matching: "Matching 36 gunas across 8 kootas…",
    fail: "Match computation failed.",
    thKoota: "Koota",
    thPoints: "Points",
    thDetail: "Detail",
    manglikH3: "Manglik dosha",
    rowBoyManglik: "Boy Manglik",
    rowGirlManglik: "Girl Manglik",
    rowReading: "Reading",
    rowBoyProfile: "Boy profile",
    rowGirlProfile: "Girl profile",
    moonLbl: "Moon ",
    padaLbl: " pada ",
    errBackend: "The backend could not be reached — please refresh and try again.",
  },
  hi: {
    title: "कुंडली मिलान — अष्टकूट गुण मिलान | Vyotish",
    description:
      "36 गुण अष्टकूट विवाह मिलान — प्रत्येक कूट की व्याख्या के साथ, और लग्न, चंद्र तथा शुक्र से शास्त्रीय मांगलिक जाँच — व्योतिष इंजन द्वारा गणना।",
    h1: "कुंडली मिलान",
    lede: "अष्टकूट के आठ पारंपरिक कारकों से दो कुंडलियों की तुलना करें और 36 में से अंक देखें। लग्न, चंद्र और शुक्र से मांगलिक स्थिति भी जाँची जाती है।",
    boy: "वर",
    girl: "वधू",
    boyDate: "वर की जन्म तिथि",
    boyTime: "वर का जन्म समय",
    boyPlace: "वर का जन्म स्थान",
    girlDate: "वधू की जन्म तिथि",
    girlTime: "वधू का जन्म समय",
    girlPlace: "वधू का जन्म स्थान",
    submit: "कुंडलियाँ मिलाएँ",
    hint: "अष्टकूट तालिका और मांगलिक जाँच यहाँ दिखाई देंगी।",
    fine: "ये अंक एक पारंपरिक ज्योतिष पद्धति पर आधारित हैं। अलग-अलग परंपराओं में नियम बदल सकते हैं। ये परिणाम संबंध के भविष्य का अनुमान नहीं लगाते।",
    errFields: "कृपया दोनों जन्म-तिथियाँ चुनें और प्रत्येक जन्म स्थान सुझावों में से चुनें।",
    matching: "8 कूटों में 36 गुण मिलाए जा रहे हैं…",
    fail: "मिलान गणना असफल रही।",
    thKoota: "कूट",
    thPoints: "अंक",
    thDetail: "विवरण",
    manglikH3: "मांगलिक दोष",
    rowBoyManglik: "वर मांगलिक",
    rowGirlManglik: "वधू मांगलिक",
    rowReading: "वाचन",
    rowBoyProfile: "वर की कुंडली",
    rowGirlProfile: "वधू की कुंडली",
    moonLbl: "चंद्र ",
    padaLbl: " पद ",
    errBackend: "बैकएंड तक पहुँच नहीं बन पाई — कृपया रीफ़्रेश करके दोबारा कोशिश करें।",
  },
};

export const MATCH_RESULT = {
  en: {
    koota: {
      varna: "Varna",
      vashya: "Vashya",
      tara: "Tara",
      yoni: "Yoni",
      graha_maitri: "Graha Maitri",
      gana: "Gana",
      bhakoot: "Bhakoot",
      nadi: "Nadi",
    },
    attributes: {
      chatushpada: "Chatushpada",
      manava: "Manava",
      jalachara: "Jalachara",
      vanachara: "Vanachara",
      keeta: "Keeta",
      Ashwa: "Horse",
      Gaja: "Elephant",
      Mesha: "Goat",
      Sarpa: "Serpent",
      Shwan: "Dog",
      Marjara: "Cat",
      Mushaka: "Rat",
      Gau: "Cow",
      Mahisha: "Buffalo",
      Vyaghra: "Tiger",
      Mriga: "Deer",
      Vanara: "Monkey",
      Nakula: "Mongoose",
      Simha: "Lion",
    },
    method:
      "North Indian Ashtakoota with Lahiri Moon positions. Varna, Vashya and Gana use the bride and groom roles. The total adds the eight raw scores. Any dosha exception is shown alongside its score.",
    review:
      "Use this report as a traditional guide. A qualified astrologer can review both full charts, including the 7th house, Navamsha and dasha timing.",
    bands: {
      below_18: "Below the traditional 18-point threshold",
      from_18: "Middle score band",
      from_25: "Upper score band",
      from_33: "Highest score band",
    },
    explanations: {
      varnaYes: "The groom's traditional Moon-sign rank meets the bride's.",
      varnaNo: "The bride's traditional Moon-sign rank is higher.",
      vashya: "The five Moon-sign groups are paired in bride–groom order.",
      tara: "Counts run from each partner's nakshatra to the other. Each favorable direction earns 1.5 points.",
      yoni: "The 14-animal table gives a score for these two nakshatra animals.",
      sameRuler: "Both Moon signs have the same ruler.",
      differentRulers: "The rulers' natural relationships, groom to bride and bride to groom",
      gana: "The two nakshatra groups are paired in bride–groom order.",
      bhakoot: "Inclusive Moon-sign distance in both directions",
      nadiSame: "The nakshatras share a Nadi.",
      nadiDifferent: "The nakshatras belong to different Nadis.",
    },
    relations: { friend: "friend", neutral: "neutral", enemy: "enemy" },
    status: { absent: "Dosha absent.", present: "Dosha present.", cancelled: "Dosha cancelled." },
    relief: {
      same_sign_different_stars: "Same Moon sign with different nakshatras.",
      same_star_different_signs: "Same nakshatra in different Moon signs.",
      same_star_different_padas: "Same nakshatra with different padas.",
      same_sign_lord: "Both Moon signs have the same ruler.",
      friendly_sign_lords: "The Moon-sign rulers are mutual friends.",
      moon_d9_lords: "The Moon Navamsha rulers are the same or mutual friends.",
      bhakootFriend:
        "The rulers are mutual friends, both Tara directions score points and the Nadis differ.",
    },
    manglik: {
      lagna: "Lagna",
      moon: "Moon",
      venus: "Venus",
      houses: "Mars house from each reference",
      mars: "Mars sign",
      own_sign: "Mars is in its own sign.",
      exalted: "Mars is in its exaltation sign.",
      house_sign: "Each flagged house qualifies for a Mars sign exception.",
      houseRelief: "House and sign exception from",
      compare: [
        "Neither chart has an active Manglik placement under this method.",
        "One chart has an active Manglik placement under this method.",
        "Both charts have active Manglik placements. This tradition treats them as balancing in the pair.",
      ],
    },
  },
  hi: {
    koota: {
      varna: "वर्ण",
      vashya: "वश्य",
      tara: "तारा",
      yoni: "योनि",
      graha_maitri: "ग्रह मैत्री",
      gana: "गण",
      bhakoot: "भकूट",
      nadi: "नाड़ी",
    },
    attributes: {
      Brahmin: "ब्राह्मण",
      Kshatriya: "क्षत्रिय",
      Vaishya: "वैश्य",
      Shudra: "शूद्र",
      chatushpada: "चतुष्पद",
      manava: "मानव",
      jalachara: "जलचर",
      vanachara: "वनचर",
      keeta: "कीट",
      Ashwa: "अश्व",
      Gaja: "गज",
      Mesha: "मेष (भेड़)",
      Sarpa: "सर्प",
      Shwan: "श्वान",
      Marjara: "मार्जार (बिल्ली)",
      Mushaka: "मूषक",
      Gau: "गाय",
      Mahisha: "महिष (भैंस)",
      Vyaghra: "व्याघ्र",
      Mriga: "मृग",
      Vanara: "वानर",
      Nakula: "नकुल (नेवला)",
      Simha: "सिंह",
      Janma: "जन्म",
      Sampat: "संपत",
      Vipat: "विपत",
      Kshema: "क्षेम",
      Pratyari: "प्रत्यरि",
      Sadhaka: "साधक",
      Vadha: "वध",
      Mitra: "मित्र",
      "Ati-mitra": "अतिमित्र",
      Deva: "देव",
      Manushya: "मनुष्य",
      Rakshasa: "राक्षस",
      Adi: "आदि",
      Madhya: "मध्य",
      Antya: "अन्त्य",
    },
    method:
      "यह उत्तर भारतीय अष्टकूट पद्धति है। चंद्र स्थिति के लिए लाहिड़ी अयनांश लिया गया है। वर्ण, वश्य और गण में वर-वधू का क्रम मायने रखता है। कुल में आठों कूटों के मूल अंक जुड़ते हैं। दोष का परिहार उसी कूट के साथ दिखाया जाता है।",
    review:
      "इस रिपोर्ट को पारंपरिक मार्गदर्शन के रूप में देखें। योग्य ज्योतिषी से दोनों की पूरी कुंडलियों के सातवें भाव, नवांश और दशा काल की समीक्षा कराएँ।",
    bands: {
      below_18: "पारंपरिक 18 अंक की सीमा से कम",
      from_18: "मध्यम अंक श्रेणी",
      from_25: "ऊँची अंक श्रेणी",
      from_33: "सबसे ऊँची अंक श्रेणी",
    },
    explanations: {
      varnaYes: "वर का पारंपरिक चंद्र राशि वर्ण वधू के वर्ण के बराबर या ऊपर है।",
      varnaNo: "वधू का पारंपरिक चंद्र राशि वर्ण वर के वर्ण से ऊपर है।",
      vashya: "चंद्र राशि के पाँच वश्य वर्गों की तुलना वधू-वर क्रम में होती है।",
      tara: "दोनों दिशाओं में एक नक्षत्र से दूसरे तक गिनती होती है। हर अनुकूल दिशा के 1.5 अंक मिलते हैं।",
      yoni: "इन दोनों नक्षत्रों की योनियों के अंक 14 पशु-श्रेणियों की तालिका से आते हैं।",
      sameRuler: "दोनों चंद्र राशियों के स्वामी एक ही ग्रह हैं।",
      differentRulers: "राशि स्वामियों की नैसर्गिक मैत्री, वर से वधू और वधू से वर",
      gana: "दोनों नक्षत्र गणों की तुलना वधू-वर क्रम में होती है।",
      bhakoot: "दोनों दिशाओं में चंद्र राशियों की समावेशी गिनती",
      nadiSame: "दोनों नक्षत्रों की नाड़ी समान है।",
      nadiDifferent: "दोनों नक्षत्रों की नाड़ियाँ अलग हैं।",
    },
    relations: { friend: "मित्र", neutral: "सम", enemy: "शत्रु" },
    status: { absent: "दोष नहीं है।", present: "दोष है।", cancelled: "दोष का परिहार लागू है।" },
    relief: {
      same_sign_different_stars: "चंद्र राशि समान है और नक्षत्र अलग हैं।",
      same_star_different_signs: "नक्षत्र समान है और चंद्र राशियाँ अलग हैं।",
      same_star_different_padas: "नक्षत्र समान है और चरण अलग हैं।",
      same_sign_lord: "दोनों चंद्र राशियों का स्वामी एक ही ग्रह है।",
      friendly_sign_lords: "चंद्र राशि स्वामी परस्पर मित्र हैं।",
      moon_d9_lords: "चंद्र नवांश स्वामी समान या परस्पर मित्र हैं।",
      bhakootFriend: "राशि स्वामी परस्पर मित्र हैं, दोनों दिशाओं में तारा के अंक मिले हैं और नाड़ियाँ अलग हैं।",
    },
    manglik: {
      lagna: "लग्न",
      moon: "चंद्र",
      venus: "शुक्र",
      houses: "प्रत्येक संदर्भ से मंगल का भाव",
      mars: "मंगल की राशि",
      own_sign: "मंगल अपनी राशि में है।",
      exalted: "मंगल अपनी उच्च राशि में है।",
      house_sign: "दोष वाले सभी भावों में मंगल की राशि का अपवाद लागू है।",
      houseRelief: "भाव और राशि का अपवाद इन संदर्भों से लागू है",
      compare: [
        "इन नियमों के अनुसार किसी भी कुंडली में सक्रिय मंगल दोष नहीं है।",
        "इन नियमों के अनुसार एक कुंडली में सक्रिय मंगल दोष है।",
        "दोनों कुंडलियों में सक्रिय मंगल दोष है। इस परंपरा में दोनों दोषों को मिलान में संतुलित माना जाता है।",
      ],
    },
  },
} as const;
