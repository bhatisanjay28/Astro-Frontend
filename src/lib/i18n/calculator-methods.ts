// Method copy keyed by the canonical calculator slug.
export const CALCULATOR_METHODS: Record<string, readonly [string, string]> = {
  rashi: [
    "We convert your birth date and local time using the selected place’s historical time zone. The Moon’s geocentric longitude from Astronomy Engine, corrected by Lahiri ayanamsa, gives the 30° sign, nakshatra and pada. A time near a boundary can change the result.",
    "चुने गए स्थान के ऐतिहासिक समय क्षेत्र से जन्म क्षण निकालते हैं। Astronomy Engine से चंद्रमा के भूकेन्द्रीय देशांतर पर लाहिड़ी अयनांश लगाकर 30° की राशि, नक्षत्र और पद निकालते हैं। सीमा के पास समय बदलने से परिणाम बदल सकता है।",
  ],
  nakshatra: [
    "Historical time-zone rules convert the local birth time to an instant. We divide the Lahiri sidereal Moon’s longitude into 27 equal nakshatras of 13°20′ and four padas per nakshatra. The segment’s position also determines the remaining first Vimshottari period.",
    "जन्म समय को स्थान के ऐतिहासिक समय क्षेत्र से बदलते हैं। लाहिड़ी निरयन चंद्र देशांतर को 13°20′ के 27 नक्षत्रों और हर नक्षत्र को चार पदों में बाँटते हैं। नक्षत्र में चंद्रमा की स्थिति से पहली विंशोत्तरी दशा का शेष मिलता है।",
  ],
  lagna: [
    "Birth date, time, coordinates and historical time zone locate the eastern horizon at birth. Its intersection with the ecliptic gives the ascendant in the Lahiri sidereal zodiac. Near a sign boundary, a small change in birth time can change the result.",
    "जन्म की तिथि, समय, निर्देशांक और ऐतिहासिक समय क्षेत्र से पूर्वी क्षितिज निकालते हैं। क्रांतिवृत्त से उसका प्रतिच्छेद लाहिड़ी निरयन लग्न देता है। राशि की सीमा के पास थोड़ा समय बदलने पर परिणाम बदल सकता है।",
  ],
  "vimshottari-dasha": [
    "The Lahiri sidereal Moon’s birth nakshatra sets the first lord. The remaining fraction of that nakshatra sets the first period balance. We use the nine-lord sequence, a 365.25-day year, and proportional subperiods. The active period uses the calculation instant. The periods are traditional interpretations.",
    "जन्म के लाहिड़ी निरयन चंद्र नक्षत्र से प्रथम स्वामी और उसके शेष अंश से पहली दशा का शेष मिलता है। नौ स्वामियों का क्रम, 365.25 दिन का वर्ष और आनुपातिक अंतर्दशाएँ इस्तेमाल होती हैं। वर्तमान दशा गणना के क्षण पर आधारित है।",
  ],
  "sade-sati": [
    "We compare Lahiri sidereal Saturn with the natal Moon sign. Sade Sati covers the 12th, 1st and 2nd signs from the Moon. A temporary exit followed by a return within 200 days appears as a pause inside the same window. An entered date uses noon UTC. A blank date uses the current instant.",
    "लाहिड़ी निरयन शनि की तुलना जन्म की चंद्र राशि से करते हैं। साढ़े साती चंद्रमा से 12वीं, पहली और दूसरी राशि में होती है। शनि बाहर जाकर 200 दिनों के भीतर लौटे तो उसे उसी अवधि में विराम दिखाते हैं। चुनी तिथि पर 12:00 UTC, और खाली होने पर वर्तमान क्षण लेते हैं।",
  ],
  "mangal-dosha": [
    "Using Lahiri sidereal placements and whole-sign houses, we check Mars in houses 1, 2, 4, 7, 8 and 12 from the ascendant, Moon and Venus. This calculator applies cancellation if a flagged Mars is in Aries, Scorpio or Capricorn. Gun Milan also applies house-and-sign exceptions. Gender is optional context.",
    "लाहिड़ी निरयन राशियों और पूर्ण-राशि भावों से लग्न, चंद्रमा और शुक्र के सापेक्ष मंगल के 1, 2, 4, 7, 8 और 12 भाव जाँचते हैं। दोष वाले भाव में मंगल मेष, वृश्चिक या मकर में हो तो यहाँ निवारण मानते हैं। गुण मिलान भाव और राशि के अतिरिक्त अपवाद भी देखता है। लिंग वैकल्पिक जानकारी है।",
  ],
  "kaal-sarp": [
    "In the Lahiri sidereal chart we check whether all seven classical planets lie on the same half of the mean Rahu–Ketu axis. Rahu’s whole-sign house from the ascendant supplies the type. This is one convention for the yoga.",
    "लाहिड़ी निरयन कुंडली में देखते हैं कि सातों ग्रह माध्य राहु–केतु अक्ष के एक ही आधे हिस्से में हैं या नहीं। लग्न से राहु का पूर्ण-राशि भाव प्रकार तय करता है। यह योग की एक परंपरा है।",
  ],
  karakas: [
    "We rank the Sun through Saturn by their degrees within each Lahiri sidereal sign. The highest is Atmakaraka. The seven-karaka system leaves out Rahu and Ketu. The Navamsha comes from the planet’s ninth division within its sign.",
    "सूर्य से शनि तक सात ग्रहों को उनकी लाहिड़ी निरयन राशि के भीतर के अंशों से क्रम देते हैं। सबसे अधिक अंश वाला आत्मकारक है। सात कारकों में राहु और केतु शामिल नहीं हैं। ग्रह की राशि के नौवें विभाजन से नवांश निकालते हैं।",
  ],
  "ishta-devata": [
    "The seven-karaka method gives the Atmakaraka. In its Navamsha chart we look at the 12th sign from the Atmakaraka’s Navamsha sign, choose the occupant with the highest degree within its natal sign, or use the sign lord if empty. The deity table is tradition-dependent and the result includes disputed variants where applicable.",
    "सात कारकों से आत्मकारक निकालते हैं। आत्मकारक की नवांश राशि से 12वीं राशि में ग्रह देखें तो जन्म राशि में सबसे अधिक अंश वाला लेते हैं, और खाली होने पर राशि स्वामी लेते हैं। देवता तालिका परंपरा पर निर्भर है और विवादित विकल्प परिणाम में दिखते हैं।",
  ],
  transits: [
    "Astronomy Engine supplies current geocentric positions in the Lahiri sidereal zodiac, with mean Rahu and Ketu. The place sets the displayed time zone. The planetary positions are the same at the same instant worldwide.",
    "Astronomy Engine से लाहिड़ी निरयन भूकेन्द्रीय ग्रह स्थितियाँ और माध्य राहु–केतु लेते हैं। स्थान केवल दिखाए गए समय क्षेत्र को तय करता है। एक ही क्षण पर ग्रहों की स्थितियाँ हर जगह समान हैं।",
  ],
  "moon-phase": [
    "The lunar phase label uses eight equal sectors centred on the main phases, based on the tropical Moon–Sun longitude difference. Astronomy Engine provides illumination and the new/full Moon instants. Lunar age is time since the previous new Moon. Input uses UTC with a noon default.",
    "चंद्र और सूर्य के सायन देशांतर के अंतर को मुख्य कलाओं पर केंद्रित आठ बराबर भागों में बाँटते हैं। प्रकाशांश और अमावस्या/पूर्णिमा के क्षण Astronomy Engine से मिलते हैं। चंद्र आयु पिछली अमावस्या से बीता समय है। इनपुट UTC में है और समय न देने पर दोपहर लेते हैं।",
  ],
  "sun-sign": [
    "We calculate the geocentric Sun’s tropical sign and its Lahiri sidereal sign, nakshatra and pada. A date alone uses noon UTC. Enter both local birth time and place to use the historical time zone and resolve births near an ingress.",
    "सूर्य की भूकेन्द्रीय सायन राशि और लाहिड़ी निरयन राशि, नक्षत्र और पद निकालते हैं। केवल तिथि देने पर 12:00 UTC लेते हैं। राशि प्रवेश के पास जन्म के लिए स्थानीय जन्म समय और स्थान दोनों दें।",
  ],
  numerology: [
    "The birth day gives Mulank, the sum of all birth-date digits gives Bhagyank, and the optional A–Z name uses Chaldean values for Namank. Each total is reduced to a single digit. Readings are traditional interpretations.",
    "जन्म दिन से मूलांक, पूरी जन्म तिथि के अंक-योग से भाग्यांक और वैकल्पिक अंग्रेज़ी नाम के कैल्डियन मानों से नामांक मिलता है। हर योग को एक अंक तक घटाते हैं। ये परंपरागत व्याख्याएँ हैं।",
  ],
  "destiny-number": [
    "We add all digits of the birth date for the Bhagyank and reduce the total to one digit. The birth day alone gives Mulank. An initial total of 11, 22 or 33 is flagged beside its reduced root.",
    "पूरी जन्म तिथि के अंक जोड़कर एक अंक तक घटाने से भाग्यांक मिलता है। केवल जन्म दिन से मूलांक मिलता है। आरंभिक योग 11, 22 या 33 हो तो घटे हुए अंक के साथ उसे दिखाते हैं।",
  ],
  "lo-shu": [
    "We count nonzero birth-date digits in the fixed Lo Shu square. The grid shows repeated and missing digits and which rows, columns and diagonals are filled. Interpretations are a numerology convention.",
    "जन्म तिथि के शून्य से अलग अंकों को निश्चित लो शु वर्ग में गिनते हैं। अनुपस्थित और दोहराए अंक तथा पूरी पंक्तियाँ, स्तंभ और विकर्ण दिखाते हैं। व्याख्या अंक-ज्योतिष की एक परंपरा है।",
  ],
  "vehicle-number": [
    "One reading uses the serial number of the state or Bharat-series registration. The other adds every digit and the Chaldean value of each letter, including the year digits and BH letters on a Bharat-series plate. Both roots are compared with the owner’s birth-date roots. The reading cannot assess vehicle safety.",
    "एक पद्धति राज्य या भारत सीरीज़ पंजीकरण की क्रम संख्या लेती है। दूसरी में सभी अंक और कैल्डियन अक्षर मान जुड़ते हैं, जिनमें भारत सीरीज़ के वर्ष के अंक और BH भी शामिल हैं। दोनों मूल अंकों की तुलना मालिक की जन्म तिथि से निकले अंकों से होती है। इससे वाहन की सुरक्षा का आकलन नहीं होता।",
  ],
  "name-numerology": [
    "Chaldean adds the full A–Z spelling and displays the compound and root. Its optional birth date adds a comparison with Mulank and Bhagyank. Pythagorean assigns A–Z repeating values from 1 to 9, reduces each name part and then the combined total, keeping 11, 22 and 33 at each step. Spelling changes the result.",
    "कैल्डियन में पूरे अंग्रेज़ी नाम का योग और उसका मूल दिखता है। वैकल्पिक जन्म तिथि से मूलांक और भाग्यांक की तुलना होती है। पाइथागोरस में अंग्रेज़ी अक्षरों को क्रम से 1–9 देते हैं, हर नाम-भाग और फिर संयुक्त योग घटाते हैं, और 11, 22 व 33 को बनाए रखते हैं। वर्तनी बदलने पर परिणाम बदलता है।",
  ],
  "mobile-numerology": [
    "The selected country’s phone rules validate and identify the national number. We exclude the international calling code, add the national digits and reduce the sum to one digit. This is an entertainment reading.",
    "चुने देश के फ़ोन नियमों से राष्ट्रीय नंबर की जाँच करते हैं। अंतरराष्ट्रीय कोड हटाकर राष्ट्रीय अंकों का योग एक अंक तक घटाते हैं। यह मनोरंजन के लिए है।",
  ],
  age: [
    "We count completed Gregorian years and same-day calendar months, then count remaining days from the corresponding date, using the last day of a shorter month if needed. February 29 anniversaries fall on March 1 in common years. Total hours are calendar days × 24.",
    "पूरे ग्रेगोरियन वर्ष, उसी दिनांक तक पूरे महीने और फिर शेष दिन गिनते हैं। छोटे महीने में आवश्यक हो तो उसका अंतिम दिन लेते हैं। सामान्य वर्षों में 29 फ़रवरी की वर्षगाँठ 1 मार्च को होती है। कुल घंटे कैलेंडर दिनों × 24 हैं।",
  ],
  "name-compatibility": [
    "We convert both A–Z spellings to Chaldean roots. Vyotish’s number relationship table determines the band and the sum gives the combined root. The band cannot assess a real relationship.",
    "दोनों अंग्रेज़ी नामों के कैल्डियन मूल निकालते हैं। व्योतिष की अंक-संबंध तालिका श्रेणी देती है और मूलों के योग से संयुक्त अंक मिलता है। यह वास्तविक संबंध का आकलन नहीं है।",
  ],
  love: [
    "We count the letters in LOVES across both names, reduce counts over nine, and add neighbouring digits until two remain. The usual rounds split two-digit sums. If the rounds exceed the size or length limit, we restart and reduce each sum to a single digit. The score is a game result.",
    "दोनों नामों में LOVES के अक्षर गिनते हैं और नौ से बड़ी गिनती घटाते हैं। पास के अंकों को जोड़ते हैं जब तक दो अंक बचें। सामान्य दौर में दोहरे योग के अंक अलग होते हैं। सीमा पार हो तो फिर से शुरू करके हर योग एक अंक तक घटाते हैं। यह खेल का परिणाम है।",
  ],
  friendship: [
    "We count the letters in FRIEND across both names, reduce counts over nine, and add neighbouring digits until two remain. The usual rounds split two-digit sums. If the rounds exceed the size or length limit, we restart and reduce each sum to a single digit. The score is a game result.",
    "दोनों नामों में FRIEND के अक्षर गिनते हैं और नौ से बड़ी गिनती घटाते हैं। पास के अंकों को जोड़ते हैं जब तक दो अंक बचें। सामान्य दौर में दोहरे योग के अंक अलग होते हैं। सीमा पार हो तो फिर से शुरू करके हर योग एक अंक तक घटाते हैं। यह खेल का परिणाम है।",
  ],
  flames: [
    "We cancel matching A–Z letters one pair at a time. Using the remaining count, we cycle through the six FLAMES labels and remove one each round. If no letters remain, the site returns Friends. This is a word game.",
    "मिलते अंग्रेज़ी अक्षरों के जोड़े एक-एक करके हटाते हैं। बचे अक्षरों की संख्या से छह FLAMES विकल्पों में घूमते हुए हर दौर में एक हटाते हैं। अक्षर न बचें तो परिणाम Friends है। यह शब्द खेल है।",
  ],
};
