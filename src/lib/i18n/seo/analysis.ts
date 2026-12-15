/**
 * S40 — "About this calculator" copy for the five analysis tools.
 * Method statements and their engine sources:
 * - Mangal houses {1,2,4,7,8,12} from Lagna/Moon/Venus, whole-sign houses,
 *   cancellation in Aries/Scorpio (own) or Capricorn (exalted):
 *   backend/src/engine/matching.ts + backend/src/engine/kundli.ts
 * - Kaal Sarp hemming over the mean Rahu–Ketu axis, type by Rahu's
 *   whole-sign house: backend/src/engine/tools.ts; mean nodes:
 *   backend/src/engine/nodes.ts
 * - Jaimini 7 karakas by descending in-sign degree, no nodes:
 *   backend/src/engine/tools.ts
 * - Ishta devata via Karakamsha navamsha, 12th-from rule, occupant else
 *   sign lord, disputed deity rows: backend/src/engine/tools.ts
 * - Transits: geocentric Lahiri sidereal longitudes, mean nodes:
 *   backend/src/engine/kundli.ts + ayanamsha.ts + nodes.ts
 */
import type { Lang } from "../../i18n";
import type { SeoBlock } from "./types";

export const ANALYSIS_SEO: Record<string, Record<Lang, SeoBlock>> = {
  "mangal-dosha": {
    en: {
      heading: "About this calculator",
      paras: [
        "This calculator checks Mangal Dosha: whether Mars sits in houses 1, 2, 4, 7, 8 or 12 when counted from your ascendant, your Moon and your Venus, and whether a classical cancellation applies to a flagged position.",
      ],
      qa: [
        {
          q: "What does this calculator need?",
          a: [
            "Birth date, birth time and birth place, plus an optional gender field. Gender is context only — the house check and the cancellation rule do not depend on it.",
          ],
        },
        {
          q: "How is this calculated?",
          a: [
            "Positions are computed in the Lahiri sidereal zodiac with whole-sign houses. Mars is checked against the six houses from each of three reference points — Lagna, Moon and Venus. A flagged Mars in Aries, Scorpio or Capricorn counts as cancelled under the classical rule this tool applies.",
          ],
        },
        {
          q: "How do you read the result?",
          a: [
            "You see the house Mars occupies from each of the three points, a flag where a dosha house matches, and the cancellation note where it applies. A chart with no flags has no Mangal Dosha under this method.",
          ],
        },
        {
          q: "What are the limits?",
          a: [
            "This is one tradition's method: whole-sign houses and the 1-2-4-7-8-12 house list. Other schools use different lists or extra cancellations, so tools can legitimately disagree. A flag describes a chart position — it is not a verdict about a person or a marriage.",
          ],
        },
      ],
    },
    hi: {
      heading: "इस कैलकुलेटर के बारे में",
      paras: [
        "यह कैलकुलेटर मंगल दोष जाँचता है: मंगल आपके लग्न, चंद्र और शुक्र से गिने भाव 1, 2, 4, 7, 8 या 12 में है या नहीं, और दोष वाली स्थिति पर शास्त्रीय निवारण लगता है या नहीं।",
      ],
      qa: [
        {
          q: "यह यंत्र आपसे क्या लेता है?",
          a: [
            "जन्म तिथि, जन्म समय और जन्म स्थान, साथ में वैकल्पिक लिंग। लिंग केवल जानकारी है — भाव-जाँच और निवारण नियम उस पर निर्भर नहीं करते।",
          ],
        },
        {
          q: "यह गणना कैसे होती है?",
          a: [
            "स्थितियाँ लाहिड़ी निरयन ज्योतिष में, पूर्ण-राशि भावों से गणित होती हैं। मंगल तीन बिंदुओं — लग्न, चंद्र और शुक्र — से छह-छह भावों में जाँचा जाता है। दोष वाले भाव में मंगल मेष, वृश्चिक या मकर में हो तो यह यंत्र शास्त्रीय नियम से उसे निवारित गिनता है।",
          ],
        },
        {
          q: "परिणाम कैसे समझें?",
          a: [
            "आपको तीनों बिंदुओं से मंगल का भाव, जहाँ दोष का भाव मेल खाता है वहाँ ध्वज, और लागू होने पर निवारण-टिप्पणी दिखती है। बिना ध्वज का चार्ट इस पद्धति में मंगल दोष से मुक्त है।",
          ],
        },
        {
          q: "सीमाएँ क्या हैं?",
          a: [
            "यह एक परंपरा की पद्धति है: पूर्ण-राशि भाव और 1-2-4-7-8-12 भाव-सूची। दूसरी परंपराएँ अलग सूचियाँ या अतिरिक्त निवारण लेती हैं, इसलिए यंत्रों में भिन्नता स्वाभाविक है। ध्वज कुंडली की स्थिति बताता है — वह किसी व्यक्ति या विवाह का निर्णय नहीं है।",
          ],
        },
      ],
    },
  },

  "kaal-sarp": {
    en: {
      heading: "About this calculator",
      paras: [
        "This calculator checks the Kala Sarpa pattern: whether all seven classical grahas lie on one side of the Rahu–Ketu axis, and which of the classical twelve types applies when they do.",
      ],
      qa: [
        {
          q: "What does this calculator need?",
          a: [
            "Birth date, birth time and birth place. The pattern depends on every graha's position at one instant, so the birth-time accuracy of a birth-chart tool applies here too.",
          ],
        },
        {
          q: "How is this calculated?",
          a: [
            "Rahu and Ketu are computed as the mean lunar nodes, exactly opposite each other, in the Lahiri sidereal zodiac. If Sun through Saturn all fall on one side of that axis, the yoga is present, and its type is named after the whole-sign house Rahu occupies from the ascendant.",
          ],
        },
        {
          q: "How do you read the result?",
          a: [
            "The result states whether the pattern is present and, if so, its type name. When it is absent, one or more grahas sit outside the hemming — a plain chart, with nothing further to read into it.",
          ],
        },
        {
          q: "What are the limits?",
          a: [
            "This tool uses the mean node; true-node methods shift the axis slightly and can flip borderline charts. The hemming test is also strict — a single graha crossing the axis boundary breaks the pattern, so a small birth-time error can change the answer.",
          ],
        },
      ],
    },
    hi: {
      heading: "इस कैलकुलेटर के बारे में",
      paras: [
        "यह कैलकुलेटर काल सर्प स्थिति जाँचता है: क्या सातों ग्रह राहु–केतु अक्ष के एक ही ओर हैं, और हों तो शास्त्रीय बारह प्रकारों में से कौन-सा लागू होता है।",
      ],
      qa: [
        {
          q: "यह यंत्र आपसे क्या लेता है?",
          a: [
            "जन्म तिथि, जन्म समय और जन्म स्थान। स्थिति हर ग्रह की एक ही क्षण की जगह पर टिकी है, इसलिए जन्म-चार्ट यंत्र जितनी सटीक जन्म-समय यहाँ भी चाहिए।",
          ],
        },
        {
          q: "यह गणना कैसे होती है?",
          a: [
            "राहु और केतु माध्य चंद्र नोड के रूप में, एक-दूसरे के ठीक सामने, लाहिड़ी निरयन ज्योतिष में गणित होते हैं। सूर्य से शनि तक सातों ग्रह अक्ष के एक ही आधे हिस्से में हों तो योग बनता है, और उसका प्रकार लग्न से राहु के पूर्ण-राशि भाव के नाम पर होता है।",
          ],
        },
        {
          q: "परिणाम कैसे समझें?",
          a: [
            "परिणाम बताता है कि स्थिति बनी है या नहीं, और बनी हो तो प्रकार का नाम। न बनने पर कम से कम एक ग्रह अक्ष के बाहर है — सादा चार्ट, उसमें और कुछ पढ़ने को नहीं।",
          ],
        },
        {
          q: "सीमाएँ क्या हैं?",
          a: [
            "यह यंत्र माध्य नोड लेता है; स्थूल (true) नोड पद्धति अक्ष को थोड़ा हिलाती है और सीमा-केस चार्ट बदल सकती है। घेराव की जाँच कड़ी भी है — एक ग्रह अक्ष की सीमा पार करे तो स्थिति टूट जाती है, इसलिए छोटी समय-गलती जवाब बदल सकती है।",
          ],
        },
      ],
    },
  },

  karakas: {
    en: {
      heading: "About this calculator",
      paras: [
        "This calculator ranks the seven classical grahas — Sun through Saturn — by the degrees they have covered within their signs and labels them with the seven Jaimini char karakas, from Atmakaraka, through Amatyakaraka, down to Darakaraka.",
      ],
      qa: [
        {
          q: "What does this calculator need?",
          a: [
            "Birth date, birth time and birth place. In-sign degrees change steadily through the day, so an exact birth time keeps the ranking stable.",
          ],
        },
        {
          q: "How is this calculated?",
          a: [
            "The engine computes Lahiri sidereal positions and sorts the seven grahas by their in-sign degrees, highest first. The highest degree becomes the Atmakaraka. Rahu and Ketu are not part of this seven-karaka scheme.",
          ],
        },
        {
          q: "How do you read the result?",
          a: [
            "You get a table of seven karakas with the graha behind each one. The Atmakaraka is the entry the ishta-devata calculator builds on, so follow it there for the classical worship anchor.",
          ],
        },
        {
          q: "What are the limits?",
          a: [
            "Some traditions use eight karakas by adding Rahu counted in reverse. This tool applies the seven-graha scheme and says so; results from an eight-karaka tool will legitimately differ.",
          ],
        },
      ],
    },
    hi: {
      heading: "इस कैलकुलेटर के बारे में",
      paras: [
        "यह कैलकुलेटर सूर्य से शनि तक सात ग्रहों को उनकी राशि के भीतर तय किए अंशों से क्रम में लगाकर सात जैमिनी चर कारक लगाता है — आत्मकारक से, अमात्यकारक होते हुए, दाराकारक तक।",
      ],
      qa: [
        {
          q: "यह यंत्र आपसे क्या लेता है?",
          a: [
            "जन्म तिथि, जन्म समय और जन्म स्थान। राशि-भीतर के अंश दिन भर बदलते रहते हैं, इसलिए सटीक जन्म समय क्रम को स्थिर रखता है।",
          ],
        },
        {
          q: "यह गणना कैसे होती है?",
          a: [
            "इंजन लाहिड़ी निरयन स्थितियाँ निकालकर सातों ग्रहों को उनके राशि-भीतर अंशों के अनुसार, सबसे अधिक पहले, क्रम में लगाता है। सबसे अधिक अंश वाला आत्मकारक बनता है। राहु और केतु इस सात-कारक पद्धति में नहीं हैं।",
          ],
        },
        {
          q: "परिणाम कैसे समझें?",
          a: [
            "आपको सात कारकों की तालिका मिलती है, हर कारक के पीछे उसका ग्रह। आत्मकारक ही इष्ट देवता कैलकुलेटर का आधार है, इसलिए उपासना का शास्त्रीय आधार वहाँ देखें।",
          ],
        },
        {
          q: "सीमाएँ क्या हैं?",
          a: [
            "कुछ परंपराएँ राहु को उल्टे अंश से जोड़कर आठ कारक गिनती हैं। यह यंत्र सात-ग्रह पद्धति लगाता है और यह खुलकर बताता है; आठ-कारक यंत्र से परिणाम भिन्न होना स्वाभाविक है।",
          ],
        },
      ],
    },
  },

  "ishta-devata": {
    en: {
      heading: "About this calculator",
      paras: [
        "This calculator suggests an ishta devata — a personal deity — from the classical Karakamsha method: the sign your Atmakaraka occupies in the navamsha chart decides where to look.",
      ],
      qa: [
        {
          q: "What does this calculator need?",
          a: [
            "Birth date, birth time and birth place. The tool first needs the Atmakaraka, which comes from exact in-sign degrees, so birth-time accuracy carries through.",
          ],
        },
        {
          q: "How is this calculated?",
          a: [
            "The seven-karaka ranking gives the Atmakaraka; its navamsha sign is the Karakamsha. The engine examines the 12th sign from the Karakamsha in the navamsha chart: the graha occupying it with the highest in-sign degree is chosen, and an empty sign falls back to that sign's lord.",
          ],
        },
        {
          q: "How do you read the result?",
          a: [
            "You see the Atmakaraka, its navamsha sign, the chosen graha or lord, and the deity or deities mapped to it. Where more than one deity attaches to a graha, the table shows the variants and marks the disputed ones.",
          ],
        },
        {
          q: "What are the limits?",
          a: [
            "Deity tables differ across traditions, and the tool discloses disputed rows instead of hiding them. The result is a classical reference point for worship — not an instruction and not a replacement for the tradition you follow.",
          ],
        },
      ],
    },
    hi: {
      heading: "इस कैलकुलेटर के बारे में",
      paras: [
        "यह कैलकुलेटर शास्त्रीय करकांश पद्धति से इष्ट देवता सुझाता है: आत्मकारक नवांश कुंडली में जिस राशि में बैठता है, वही देखने की दिशा तय करती है।",
      ],
      qa: [
        {
          q: "यह यंत्र आपसे क्या लेता है?",
          a: [
            "जन्म तिथि, जन्म समय और जन्म स्थान। यंत्र को पहले आत्मकारक चाहिए, जो राशि-भीतर के सटीक अंशों से बनता है, इसलिए जन्म समय की सटीकता यहाँ भी चलती है।",
          ],
        },
        {
          q: "यह गणना कैसे होती है?",
          a: [
            "सात-कारक क्रम से आत्मकारक मिलता है; उसकी नवांश राशि करकांश है। इंजन नवांश कुंडली में करकांश से 12वीं राशि देखता है: उसमें सबसे अधिक राशि-अंश वाला ग्रह चुना जाता है, और राशि खाली हो तो उस राशि का स्वामी लिया जाता है।",
          ],
        },
        {
          q: "परिणाम कैसे समझें?",
          a: [
            "आपको आत्मकारक, उसकी नवांश राशि, चुना गया ग्रह या स्वामी, और उससे जुड़े देवता दिखते हैं। एक ग्रह से एक से अधिक देवता जुड़े हों तो तालिका विकल्प दिखाती है और विवादित को चिह्नित करती है।",
          ],
        },
        {
          q: "सीमाएँ क्या हैं?",
          a: [
            "देवता तालिकाएँ परंपरा-भेद से बदलती हैं, और यंत्र विवादित पंक्तियाँ छिपाने के बजाय खोलकर दिखाता है। परिणाम उपासना का शास्त्रीय आधार है — आदेश नहीं और आपकी परंपरा का विकल्प भी नहीं।",
          ],
        },
      ],
    },
  },

  transits: {
    en: {
      heading: "About this calculator",
      paras: [
        "This calculator shows the current transit chart: where the nine grahas sit right now in the Lahiri sidereal zodiac, with the calculation time shown in the time zone you choose.",
      ],
      qa: [
        {
          q: "What does this calculator need?",
          a: [
            "Only a place. The place selects the displayed time zone — it does not change any planetary position, because the same instant gives the same positions worldwide. No birth details are entered here.",
          ],
        },
        {
          q: "How is this calculated?",
          a: [
            "Astronomy Engine supplies geocentric longitudes for the Sun through Saturn, and Rahu and Ketu are computed as the mean lunar nodes. Every longitude is stated in the Lahiri sidereal zodiac.",
          ],
        },
        {
          q: "How do you read the result?",
          a: [
            "Each graha shows with its current sign and longitude, and the header records the calculation instant. Compare these signs with your birth chart to see where a transit falls for you.",
          ],
        },
        {
          q: "What are the limits?",
          a: [
            "This is a snapshot of one moment: positions move continuously and the display does not refresh on its own — fetch again for an update. It shows signs, not houses; house-by-house transit readings need your own birth chart.",
          ],
        },
      ],
    },
    hi: {
      heading: "इस कैलकुलेटर के बारे में",
      paras: [
        "यह कैलकुलेटर वर्तमान गोचर दिखाता है: इस समय नौ ग्रह लाहिड़ी निरयन ज्योतिष में कहाँ हैं, और गणना का समय आपके चुने समय क्षेत्र में क्या है।",
      ],
      qa: [
        {
          q: "यह यंत्र आपसे क्या लेता है?",
          a: [
            "केवल एक स्थान। स्थान दिखाए जाने वाला समय क्षेत्र चुनता है — किसी ग्रह की स्थिति नहीं बदलता, क्योंकि एक ही क्षण पर स्थितियाँ हर जगह एक सी हैं। यहाँ जन्म-विवरण नहीं माँगे जाते।",
          ],
        },
        {
          q: "यह गणना कैसे होती है?",
          a: [
            "Astronomy Engine सूर्य से शनि तक के भूकेन्द्रीय देशांतर देता है, और राहु–केतु माध्य चंद्र नोड के रूप में गणित होते हैं। हर देशांतर लाहिड़ी निरयन ज्योतिष में बताया जाता है।",
          ],
        },
        {
          q: "परिणाम कैसे समझें?",
          a: [
            "हर ग्रह अपनी वर्तमान राशि और देशांतर के साथ दिखता है, और शीर्षक में गणना क्षण दर्ज होता है। इन राशियों को अपनी जन्म कुंडली से मिलाएँ तो पता चलता है कि गोचर आपके लिए कहाँ पड़ रहा है।",
          ],
        },
        {
          q: "सीमाएँ क्या हैं?",
          a: [
            "यह एक क्षण की तस्वीर है: स्थितियाँ लगातार बदलती हैं और प्रदर्शन अपने आप ताज़ा नहीं होता — अपडेट के लिए दोबारा लाएँ। यह राशियाँ दिखाता है, भाव नहीं; भाव-दर-भाव गोचर के लिए अपनी जन्म कुंडली चाहिए।",
          ],
        },
      ],
    },
  },
};
