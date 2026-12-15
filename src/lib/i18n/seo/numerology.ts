/**
 * S40 — "About this calculator" copy for the six numerology tools.
 * Method statements and their engine sources:
 * - Mulank from day, Bhagyank from all date digits, master 11/22/33 flag:
 *   backend/src/engine/calculators.ts (destinyNumber)
 * - Lo Shu fixed 4-9-2 / 3-5-7 / 8-1-6 layout, zeros dropped, eight lines:
 *   backend/src/engine/tools.ts
 * - Vehicle plate: school A registration digits vs school B all digits +
 *   Chaldean letters, verdict vs owner Mulank and Bhagyank:
 *   backend/src/engine/tools.ts
 * - Chaldean / Pythagorean letter tables, master numbers kept:
 *   backend/src/engine/tools.ts
 * - Mobile number: country rules, calling code stripped, digit-sum root:
 *   backend/src/engine/tools.ts
 */
import type { Lang } from "../../i18n";
import type { SeoBlock } from "./types";

export const NUMEROLOGY_SEO: Record<string, Record<Lang, SeoBlock>> = {
  numerology: {
    en: {
      heading: "About this calculator",
      paras: [
        "This calculator gives the three standard birth numbers together: Mulank from the birth day, Bhagyank from the full birth date, and Namank from the letters of your name. Each total is reduced to a single digit and shown with its planetary lord.",
      ],
      qa: [
        {
          q: "What does this calculator need?",
          a: [
            "Your birth date, plus your full name if you want the Namank. The name is read as you spell it in English letters; the Chaldean table assigns each letter a number.",
          ],
        },
        {
          q: "How is this calculated?",
          a: [
            "The Mulank is the birth-day number reduced to one digit. The Bhagyank adds every digit of the full date before reducing. The Namank sums the Chaldean values of the name's letters and reduces the same way.",
          ],
        },
        {
          q: "How do you read the result?",
          a: [
            "You get three numbers with their lords. Traditional readings attach qualities to each; treat them as one numerology convention among several rather than as statements of fact.",
          ],
        },
        {
          q: "What are the limits?",
          a: [
            "Number readings are interpretations, not measurements. Spelling the name differently changes the Namank, and the calculator cannot judge which spelling is the right one for you.",
          ],
        },
      ],
    },
    hi: {
      heading: "इस कैलकुलेटर के बारे में",
      paras: [
        "यह कैलकुलेटर तीनों मानक जन्म-अंक साथ देता है: जन्म दिन से मूलांक, पूरी जन्म तिथि से भाग्यांक, और नाम के अक्षरों से नामांक। हर योग एक अंक तक घटाकर उसका ग्रह-स्वामी दिखाया जाता है।",
      ],
      qa: [
        {
          q: "यह यंत्र आपसे क्या लेता है?",
          a: [
            "आपकी जन्म तिथि, और नामांक चाहिए तो पूरा नाम। नाम अंग्रेज़ी अक्षरों की आपकी वर्तनी से पढ़ा जाता है; कैल्डियन तालिका हर अक्षर को एक अंक देती है।",
          ],
        },
        {
          q: "यह गणना कैसे होती है?",
          a: [
            "मूलांक जन्म दिन का अंक एक अंक तक घटाकर बनता है। भाग्यांक पूरी तिथि के हर अंक का योग लेकर घटता है। नामांक नाम के अक्षरों के कैल्डियन मान जोड़कर उसी तरह घटता है।",
          ],
        },
        {
          q: "परिणाम कैसे समझें?",
          a: [
            "आपको अपने-अपने स्वामी सहित तीन अंक मिलते हैं। परंपरागत वाचन हर अंक से गुण जोड़ते हैं; उन्हें कई परंपराओं में से एक अंक-ज्योतिष परंपरा मानें, तथ्य कथन नहीं।",
          ],
        },
        {
          q: "सीमाएँ क्या हैं?",
          a: [
            "अंक-वाचन व्याख्या हैं, माप नहीं। नाम की वर्तनी बदलने पर नामांक बदलता है, और कैलकुलेटर नहीं ठहरा सकता कि आपके लिए कौन-सी वर्तनी सही है।",
          ],
        },
      ],
    },
  },

  "destiny-number": {
    en: {
      heading: "About this calculator",
      paras: [
        "This calculator computes the Bhagyank (destiny number) from your complete date of birth, together with the Mulank (psychic number) from the birth day, and shows the planetary lord of each.",
      ],
      qa: [
        {
          q: "What does this calculator need?",
          a: ["Only your birth date — no time, place or name is needed."],
        },
        {
          q: "How is this calculated?",
          a: [
            "All digits of the date are added and the total is reduced to one digit for the Bhagyank; the day alone gives the Mulank. If an initial total is 11, 22 or 33, the tool flags that master number beside the reduced root instead of hiding it.",
          ],
        },
        {
          q: "How do you read the result?",
          a: [
            "Read the Bhagyank as the date-based number and the Mulank as the day-based one, each with its lord. The two need not agree, and the tool shows both without ranking them.",
          ],
        },
        {
          q: "What are the limits?",
          a: [
            "Like every number reading this is a numerology convention, not a measurement. It states nothing about events, and none of the numbers shown is a prediction.",
          ],
        },
      ],
    },
    hi: {
      heading: "इस कैलकुलेटर के बारे में",
      paras: [
        "यह कैलकुलेटर आपकी पूरी जन्म तिथि से भाग्यांक और जन्म दिन से मूलांक निकालकर दोनों के ग्रह-स्वामी दिखाता है।",
      ],
      qa: [
        {
          q: "यह यंत्र आपसे क्या लेता है?",
          a: ["केवल जन्म तिथि — समय, स्थान या नाम की ज़रूरत नहीं।"],
        },
        {
          q: "यह गणना कैसे होती है?",
          a: [
            "तिथि के सभी अंक जोड़कर योग एक अंक तक घटाने से भाग्यांक बनता है; केवल दिन से मूलांक। आरंभिक योग 11, 22 या 33 हो तो यंत्र घटे हुए मूल के साथ वह मास्टर अंक छिपाए बिना दिखाता है।",
          ],
        },
        {
          q: "परिणाम कैसे समझें?",
          a: [
            "भाग्यांक को तिथि-आधारित अंक और मूलांक को दिन-आधारित अंक पढ़ें, दोनों अपने स्वामी सहित। दोनों का मेल होना ज़रूरी नहीं, और यंत्र दोनों बिना श्रेष्ठता दिखाता है।",
          ],
        },
        {
          q: "सीमाएँ क्या हैं?",
          a: [
            "हर अंक-वाचन की तरह यह अंक-ज्योतिष की परंपरा है, माप नहीं। यह घटनाओं के बारे में कुछ नहीं कहता, और दिखाया गया कोई अंक भविष्यवाणी नहीं है।",
          ],
        },
      ],
    },
  },

  "lo-shu": {
    en: {
      heading: "About this calculator",
      paras: [
        "This calculator places the digits of your birth date on the classical 3×3 Lo Shu grid, showing which numbers repeat, which are missing, and which lines of the grid are complete.",
      ],
      qa: [
        {
          q: "What does this calculator need?",
          a: ["Only your birth date. No name, time or place is involved."],
        },
        {
          q: "How is this calculated?",
          a: [
            "Each non-zero digit of the date is counted into its fixed cell — the grid runs 4-9-2 across the top, 3-5-7 in the middle and 8-1-6 at the bottom. Zeros are dropped, repeats stack in the same cell, and the tool checks the eight full lines: three rows, three columns and two diagonals.",
          ],
        },
        {
          q: "How do you read the result?",
          a: [
            "An empty cell marks a missing number and a stacked cell a repeat. Completed lines are highlighted, and the missing numbers are listed so you can check the grid at a glance.",
          ],
        },
        {
          q: "What are the limits?",
          a: [
            "The Lo Shu reading is a numerology convention. Missing and repeated digits are facts about the date; the personality meanings attached to them vary from school to school.",
          ],
        },
      ],
    },
    hi: {
      heading: "इस कैलकुलेटर के बारे में",
      paras: [
        "यह कैलकुलेटर आपकी जन्म तिथि के अंकों को शास्त्रीय 3×3 लो शु ग्रिड पर बिठाता है — कौन-से अंक दोहराए गए, कौन अनुपस्थित और ग्रिड की कौन-सी रेखाएँ पूरी हुईं, सब दिखाता है।",
      ],
      qa: [
        {
          q: "यह यंत्र आपसे क्या लेता है?",
          a: ["केवल जन्म तिथि। नाम, समय या स्थान की भूमिका नहीं।"],
        },
        {
          q: "यह गणना कैसे होती है?",
          a: [
            "तिथि का हर अंक उसके निश्चित खाने में गिना जाता है — ग्रिड ऊपर से 4-9-2, बीच में 3-5-7 और नीचे 8-1-6। शून्य हटा दिए जाते हैं, दोहराए अंक उसी खाने में ढेर होते हैं, और यंत्र आठ पूरी रेखाएँ जाँचता है: तीन पंक्तियाँ, तीन स्तंभ और दो विकर्ण।",
          ],
        },
        {
          q: "परिणाम कैसे समझें?",
          a: [
            "खाली खाना अनुपस्थित अंक और ढेर वाला खाना दोहराया अंक दिखाता है। पूरी हुई रेखाएँ उभारी जाती हैं और अनुपस्थित अंकों की सूची से पूरा ग्रिड एक नज़र में जाँच हो जाता है।",
          ],
        },
        {
          q: "सीमाएँ क्या हैं?",
          a: [
            "लो शु वाचन अंक-ज्योतिष की परंपरा है। अंकों का कम या ज़्यादा होना तिथि का तथ्य है; उनसे जोड़े जाने वाले व्यक्तित्व-अर्थ परंपरा-भेद से बदलते हैं।",
          ],
        },
      ],
    },
  },

  "vehicle-number": {
    en: {
      heading: "About this calculator",
      paras: [
        "This calculator reads a registration plate under two numerology schools and compares both readings with your birth numbers, so you get two verdicts and a combined one for the plate you enter.",
      ],
      qa: [
        {
          q: "What does this calculator need?",
          a: [
            "The owner's birth date and an Indian registration plate — a state series such as DL 8C AF 1234 or a Bharat series such as 24 BH 0045 A. Spaces and hyphens in the plate are fine.",
          ],
        },
        {
          q: "How is this calculated?",
          a: [
            "One school reads only the digits of the registration portion; the other adds every digit plus the Chaldean value of each letter, including the BH letters and year digits of a Bharat series. Each reading is reduced to a root and checked against your Mulank and Bhagyank.",
          ],
        },
        {
          q: "How do you read the result?",
          a: [
            "You see the root each school derived, its verdict against your numbers, and the combined verdict. When the schools disagree, the result says so instead of averaging them.",
          ],
        },
        {
          q: "What are the limits?",
          a: [
            "A plate reading is numerology, not an assessment of the vehicle, its condition or its safety. The two schools are independent conventions; neither is presented as the more correct one.",
          ],
        },
      ],
    },
    hi: {
      heading: "इस कैलकुलेटर के बारे में",
      paras: [
        "यह कैलकुलेटर किसी रजिस्ट्रेशन प्लेट को दो अंक-ज्योतिष परंपराओं से पढ़कर दोनों वाचन आपके जन्म-अंकों से मिलाता है — दर्ज की गई प्लेट के लिए दो निर्णय और एक संयुक्त निर्णय मिलते हैं।",
      ],
      qa: [
        {
          q: "यह यंत्र आपसे क्या लेता है?",
          a: [
            "मालिक की जन्म तिथि और कोई भारतीय रजिस्ट्रेशन प्लेट — राज्य सीरीज़ जैसे DL 8C AF 1234 या भारत सीरीज़ जैसे 24 BH 0045 A। प्लेट में स्पेस और हाइफ़न चलते हैं।",
          ],
        },
        {
          q: "यह गणना कैसे होती है?",
          a: [
            "एक परंपरा केवल पंजीकरण भाग के अंक पढ़ती है; दूसरी हर अंक के साथ हर अक्षर का कैल्डियन मान जोड़ती है — भारत सीरीज़ के BH अक्षर और वर्ष के अंक सहित। दोनों वाचन मूल अंक तक घटाकर आपके मूलांक और भाग्यांक से जाँचे जाते हैं।",
          ],
        },
        {
          q: "परिणाम कैसे समझें?",
          a: [
            "आपको हर परंपरा का निकाला मूल अंक, आपके अंकों के सापेक्ष उसका निर्णय, और संयुक्त निर्णय दिखता है। परंपराएँ भिन्न हों तो परिणाम उन्हें मिलाए बिना यही कहता है।",
          ],
        },
        {
          q: "सीमाएँ क्या हैं?",
          a: [
            "प्लेट का वाचन अंक-ज्योतिष है, वाहन, उसकी हालत या सुरक्षा का आकलन नहीं। दोनों परंपराएँ स्वतंत्र परंपराएँ हैं; किसी एक को अधिक सही नहीं दिखाया जाता।",
          ],
        },
      ],
    },
  },

  "name-numerology": {
    en: {
      heading: "About this calculator",
      paras: [
        "This calculator computes your name number for the exact spelling you enter, under the Chaldean system by default or the Pythagorean system on request, with an optional comparison against your birth numbers.",
      ],
      qa: [
        {
          q: "What does this calculator need?",
          a: [
            "Your full name as spelled in English letters, the numerology system (Chaldean or Pythagorean), and an optional birth date if you want the comparison with Mulank and Bhagyank.",
          ],
        },
        {
          q: "How is this calculated?",
          a: [
            "Chaldean assigns fixed letter values from 1 to 8 and shows both the compound total and its single-digit root. Pythagorean cycles the values 1 to 9 across the alphabet and preserves 11, 22 and 33 as master numbers at each reduction step.",
          ],
        },
        {
          q: "How do you read the result?",
          a: [
            "You get the compound number and the root for your spelling, plus the birth-number comparison when a date is given. Different spellings give different numbers — the result belongs to that spelling, not to the person in general.",
          ],
        },
        {
          q: "What are the limits?",
          a: [
            "Both systems are conventions with different letter tables, so the same name legitimately scores differently under each. The reading is traditional interpretation; nothing here claims that changing a spelling changes an outcome.",
          ],
        },
      ],
    },
    hi: {
      heading: "इस कैलकुलेटर के बारे में",
      paras: [
        "यह कैलकुलेटर आपकी दर्ज वर्तनी के लिए नामांक निकालता है — डिफ़ॉल्ट रूप से कैल्डियन पद्धति में, कहने पर पाइथागोरस में — और चाहें तो जन्म-अंकों से तुलना भी देता है।",
      ],
      qa: [
        {
          q: "यह यंत्र आपसे क्या लेता है?",
          a: [
            "अंग्रेज़ी अक्षरों में लिखा पूरा नाम, अंक ज्योतिष पद्धति (कैल्डियन या पाइथागोरस), और मूलांक–भाग्यांक से तुलना चाहें तो वैकल्पिक जन्म तिथि।",
          ],
        },
        {
          q: "यह गणना कैसे होती है?",
          a: [
            "कैल्डियन अक्षरों को 1 से 8 तक निश्चित मान देता है और कुल योग (compound) व उसका एक-अंकीय मूल दोनों दिखाता है। पाइथागोरस वर्णमाला पर 1 से 9 के मान घुमाता है और हर घटाव पर 11, 22 और 33 को मास्टर अंक बनाए रखता है।",
          ],
        },
        {
          q: "परिणाम कैसे समझें?",
          a: [
            "आपको वर्तनी का कुल योग और मूल मिलता है, तिथि दी हो तो जन्म-अंकों की तुलना भी। वर्तनी बदलने पर अंक बदलते हैं — परिणाम उस वर्तनी का है, व्यक्ति का सामान्य रूप से नहीं।",
          ],
        },
        {
          q: "सीमाएँ क्या हैं?",
          a: [
            "दोनों पद्धतियों की अक्षर-तालिकाएँ अलग हैं, इसलिए एक ही नाम के अंक दोनों में भिन्न होना स्वाभाविक है। वाचन परंपरागत व्याख्या है; यहाँ यह दावा नहीं कि वर्तनी बदलने से परिणाम बदलेंगे।",
          ],
        },
      ],
    },
  },

  "mobile-numerology": {
    en: {
      heading: "About this calculator",
      paras: [
        "This calculator reduces your mobile number to a single-digit root and shows the traditional reading attached to it. The page marks it for fun, and the reading is a number game, not a verdict.",
      ],
      qa: [
        {
          q: "What does this calculator need?",
          a: [
            "Your mobile number with its country, so the number can be validated against that country's phone rules. No birth details are involved.",
          ],
        },
        {
          q: "How is this calculated?",
          a: [
            "The tool strips the international calling code, adds up the digits of the national number and reduces the sum to one digit.",
          ],
        },
        {
          q: "How do you read the result?",
          a: [
            "You get the root digit and a short conventional reading. The same digits always produce the same root — the mapping is fixed arithmetic.",
          ],
        },
        {
          q: "What are the limits?",
          a: [
            "This is an entertainment reading. Nothing on this page claims that a phone number influences events, and the for-fun flag on the page says the same.",
          ],
        },
      ],
    },
    hi: {
      heading: "इस कैलकुलेटर के बारे में",
      paras: [
        "यह कैलकुलेटर आपके मोबाइल नंबर को एक-अंकीय मूल तक घटाकर उससे जुड़ा परंपरागत वाचन दिखाता है। पेज इसे मनोरंजन हेतु चिह्नित करता है, और वाचन अंक-खेल है, निर्णय नहीं।",
      ],
      qa: [
        {
          q: "यह यंत्र आपसे क्या लेता है?",
          a: [
            "देश सहित मोबाइल नंबर, ताकि नंबर उस देश के फ़ोन नियमों से जाँचा जा सके। जन्म-विवरण की भूमिका नहीं।",
          ],
        },
        {
          q: "यह गणना कैसे होती है?",
          a: [
            "यंत्र अंतरराष्ट्रीय कॉलिंग कोड हटाता है, राष्ट्रीय नंबर के अंक जोड़ता है और योग एक अंक तक घटाता है।",
          ],
        },
        {
          q: "परिणाम कैसे समझें?",
          a: [
            "आपको मूल अंक और एक छोटा परंपरागत वाचन मिलता है। वही अंक हमेशा वही मूल देते हैं — यह स्थिर अंकगणित है।",
          ],
        },
        {
          q: "सीमाएँ क्या हैं?",
          a: [
            "यह मनोरंजन के लिए वाचन है। इस पेज पर कहीं यह दावा नहीं कि फ़ोन नंबर घटनाओं पर असर डालता है — पेज का मनोरंजन-ध्वज वही कहता है।",
          ],
        },
      ],
    },
  },
};
