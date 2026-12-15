/**
 * S40 — hub intro copy (story AC-4): one 120–200 word visible intro under
 * each hub page h1, in EN and HI. Every method statement mirrors the engine
 * and cites the file:
 * - Horoscope periods keyed to IST dates: daily/yesterday/tomorrow cover that
 *   calendar day, weekly runs Monday–Sunday, monthly YYYY-MM, yearly YYYY —
 *   backend/src/horoscope/ist.ts (periodDateKey)
 * - Muhurat verdicts suitable | conditional | unsuitable | unavailable and
 *   the rule checks (weekday, tithi, nakshatra, inauspicious yoga/karana,
 *   lunar-month factors like Chaturmas, time bands, avoid segments like Rahu
 *   Kaal, choghadiya) on the sunrise-to-sunrise Vedic day, Lahiri zodiac —
 *   backend/src/engine/muhurat.ts + muhurat-rules.ts + panchang.ts
 * - One engine convention sitewide: Lahiri sidereal (backend/src/engine/
 *   ayanamsha.ts), geocentric with mean Rahu–Ketu nodes (nodes.ts),
 *   whole-sign houses (kundli.ts)
 * - "Free, instant, no login, computed live" wording mirrors the CALC_TOOL
 *   apiNote (src/lib/i18n/calculators.ts)
 */
import type { Lang } from "../i18n";

export type HubId = "horoscope" | "muhurat" | "astrology" | "calculators";

export interface HubSeo {
  heading: string;
  paras: string[];
}

