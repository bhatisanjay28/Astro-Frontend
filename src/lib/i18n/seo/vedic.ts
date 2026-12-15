/**
 * S40 — "About this calculator" copy for the five core birth-chart tools.
 * Every method statement mirrors the backend engine and cites the file:
 * - Moon/planet geocentric sidereal positions, 27 nakshatras x 4 padas:
 *   backend/src/engine/kundli.ts
 * - Lahiri ayanamsha: backend/src/engine/ayanamsha.ts
 * - Vimshottari cycle, lord years, 365.25-day year, nakshatra balance:
 *   backend/src/engine/dasha.ts
 * - Sade Sati phases, 200-day pause rule, dhaiya, noon-UTC as-of date:
 *   backend/src/engine/transits.ts
 */
import type { Lang } from "../../i18n";
import type { SeoBlock } from "./types";

export const VEDIC_SEO: Record<string, Record<Lang, SeoBlock>> = {
  rashi: {
    en: {
      heading: "About this calculator",
      paras: [
        "This calculator finds your Moon sign (Rashi) — the sign the Moon occupied at your birth moment. In Vedic astrology the Moon sign anchors a horoscope, which is why daily rashiphal is written for Moon signs. The result also shows the Moon's nakshatra and pada at birth.",
      ],
      qa: [
        {
          q: "What does this calculator need?",
          a: [
            "Your birth date, birth time and birth place. The place fixes the historical time zone, so enter the city where you were born. The birth time matters: the Moon crosses a sign in about two and a half days, so births near a boundary need an exact time.",
          ],
        },
        {
          q: "How is this calculated?",
          a: [
            "The engine takes the Moon's geocentric longitude for your birth instant, subtracts the Lahiri ayanamsha to get the sidereal position, and reads the thirty-degree sign from it. The nakshatra divides the same longitude into 27 segments of 13°20′, each with four padas.",
          ],
        },
        {
          q: "How do you read the result?",
          a: [
            "The sign shown is your Janma Rashi, given in English and Hindi. Read daily rashiphal for that Moon sign, and use the nakshatra and pada for dasha and muhurat work. If the degree falls close to a sign edge, treat the neighbouring sign as possible.",
          ],
        },
        {
          q: "What are the limits?",
          a: [
            "Everything depends on the birth time you enter. A small time error can move a boundary-case Moon into the next sign, and the calculator has no way to detect a wrong time. A birth certificate time or a family record is the best input.",
          ],
        },
      ],
    },
    hi: {
      heading: "इस कैलकुलेटर के बारे में",
      paras: [
        "यह कैलकुलेटर आपकी चंद्र राशि (राशि) निकालता है — जन्म क्षण पर चंद्रमा जिस राशि में था। वैदिक ज्योतिष में चंद्र राशि ही कुंडली की धुरी होती है, इसीलिए दैनिक राशिफल चंद्र राशि के अनुसार लिखा जाता है। परिणाम में जन्म के समय का नक्षत्र और पद भी दिखता है।",
      ],
      qa: [
        {
          q: "यह यंत्र आपसे क्या लेता है?",
          a: [
            "जन्म तिथि, जन्म समय और जन्म स्थान। स्थान से ऐतिहासिक समय क्षेत्र तय होता है, इसलिए वही शहर चुनें जहाँ आपका जन्म हुआ। जन्म समय महत्वपूर्ण है: चंद्रमा करीब ढाई दिन में एक राशि पार करता है, इसलिए सीमा के पास के जन्मों के लिए सटीक समय चाहिए।",
          ],
        },
        {
          q: "यह गणना कैसे होती है?",
          a: [
            "इंजन आपके जन्म क्षण के लिए चंद्रमा का भूकेन्द्रीय देशांतर निकालता है, उस पर लाहिड़ी अयनांश घटाकर निरयन स्थिति बनाता है और उससे 30 डिग्री वाली राशि पढ़ता है। नक्षत्र के लिए वही देशांतर 13°20′ के 27 भागों में बँटता है, हर नक्षत्र के चार पद होते हैं।",
          ],
        },
        {
          q: "परिणाम कैसे समझें?",
          a: [
            "दिखी राशि आपकी जन्म राशि है, अंग्रेज़ी और हिंदी दोनों में। उस चंद्र राशि का दैनिक राशिफल पढ़ें, और दशा या मुहूर्त के काम में नक्षत्र व पद लें। अंश राशि के किनारे के पास हो तो बगल की राशि भी संभव मानें।",
          ],
        },
        {
          q: "सीमाएँ क्या हैं?",
          a: [
            "सब कुछ आपके दर्ज जन्म समय पर टिका है। समय में थोड़ी गलती सीमा-केस चंद्रमा को अगली राशि में ले जा सकती है, और यंत्र गलत समय पहचान नहीं सकता। जन्म प्रमाणपत्र या परिवार का दर्ज समय सबसे भरोसेमंद इनपुट है।",
          ],
        },
      ],
    },
  },

  nakshatra: {
    en: {
      heading: "About this calculator",
      paras: [
        "This calculator gives the nakshatra the Moon occupied at your birth, the pada inside it, and the planetary lord of that nakshatra. The birth nakshatra is the anchor of the Vimshottari dasha timeline: its lord opens the first period of the sequence.",
      ],
      qa: [
        {
          q: "What does this calculator need?",
          a: [
            "Birth date, birth time and birth place. The city sets the historical time zone. A nakshatra spans 13°20′ of the Moon's motion and a pada spans 3°20′, so an exact birth time matters more here than for the sign alone.",
          ],
        },
        {
          q: "How is this calculated?",
          a: [
            "The Lahiri sidereal longitude of the Moon is divided into 27 equal nakshatras of 13°20′, and each nakshatra into four padas. The nakshatra's fixed lord then supplies the ruling planet. The fraction of the segment still to be covered sets the balance of the first dasha period.",
          ],
        },
        {
          q: "How do you read the result?",
          a: [
            "You get the nakshatra name, the pada (1 to 4) and the lord. Use the lord to check the opening mahadasha on the Vimshottari page, and the nakshatra and pada wherever your tradition needs them.",
          ],
        },
        {
          q: "What are the limits?",
          a: [
            "The pada divides the nakshatra into quarters, so a modest time error shifts the pada more easily than the nakshatra itself. Near a segment boundary the neighbouring nakshatra — and with it the whole dasha start — can change.",
          ],
        },
      ],
    },
    hi: {
      heading: "इस कैलकुलेटर के बारे में",
      paras: [
        "यह कैलकुलेटर जन्म के समय चंद्रमा का नक्षत्र, उसके भीतर का पद और उस नक्षत्र का ग्रह-स्वामी देता है। जन्म नक्षत्र विंशोत्तरी दशा-क्रम की धुरी है: उसी का स्वामी पहली दशा खोलता है।",
      ],
      qa: [
        {
          q: "यह यंत्र आपसे क्या लेता है?",
          a: [
            "जन्म तिथि, जन्म समय और जन्म स्थान। शहर ऐतिहासिक समय क्षेत्र तय करता है। नक्षत्र चंद्रमा की गति के 13°20′ का होता है और पद 3°20′ का, इसलिए यहाँ राशि से भी अधिक सटीक जन्म समय चाहिए।",
          ],
        },
        {
          q: "यह गणना कैसे होती है?",
          a: [
            "चंद्रमा का लाहिड़ी निरयन देशांतर 13°20′ के 27 बराबर नक्षत्रों में बँटता है और हर नक्षत्र चार पदों में। नक्षत्र का निश्चित स्वामी शासक ग्रह देता है। खंड का शेष भाग पहली दशा का बकाया तय करता है।",
          ],
        },
        {
          q: "परिणाम कैसे समझें?",
          a: [
            "आपको नक्षत्र का नाम, पद (1 से 4) और स्वामी मिलता है। स्वामी से विंशोत्तरी पेज पर पहली महादशा जाँचें, और नक्षत्र व पद जहाँ आपकी परंपरा माँगे वहाँ लें।",
          ],
        },
        {
          q: "सीमाएँ क्या हैं?",
          a: [
            "पद नक्षत्र को चार हिस्सों में बाँटता है, इसलिए थोड़ी सी समय-गलती नक्षत्र से ज़्यादा आसानी से पद बदल देती है। खंड की सीमा के पास बगल का नक्षत्र — और उसके साथ पूरी दशा की शुरुआत — बदल सकता है।",
          ],
        },
      ],
    },
  },

  lagna: {
    en: {
      heading: "About this calculator",
      paras: [
        "This calculator finds your Lagna — the sign rising on the eastern horizon at your birth moment — together with its lord and the nakshatra of the rising degree. The Lagna sets house one in a whole-sign chart, so it decides where every planet sits.",
      ],
      qa: [
        {
          q: "What does this calculator need?",
          a: [
            "Birth date, exact birth time and birth place. The Lagna is the most time-sensitive basic point of a chart: the eastern horizon moves through all twelve signs in a day, so a few minutes can change the result.",
          ],
        },
        {
          q: "How is this calculated?",
          a: [
            "From the date, time and coordinates the engine builds the local sidereal time, intersects the eastern horizon with the ecliptic, and subtracts the Lahiri ayanamsha to state the ascendant in the sidereal zodiac.",
          ],
        },
        {
          q: "How do you read the result?",
          a: [
            "You get the rising sign with its lord and nakshatra. In whole-sign houses the Lagna's sign is the first house and the following signs become houses two to twelve — the arrangement the kundli page uses.",
          ],
        },
        {
          q: "What are the limits?",
          a: [
            "If the birth time is unknown or rounded, treat the Lagna as provisional — the rising degree can cross into the next sign with a modest shift in time. This calculator does not adjust or rectify a birth time.",
          ],
        },
      ],
    },
    hi: {
      heading: "इस कैलकुलेटर के बारे में",
      paras: [
        "यह कैलकुलेटर आपका लग्न निकालता है — जन्म क्षण पर पूर्व क्षितिज पर उदित राशि — उसका स्वामी और उदित अंश का नक्षत्र सहित। पूर्ण-राशि चार्ट में लग्न ही पहला भाव होता है, इसलिए यह तय करता है कि हर ग्रह कहाँ बैठता है।",
      ],
      qa: [
        {
          q: "यह यंत्र आपसे क्या लेता है?",
          a: [
            "जन्म तिथि, सटीक जन्म समय और जन्म स्थान। लग्न कुंडली का सबसे समय-संवेदी बिंदु है: पूर्वी क्षितिज एक दिन में बारहों राशियों से गुज़रता है, इसलिए कुछ मिनट भी परिणाम बदल सकते हैं।",
          ],
        },
        {
          q: "यह गणना कैसे होती है?",
          a: [
            "तिथि, समय और निर्देशांक से इंजन स्थानीय नाक्षत्र समय बनाता है, पूर्वी क्षितिज का क्रांतिवृत्त से प्रतिच्छेद निकालता है, और लाहिड़ी अयनांश घटाकर निरयन ज्योतिष में लग्न बताता है।",
          ],
        },
        {
          q: "परिणाम कैसे समझें?",
          a: [
            "आपको उदित राशि, उसका स्वामी और नक्षत्र मिलता है। पूर्ण-राशि भावों में लग्न की राशि पहला भाव है और आगे की राशियाँ दूसरे से बारहवें भाव बनती हैं — वही क्रम कुंडली पेज इस्तेमाल करता है।",
          ],
        },
        {
          q: "सीमाएँ क्या हैं?",
          a: [
            "जन्म समय अज्ञात या अनुमानित हो तो लग्न को अनंतिम मानें — समय में थोड़े बदलाव पर उदित अंश अगली राशि में जा सकता है। यह कैलकुलेटर जन्म समय दुरुस्त नहीं करता।",
          ],
        },
      ],
    },
  },

  "vimshottari-dasha": {
    en: {
      heading: "About this calculator",
      paras: [
        "This calculator lays out your Vimshottari mahadasha timeline from birth: every period with its start and end dates, the period running now, and the antardashas inside the active mahadasha. Vimshottari is the 120-year planetary period cycle used across Vedic astrology.",
      ],
      qa: [
        {
          q: "What does this calculator need?",
          a: [
            "Birth date, birth time and birth place. The tool needs the Moon's exact nakshatra at birth, so the same accuracy you would give a birth-chart tool applies here.",
          ],
        },
        {
          q: "How is this calculated?",
          a: [
            "The Moon's birth nakshatra sets the first lord, and the fraction of that nakshatra still to be covered sets the balance of the first period. The nine lords then follow in fixed order over a 120-year cycle counted with a 365.25-day year, and each mahadasha splits into proportional antardashas.",
          ],
        },
        {
          q: "How do you read the result?",
          a: [
            "Find the row covering the calculation instant — that is the running mahadasha — and read its antardashas beneath it. Earlier periods sit in the past and later ones ahead; the table is a timeline, not a forecast of events.",
          ],
        },
        {
          q: "What are the limits?",
          a: [
            "The 365.25-day year is a fixed convention, so period dates can differ by days from tables that count calendar years. Schools publish small variants of the cycle, and the periods carry traditional interpretations rather than outcomes.",
          ],
        },
      ],
    },
    hi: {
      heading: "इस कैलकुलेटर के बारे में",
      paras: [
        "यह कैलकुलेटर जन्म से आपकी विंशोत्तरी महादशा-गाथा खड़ी करता है: हर दशा उसके प्रारंभ और अंत की तिथियों के साथ, इस समय चल रही दशा, और सक्रिय महादशा के भीतर की अंतर्दशाएँ। विंशोत्तरी वैदिक ज्योतिष का 120 वर्ष का ग्रह-काल चक्र है।",
      ],
      qa: [
        {
          q: "यह यंत्र आपसे क्या लेता है?",
          a: [
            "जन्म तिथि, जन्म समय और जन्म स्थान। यंत्र को जन्म के समय चंद्रमा का सटीक नक्षत्र चाहिए, इसलिए जन्म-चार्ट यंत्र जितनी सटीकता यहाँ भी लगती है।",
          ],
        },
        {
          q: "यह गणना कैसे होती है?",
          a: [
            "चंद्रमा के जन्म नक्षत्र से पहला स्वामी और उस नक्षत्र के शेष भाग से पहली दशा का बकाया तय होता है। फिर नौ स्वामी निश्चित क्रम में 365.25 दिन के वर्ष से गिने 120 वर्ष के चक्र में चलते हैं, और हर महादशा आनुपातिक अंतर्दशाओं में बँटती है।",
          ],
        },
        {
          q: "परिणाम कैसे समझें?",
          a: [
            "गणना के क्षण को कवर करती पंक्ति ढूँढें — वही चल रही महादशा है — और उसकी अंतर्दशाएँ नीचे पढ़ें। पहले की दशाएँ बीते समय में और आगे की दशाएँ आने वाले समय में हैं; यह तालिका समय-रेखा है, घटनाओं का भविष्य कथन नहीं।",
          ],
        },
        {
          q: "सीमाएँ क्या हैं?",
          a: [
            "365.25 दिन का वर्ष एक स्थिर परंपरा है, इसलिए कैलेंडर वर्ष गिनने वाली तालिकाओं से तिथियों में दिनों का अंतर आ सकता है। परंपराएँ चक्र के छोटे प्रकार भी बताती हैं, और दशाओं की व्याख्या परंपरागत होती है, परिणाम नहीं।",
          ],
        },
      ],
    },
  },

  "sade-sati": {
    en: {
      heading: "About this calculator",
      paras: [
        "This calculator checks Saturn's Sade Sati against your birth Moon sign: whether it is running now, which of its three phases applies, when the window opened and ends, the dhaiya spans, and the next window after this one.",
      ],
      qa: [
        {
          q: "What does this calculator need?",
          a: [
            "Your birth date, time and place, plus an optional check-as-of date. Leave that date empty to evaluate the current moment.",
          ],
        },
        {
          q: "How is this calculated?",
          a: [
            "The engine compares the Lahiri sidereal position of Saturn with your natal Moon sign. Sade Sati covers the stretch when Saturn transits the 12th, 1st and 2nd signs from that Moon sign, split into three phases. A short exit that returns within 200 days stays inside the same window as a pause.",
          ],
        },
        {
          q: "How do you read the result?",
          a: [
            "The result shows the current status, the phase (1, 2 or 3), the window start and end, and any dhaiya — the spans when Saturn is in the 4th or 8th sign from your Moon.",
          ],
        },
        {
          q: "What are the limits?",
          a: [
            "An entered date is evaluated at noon UTC, so it is a day-level check. The tool states a transit window; it does not predict what the period will bring, and a transit is one factor of a full chart, not a reading on its own.",
          ],
        },
      ],
    },
    hi: {
      heading: "इस कैलकुलेटर के बारे में",
      paras: [
        "यह कैलकुलेटर आपकी जन्म चंद्र राशि के सापेक्ष शनि की साढ़े साती जाँचता है: अभी चल रही है या नहीं, तीन चरणों में से कौन-सा लागू है, अवधि कब खुली और कब खत्म होगी, ढैया के विस्तार, और इसके बाद की अगली अवधि।",
      ],
      qa: [
        {
          q: "यह यंत्र आपसे क्या लेता है?",
          a: [
            "जन्म तिथि, समय और स्थान, साथ में वैकल्पिक जाँच-तिथि। वह तिथि खाली छोड़ें तो वर्तमान क्षण आँका जाता है।",
          ],
        },
        {
          q: "यह गणना कैसे होती है?",
          a: [
            "इंजन शनि की लाहिड़ी निरयन स्थिति की तुलना जन्म की चंद्र राशि से करता है। साढ़े साती वह अवधि है जब शनि चंद्र राशि से 12वीं, पहली और दूसरी राशियों में गोचर करता है, तीन चरणों में बँटी हुई। 200 दिनों के भीतर लौटने वाला छोटा बाहर-जाना उसी अवधि का विराम गिना जाता है।",
          ],
        },
        {
          q: "परिणाम कैसे समझें?",
          a: [
            "परिणाम में वर्तमान स्थिति, चरण (1, 2 या 3), अवधि का प्रारंभ और अंत, और हुई ढैया दिखती हैं — वे विस्तार जब शनि आपकी चंद्र राशि से चौथी या आठवीं राशि में होता है।",
          ],
        },
        {
          q: "सीमाएँ क्या हैं?",
          a: [
            "दर्ज तिथि 12:00 UTC पर आँकी जाती है, यानी जाँच दिन-स्तर की है। यंत्र गोचर की अवधि बताता है; वह नहीं बताता कि अवधि क्या लाएगी, और गोचर पूरी कुंडली का एक कारक है, अकेला वाचन नहीं।",
          ],
        },
      ],
    },
  },
};
