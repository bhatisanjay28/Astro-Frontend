/**
 * S40 — "About this calculator" copy for the date, sign and just-for-fun
 * tools. Method statements and their engine sources:
 * - Moon phase: 8 sectors of 22.5° tropical Moon–Sun elongation, illumination
 *   and new/full instants from Astronomy Engine, age since previous new moon:
 *   backend/src/engine/calculators.ts
 * - Sun sign: tropical sign plus Lahiri-sidereal rashi/nakshatra/pada, date
 *   only = 12:00 UTC, cusp flag within 1°: backend/src/engine/calculators.ts;
 *   ayanamsha: backend/src/engine/ayanamsha.ts
 * - Age: completed Gregorian y/m/d, Feb 29 → Mar 1 in common years, UTC
 *   totals: backend/src/engine/tools.ts (ageOn)
 * - Name compatibility, love, friendship, flames: deterministic letter/digit
 *   games on fixed tables: backend/src/engine/tools.ts
 */
import type { Lang } from "../../i18n";
import type { SeoBlock } from "./types";

export const FUN_SEO: Record<string, Record<Lang, SeoBlock>> = {
  "moon-phase": {
    en: {
      heading: "About this calculator",
      paras: [
        "This calculator shows the Moon's phase for any date: the phase name, the illuminated fraction of the disc, the Moon's age in days, its sidereal sign, and the dates of the next new moon and full moon.",
      ],
      qa: [
        {
          q: "What does this calculator need?",
          a: [
            "A date and, optionally, a time in UTC. A date without a time is treated as 12:00 UTC, as noted on the page.",
          ],
        },
        {
          q: "How is this calculated?",
          a: [
            "The phase is set by the angle between the Moon and the Sun, in eight sectors of 22.5 degrees centred on the main phases. The illuminated fraction and the next new and full instants come from the Astronomy Engine library, and the age counts days since the previous new moon.",
          ],
        },
        {
          q: "How do you read the result?",
          a: [
            "The percentage is the lit share of the disc, so it grows from new moon to full moon and falls again. The sidereal sign shown is the Moon's Lahiri sign at that instant.",
          ],
        },
        {
          q: "What are the limits?",
          a: [
            "The date is read in UTC, so an evening in India belongs to the UTC date you entered. Near a sector boundary the phase label is a naming convention — the percentage itself stays precise.",
          ],
        },
      ],
    },
    hi: {
      heading: "इस कैलकुलेटर के बारे में",
      paras: [
        "यह कैलकुलेटर किसी भी तिथि की चंद्र कला दिखाता है: कला का नाम, चंद्रमा का प्रकाशांश (बत्ती हिस्सा), चंद्र आयु दिनों में, उस क्षण की निरयन राशि, और आगामी अमावस्या व पूर्णिमा की तिथियाँ।",
      ],
      qa: [
        {
          q: "यह यंत्र आपसे क्या लेता है?",
          a: [
            "एक तिथि और वैकल्पिक रूप से UTC में समय। बिना समय की तिथि को 12:00 UTC माना जाता है, जैसा पेज पर लिखा है।",
          ],
        },
        {
          q: "यह गणना कैसे होती है?",
          a: [
            "कला सूर्य और चंद्र के बीच के कोण से तय होती है — मुख्य कलाओं पर केंद्रित 22.5 डिग्री के आठ खंड। प्रकाशांश और अगली अमावस्या–पूर्णिमा के क्षण Astronomy Engine लाइब्रेरी से आते हैं, और चंद्र आयु पिछली अमावस्या के बाद के दिन गिनती है।",
          ],
        },
        {
          q: "परिणाम कैसे समझें?",
          a: [
            "प्रतिशत चंद्रमा के बत्ते हिस्से का है — अमावस्या से पूर्णिमा तक बढ़ता और फिर घटता है। दिखाई गई निरयन राशि उसी क्षण चंद्रमा की लाहिड़ी राशि है।",
          ],
        },
        {
          q: "सीमाएँ क्या हैं?",
          a: [
            "तिथि UTC में पढ़ी जाती है, इसलिए भारत की शाम आपकी दर्ज UTC तिथि में गिनी जाती है। खंड-सीमा के पास कला का नाम नामकरण-परंपरा है — प्रतिशत स्वयं सटीक रहता है।",
          ],
        },
      ],
    },
  },

  "sun-sign": {
    en: {
      heading: "About this calculator",
      paras: [
        "This calculator shows two answers side by side: your Western (tropical) sun sign and your Vedic Surya Rashi, with the sidereal nakshatra, pada and planetary lord of the Sun at your birth.",
      ],
      qa: [
        {
          q: "What does this calculator need?",
          a: [
            "Your date of birth. Birth time and place are optional, but they pin the exact instant — without them the tool computes for 12:00 UTC on that date.",
          ],
        },
        {
          q: "How is this calculated?",
          a: [
            "The Sun's geocentric longitude gives the tropical sign. Subtracting the Lahiri ayanamsha from that longitude gives the sidereal sign, which sets the Surya Rashi, the nakshatra and its pada and lord.",
          ],
        },
        {
          q: "How do you read the result?",
          a: [
            "The two signs usually differ, because the sidereal zodiac is shifted back by the ayanamsha. Use the tropical sign for Western horoscopes and the Surya Rashi for Vedic ones; the page shows both without ranking them.",
          ],
        },
        {
          q: "What are the limits?",
          a: [
            "Near a sign boundary — within about one degree — the tool flags the cusp, because a small shift flips the sign. A date-only entry defaults to noon UTC and can land in the wrong sign, so enter time and place when you can.",
          ],
        },
      ],
    },
    hi: {
      heading: "इस कैलकुलेटर के बारे में",
      paras: [
        "यह कैलकुलेटर दो उत्तर साथ दिखाता है: आपका पश्चिमी (ट्रॉपिकल) सूर्य राशि और आपका वैदिक सूर्य राशि, साथ में जन्म के समय सूर्य की निरयन नक्षत्र, चरण और ग्रह-स्वामी।",
      ],
      qa: [
        {
          q: "यह यंत्र आपसे क्या लेता है?",
          a: [
            "जन्म तिथि। जन्म समय और स्थान वैकल्पिक हैं, पर वे सही क्षण तय करते हैं — न देने पर यंत्र उसी तिथि के 12:00 UTC के लिए गणना करता है।",
          ],
        },
        {
          q: "यह गणना कैसे होती है?",
          a: [
            "सूर्य की भूकेन्द्रीय रेखांश से ट्रॉपिकल राशि बनती है। उसी रेखांश से लाहिड़ी अयनांश घटाने पर निरयन राशि मिलती है, जिससे सूर्य राशि, नक्षत्र और उसका चरण व स्वामी तय होते हैं।",
          ],
        },
        {
          q: "परिणाम कैसे समझें?",
          a: [
            "दोनों राशियाँ प्रायः भिन्न होती हैं, क्योंकि निरयन चक्र अयनांश जितना पीछे हटा होता है। पश्चिमी राशि-फल के लिए ट्रॉपिकल और वैदिक पद्धति के लिए सूर्य राशि लें; पेज दोनों बिना श्रेष्ठता दिखाता है।",
          ],
        },
        {
          q: "सीमाएँ क्या हैं?",
          a: [
            "राशि-सीमा के पास — लगभग एक डिग्री के भीतर — यंत्र संक्रांति (cusp) चिह्नित करता है, क्योंकि मामूली बदलाव राशि पलट देता है। केवल तिथि देने पर डिफ़ॉल्ट दोपहर UTC है और राशि ग़लत हो सकती है — संभव हो तो समय और स्थान दें।",
          ],
        },
      ],
    },
  },

  age: {
    en: {
      heading: "About this calculator",
      paras: [
        "This calculator works out your exact age: completed years, whole months and remaining days, plus total weeks and hours, and the date of your next birthday.",
      ],
      qa: [
        {
          q: "What does this calculator need?",
          a: [
            "Your date of birth and, optionally, an age-at date. Leave the second field empty and the tool uses today's date in your time zone, as noted on the page.",
          ],
        },
        {
          q: "How is this calculated?",
          a: [
            "The tool counts completed Gregorian years first, then whole months up to the matching day, then the remaining days — borrowing the last day of a shorter month when needed. A February 29 anniversary falls on March 1 in common years. Totals use UTC, and the hours figure is calendar days times 24.",
          ],
        },
        {
          q: "How do you read the result?",
          a: [
            "The y/m/d row is the age you would state — it counts completed units, so the days figure never reaches a full month. The week and hour totals are the same span expressed differently.",
          ],
        },
        {
          q: "What are the limits?",
          a: [
            "Whole dates only — no birth time, so no hour-level age on the birthday itself. The calendar is the standard Gregorian one; regional calendar variants are not applied.",
          ],
        },
      ],
    },
    hi: {
      heading: "इस कैलकुलेटर के बारे में",
      paras: [
        "यह कैलकुलेटर आपकी सही आयु निकालता है: पूर्ण वर्ष, पूरे महीने और शेष दिन, साथ में कुल सप्ताह और घंटे, और अगले जन्मदिन की तिथि।",
      ],
      qa: [
        {
          q: "यह यंत्र आपसे क्या लेता है?",
          a: [
            "जन्म तिथि और वैकल्पिक रूप से जिस तिथि तक आयु गिननी है। दूसरा खाना खाली छोड़ें तो यंत्र आपके समय-मंडल की आज की तारीख लेता है, जैसा पेज पर लिखा है।",
          ],
        },
        {
          q: "यह गणना कैसे होती है?",
          a: [
            "यंत्र पहले पूर्ण ग्रेगोरी वर्ष गिनता है, फिर मिलते दिन तक के पूरे महीने, फिर शेष दिन — ज़रूरत पर छोटे महीने का आख़िरी दिन उधार लेकर। साधारण वर्षों में फरवरी 29 का सालगिरह मार्च 1 को गिरता है। कुल योग UTC में हैं, और घंटों का आँकड़ा कैलेंडर दिन × 24 है।",
          ],
        },
        {
          q: "परिणाम कैसे समझें?",
          a: [
            "वर्ष-माह-दिन वाली पंक्ति वही आयु है जो आप कहते — वह पूर्ण इकाइयाँ गिनती है, इसलिए दिन का आँकड़ा कभी पूरा महीना नहीं पहुँचता। सप्ताह और घंटे वही अवधि अलग तरीके से बताते हैं।",
          ],
        },
        {
          q: "सीमाएँ क्या हैं?",
          a: [
            "केवल पूरी तिथियाँ — जन्म समय नहीं, इसलिए जन्मदिन के दिन घंटा-स्तर की आयु नहीं। कैलेंडर मानक ग्रेगोरी है; क्षेत्रीय कैलेंडर लागू नहीं होते।",
          ],
        },
      ],
    },
  },

  "name-compatibility": {
    en: {
      heading: "About this calculator",
      paras: [
        "This calculator reduces two names to their Chaldean number roots and reads the pair against a fixed table of number relationships, returning a harmony band for the two spellings you enter.",
      ],
      qa: [
        {
          q: "What does this calculator need?",
          a: [
            "Two names spelled in English letters. No birth dates are involved, so the result depends only on the spellings.",
          ],
        },
        {
          q: "How is this calculated?",
          a: [
            "Each name's letters are valued on the Chaldean table and reduced to a root digit. The pair of roots is then looked up in a fixed matrix of number relationships to return the harmony band, along with a combined root.",
          ],
        },
        {
          q: "How do you read the result?",
          a: [
            "You get one band per spelling pair, and identical inputs always return the identical band — the mapping is deterministic. Treat the band as a numerology convention about the spellings, not about the people.",
          ],
        },
        {
          q: "What are the limits?",
          a: [
            "A band computed from letter counts cannot assess a real relationship. A different spelling of either name gives a different band, and no result here predicts how the relationship will go.",
          ],
        },
      ],
    },
    hi: {
      heading: "इस कैलकुलेटर के बारे में",
      paras: [
        "यह कैलकुलेटर दो नामों के कैल्डियन मूल अंक निकालकर अंक-संबंधों की एक निश्चित तालिका से पढ़ता है और आपकी दर्ज वर्तनियों के लिए एक अनुकूलता श्रेणी लौटाता है।",
      ],
      qa: [
        {
          q: "यह यंत्र आपसे क्या लेता है?",
          a: [
            "अंग्रेज़ी अक्षरों में लिखे दो नाम। जन्म तिथि की भूमिका नहीं, इसलिए परिणाम केवल वर्तनी पर निर्भर है।",
          ],
        },
        {
          q: "यह गणना कैसे होती है?",
          a: [
            "हर नाम के अक्षरों के कैल्डियन मान जोड़कर मूल अंक निकाला जाता है। दोनों मूल अंकों की जोड़ी अंक-संबंधों की एक स्थिर तालिका में देखी जाती है, जिससे अनुकूलता श्रेणी और एक संयुक्त मूल मिलते हैं।",
          ],
        },
        {
          q: "परिणाम कैसे समझें?",
          a: [
            "हर वर्तनी-जोड़ी के लिए एक श्रेणी मिलती है, और वही इनपुट हमेशा वही श्रेणी देते हैं — मैपिंग निश्चित है। श्रेणी को वर्तनियों के बारे में अंक-ज्योतिष परंपरा मानें, लोगों के बारे में नहीं।",
          ],
        },
        {
          q: "सीमाएँ क्या हैं?",
          a: [
            "अक्षर-गिनती से निकली श्रेणी किसी वास्तविक रिश्ते का आकलन नहीं कर सकती। किसी भी नाम की वर्तनी बदलने पर श्रेणी बदलती है, और यहाँ कोई परिणाम रिश्ते के चलने की भविष्यवाणी नहीं करता।",
          ],
        },
      ],
    },
  },

  love: {
    en: {
      heading: "About this calculator",
      paras: [
        "This calculator runs the classic LOVE letter game on two names and returns a percentage. The page marks it for fun, and the percentage measures letter counts, nothing else.",
      ],
      qa: [
        {
          q: "What does this calculator need?",
          a: ["Two names spelled in English letters. No birth details are involved."],
        },
        {
          q: "How is this calculated?",
          a: [
            "The tool counts how many letters of the word LOVE appear across both names and reduces any count above nine. It then repeatedly adds neighbouring digits until two digits remain, with a fallback that reduces sums to single digits if the rounds run too long.",
          ],
        },
        {
          q: "How do you read the result?",
          a: [
            "You get a percentage from 0 to 99. The same two names always produce the same percentage — the game is deterministic.",
          ],
        },
        {
          q: "What are the limits?",
          a: [
            "This is an entertainment game: it measures the letters in two spellings, not affection. A different spelling changes the percentage, and no result here describes a real bond.",
          ],
        },
      ],
    },
    hi: {
      heading: "इस कैलकुलेटर के बारे में",
      paras: [
        "यह कैलकुलेटर दो नामों पर प्रसिद्ध LOVE अक्षर-खेल चलाकर एक प्रतिशत लौटाता है। पेज इसे मनोरंजन हेतु चिह्नित करता है, और प्रतिशत केवल अक्षर-गिनती मापता है, और कुछ नहीं।",
      ],
      qa: [
        {
          q: "यह यंत्र आपसे क्या लेता है?",
          a: ["अंग्रेज़ी अक्षरों में लिखे दो नाम। जन्म-विवरण की भूमिका नहीं।"],
        },
        {
          q: "यह गणना कैसे होती है?",
          a: [
            "यंत्र दोनों नामों में LOVE शब्द के अक्षरों की गिनती लेकर नौ से बड़ी गिनती घटाता है। फिर बार-बार पड़ोसी अंक जोड़ता जाता है जब तक दो अंक रह जाएँ — चक्कर बहुत लंबे खिंचे तो योग एक-एक अंक में घटाने का बैकअप नियम लगता है।",
          ],
        },
        {
          q: "परिणाम कैसे समझें?",
          a: [
            "आपको 0 से 99 तक का प्रतिशत मिलता है। वही दो नाम हमेशा वही प्रतिशत देते हैं — खेल निश्चित (deterministic) है।",
          ],
        },
        {
          q: "सीमाएँ क्या हैं?",
          a: [
            "यह मनोरंजन का खेल है: यह दो वर्तनियों के अक्षर गिनता है, प्रेम नहीं। वर्तनी बदलने पर प्रतिशत बदलता है, और यहाँ कोई परिणाम वास्तविक रिश्ते का वर्णन नहीं करता।",
          ],
        },
      ],
    },
  },

  friendship: {
    en: {
      heading: "About this calculator",
      paras: [
        "This calculator runs the FRIEND letter game on two names and returns a percentage. Like its sibling games it is deterministic, and the page marks it for fun.",
      ],
      qa: [
        {
          q: "What does this calculator need?",
          a: ["Two names spelled in English letters. No birth details are involved."],
        },
        {
          q: "How is this calculated?",
          a: [
            "The tool counts how many letters of the word FRIEND appear across both names, reduces any count above nine, then repeatedly adds neighbouring digits until two digits remain — the same shape as the LOVE game with a different word.",
          ],
        },
        {
          q: "How do you read the result?",
          a: [
            "You get a percentage from 0 to 99. Identical inputs always return the identical percentage, so two people entering the same spellings twice get the same number both times.",
          ],
        },
        {
          q: "What are the limits?",
          a: [
            "The percentage counts letters, not the friendship itself. It changes with spelling and carries no claim about how any real friendship stands.",
          ],
        },
      ],
    },
    hi: {
      heading: "इस कैलकुलेटर के बारे में",
      paras: [
        "यह कैलकुलेटर दो नामों पर FRIEND अक्षर-खेल चलाकर एक प्रतिशत लौटाता है। अपने सगे खेलों की तरह यह निश्चित (deterministic) है, और पेज इसे मनोरंजन हेतु चिह्नित करता है।",
      ],
      qa: [
        {
          q: "यह यंत्र आपसे क्या लेता है?",
          a: ["अंग्रेज़ी अक्षरों में लिखे दो नाम। जन्म-विवरण की भूमिका नहीं।"],
        },
        {
          q: "यह गणना कैसे होती है?",
          a: [
            "यंत्र दोनों नामों में FRIEND शब्द के अक्षरों की गिनती लेकर नौ से बड़ी गिनती घटाता है, फिर बार-बार पड़ोसी अंक जोड़ता है जब तक दो अंक रह जाएँ — LOVE खेल जैसा ही ढाँचा, बस दूसरा शब्द।",
          ],
        },
        {
          q: "परिणाम कैसे समझें?",
          a: [
            "आपको 0 से 99 तक का प्रतिशत मिलता है। वही इनपुट हमेशा वही प्रतिशत देते हैं, इसलिए वही वर्तनियाँ दोबारा दर्ज करने पर दोनों बार वही अंक मिलता है।",
          ],
        },
        {
          q: "सीमाएँ क्या हैं?",
          a: [
            "प्रतिशत अक्षर गिनता है, दोस्ती को नहीं। वर्तनी के साथ यह बदलता है, और यह किसी वास्तविक दोस्ती के हाल पर कोई दावा नहीं करता।",
          ],
        },
      ],
    },
  },

  flames: {
    en: {
      heading: "About this calculator",
      paras: [
        "This calculator runs the classic FLAMES word game on two names and returns one of its six labels. The page marks it for fun — it is a deterministic elimination game, not an assessment.",
      ],
      qa: [
        {
          q: "What does this calculator need?",
          a: ["Two names spelled in English letters. No birth details are involved."],
        },
        {
          q: "How is this calculated?",
          a: [
            "Matching letters of the two names are cancelled one pair at a time. The count of remaining letters is then cycled through the six FLAMES labels, removing one label per round, until a single label survives.",
          ],
        },
        {
          q: "How do you read the result?",
          a: [
            "You get one label from the FLAMES set. If the names share all their letters, nothing remains and the zero-remaining rule returns Friends — identical names always end up there.",
          ],
        },
        {
          q: "What are the limits?",
          a: [
            "FLAMES is a schoolyard word game: the same spellings always give the same label, and the label says nothing about any real relationship. The for-fun flag on the page says the same.",
          ],
        },
      ],
    },
    hi: {
      heading: "इस कैलकुलेटर के बारे में",
      paras: [
        "यह कैलकुलेटर दो नामों पर प्रसिद्ध FLAMES शब्द-खेल चलाकर उसके छह नामों में से एक लौटाता है। पेज इसे मनोरंजन हेतु चिह्नित करता है — यह एक निश्चित निकाल-खेल है, आकलन नहीं।",
      ],
      qa: [
        {
          q: "यह यंत्र आपसे क्या लेता है?",
          a: ["अंग्रेज़ी अक्षरों में लिखे दो नाम। जन्म-विवरण की भूमिका नहीं।"],
        },
        {
          q: "यह गणना कैसे होती है?",
          a: [
            "दोनों नामों के मिलते अक्षर एक-एक जोड़ी करके काटे जाते हैं। बचे अक्षरों की गिनती को छह FLAMES नामों पर घुमाया जाता है — हर चक्कर में एक नाम हटता है — जब तक एक ही नाम बचे।",
          ],
        },
        {
          q: "परिणाम कैसे समझें?",
          a: [
            "आपको FLAMES सेट का एक नाम मिलता है। यदि दोनों नामों के सारे अक्षर मिल जाते हैं तो कुछ नहीं बचता और शून्य-शेष नियम से नाम Friends गिरता है — एक जैसे नाम हमेशा वहीं पहुँचते हैं।",
          ],
        },
        {
          q: "सीमाएँ क्या हैं?",
          a: [
            "FLAMES स्कूली शब्द-खेल है: वही वर्तनियाँ हमेशा वही नाम देती हैं, और वह नाम किसी वास्तविक रिश्ते के बारे में कुछ नहीं कहता। पेज का मनोरंजन-ध्वज वही कहता है।",
          ],
        },
      ],
    },
  },
};