export const SEO_HUBS: Record<HubId, Record<Lang, HubSeo>> = {
  horoscope: {
    en: {
      heading: "About this page",
      paras: [
        "This section gathers the site's horoscope readings, written for the twelve Moon signs: daily horoscopes for today, yesterday and tomorrow, plus the weekly, monthly and yearly sets.",
        "Every reading is keyed to a date in Indian Standard Time — a daily horoscope covers that calendar day, a weekly horoscope runs Monday to Sunday, and the monthly and yearly sets follow the calendar month and calendar year.",
        "These are general interpretations written for each Moon sign, not personal predictions for you individually: a Moon-sign reading cannot know your ascendant, dasha or full chart, so it stays at sign level.",
        "For a reading anchored to your own birth details, open the kundli calculator first and read your exact Moon sign, nakshatra and dasha from your own chart.",
      ],
    },
    hi: {
      heading: "इस पेज के बारे में",
      paras: [
        "यह खंड साइट के राशिफल वाचन एक जगह लाता है — बारह चंद्र राशियों के लिए लिखे: आज, बीते कल और आने वाले कल के दैनिक राशिफल, साथ में साप्ताहिक, मासिक और वार्षिक सेट।",
        "हर वाचन भारतीय मानक समय (IST) की एक तिथि से बँधा है — दैनिक राशिफल उसी कैलेंडर दिन का है, साप्ताहिक सोमवार से रविवार तक चलता है, और मासिक व वार्षिक सेट कैलेंडर के महीने और वर्ष के हैं।",
        "ये हर चंद्र राशि के लिए लिखे सामान्य वाचन हैं, आपकी व्यक्तिगत भविष्यवाणी नहीं: चंद्र-राशि वाचन आपकी लग्न, दशा या पूरी कुंडली नहीं जानता, इसलिए वह राशि-स्तर पर रहता है।",
        "अपने जन्म-विवरण से बँधा वाचन चाहिए तो पहले कुंडली कैलकुलेटर खोलें और अपनी कुंडली से सही चंद्र राशि, नक्षत्र और दशा पढ़ें।",
      ],
    },
  },

  muhurat: {
    en: {
      heading: "About this page",
      paras: [
        "This section helps you find auspicious windows. You can read today's muhurat windows for your city, or use the finder to search a date range for ten events: marriage, engagement, griha pravesh, vehicle purchase, property, business opening, naamkaran, mundan, annaprashan and travel.",
        "Each date gets a verdict — suitable, conditional, unsuitable or unavailable — from rules that check the weekday, tithi, nakshatra, avoidance of inauspicious yogas and karanas, lunar-month factors such as Chaturmas, time bands, avoid segments such as Rahu Kaal, and choghadiya, all counted on the sunrise-to-sunrise Vedic day.",
        "The engine works in the Lahiri sidereal zodiac for the city you choose, and a conditional verdict means some rules pass and some do not — the result lists which.",
      ],
    },
    hi: {
      heading: "इस पेज के बारे में",
      paras: [
        "यह खंड शुभ मुहूर्त खोजने में मदद करता है। आप अपने शहर के आज के मुहूर्त देख सकते हैं, या खोजक से किसी तिथि-सीमा में दस कार्यों के लिए देख सकते हैं: विवाह, सगाई, गृह प्रवेश, वाहन खरीद, संपत्ति, व्यापार आरंभ, नामकरण, मुंडन, अन्नप्राशन और यात्रा।",
        "हर तिथि को निर्णय मिलता है — उपयुक्त, शर्तों के साथ, अनुपयुक्त या अनुपलब्ध — नियमों से, जो सप्ताह का दिन, तिथि, नक्षत्र, अशुभ योग-करणों से बचाव, चातुर्मास जैसे चंद्र-मास के कारक, समय-खंड, राहु काल जैसे वर्जित खंड और चोघड़िया जाँचते हैं — सब सूर्योदय से सूर्योदय तक गिने गए वैदिक दिन पर।",
        "इंजन आपके चुने शहर के लिए लाहिड़ी निरयन चक्र में गणना करता है, और शर्तों के साथ वाला निर्णय कहता है कि कुछ नियम पूरे हुए और कुछ नहीं — परिणाम बताता है कौन-से।",
      ],
    },
  },

  astrology: {
    en: {
      heading: "About this page",
      paras: [
        "This page indexes the site's astrology sections: kundli charts for any birth date, time and place, matching for two charts, the calculator list, and the learn articles that explain the terms used across the site.",
        "The tools compute at request time on the Vyotish engine, so the pages follow one consistent set of conventions: the Lahiri sidereal zodiac, geocentric planet positions, the mean Rahu–Ketu axis, and whole-sign houses counted from the ascendant.",
        "Each calculator page also carries an About this calculator section that states its inputs, method and limits in plain language, so you can check how a result was produced before you read further. Nothing on these pages is a prediction of events; the tools state positions and classifications, and interpretation lives in the articles.",
      ],
    },
    hi: {
      heading: "इस पेज के बारे में",
      paras: [
        "यह पेज साइट के ज्योतिष खंडों का सूचकांक है: किसी भी जन्म तिथि, समय और स्थान की कुंडली, दो कुंडलियों का मिलान, कैलकुलेटर सूची, और साइट में आए शब्दों को समझाने वाले लेख।",
        "सभी यंत्र Vyotish इंजन पर उसी क्षण गणना करते हैं, इसलिए पन्ने एक ही परंपरा-सेट मानते हैं: लाहिड़ी निरयन चक्र, भूकेन्द्रीय ग्रह-स्थिति, माध्य राहु–केतु अक्ष, और लग्न से गिने गए पूर्ण-राशि भाव।",
        "हर कैलकुलेटर पेज पर इस कैलकुलेटर के बारे में खंड भी है, जो सादे भाषा में उसके इनपुट, विधि और सीमाएँ बताता है, ताकि आगे पढ़ने से पहले आप जाँच सकें कि परिणाम कैसे बना। इन पन्नों पर कुछ भी घटनाओं की भविष्यवाणी नहीं है; यंत्र स्थितियाँ और वर्गीकरण बताते हैं, व्याख्या लेखों में है।",
      ],
    },
  },

  calculators: {
    en: {
      heading: "About this page",
      paras: [
        "This page lists every calculator on the site: the featured cards above, then the full list — chart and dasha tools, dosha checks, transits, the numerology set and the just-for-fun games.",
        "Every tool computes live from the inputs you enter, free and without a login, as the note on each page says.",
        "The engine follows one convention throughout — the Lahiri sidereal zodiac, geocentric positions, the mean Rahu–Ketu axis and whole-sign houses — and every tool page carries an About this calculator section naming its inputs, method and one limitation, so you know how each result is produced.",
        "Start from the featured cards if you are new; each link opens a tool page that states what it needs from you and how it calculates.",
      ],
    },
    hi: {
      heading: "इस पेज के बारे में",
      paras: [
        "यह पेज साइट के सभी कैलकुलेटर सूचीबद्ध करता है: ऊपर चुनिंदा कार्ड, फिर पूरी सूची — कुंडली और दशा के यंत्र, दोष जाँच, गोचर, अंक ज्योतिष का सेट और मनोरंजन के खेल।",
        "हर यंत्र आपके दर्ज इनपुट से उसी क्षण गणना करता है — मुफ़्त, बिना लॉगिन — जैसा हर पेज की टिप्पणी कहती है।",
        "इंजन पूरी साइट में एक परंपरा मानता है — लाहिड़ी निरयन चक्र, भूकेन्द्रीय स्थिति, माध्य राहु–केतु अक्ष और पूर्ण-राशि भाव — और हर यंत्र पेज पर इस कैलकुलेटर के बारे में खंड उसके इनपुट, विधि और एक सीमा बताता है, ताकि आप जानें कि परिणाम कैसे बनता है।",
        "नए उपयोगकर्ता चुनिंदा कार्ड से शुरू करें; हर कड़ी ऐसा यंत्र पेज खोलती है जो पहले बताता है कि वह आपसे क्या लेता है और कैसे गणना करता है।",
      ],
    },
  },
};
