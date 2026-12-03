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
    yes: string;
    no: string;
    cancelPre: string;
    rowBoyManglik: string;
    rowGirlManglik: string;
    rowReading: string;
    rowBoyProfile: string;
    rowGirlProfile: string;
    moonLbl: string;
    padaLbl: string;
    flagline: string;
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
    hint: "The Ashtakoota table and Manglik verdicts appear here.",
    fine: "This score describes a traditional astrological method. Scoring rules vary across schools and these results do not predict relationship outcomes.",
    errFields: "Please pick both birth dates and select each birth place from the suggestions.",
    matching: "Matching 36 gunas across 8 kootas…",
    fail: "Match computation failed.",
    thKoota: "Koota",
    thPoints: "Points",
    thDetail: "Detail",
    manglikH3: "Manglik dosha",
    yes: "Yes",
    no: "No",
    cancelPre: " (cancelled: ",
    rowBoyManglik: "Boy Manglik",
    rowGirlManglik: "Girl Manglik",
    rowReading: "Reading",
    rowBoyProfile: "Boy profile",
    rowGirlProfile: "Girl profile",
    moonLbl: "Moon ",
    padaLbl: " pada ",
    flagline: "Koota tables follow widely published variants — treat results as indicative.",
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
    hint: "अष्टकूट तालिका और मांगलिक निष्कर्ष यहाँ दिखाई देंगे।",
    fine: "ये अंक एक पारंपरिक ज्योतिष पद्धति पर आधारित हैं। अलग-अलग परंपराओं में नियम बदल सकते हैं। ये परिणाम संबंध के भविष्य का अनुमान नहीं लगाते।",
    errFields: "कृपया दोनों जन्म-तिथियाँ चुनें और प्रत्येक जन्म स्थान सुझावों में से चुनें।",
    matching: "8 कूटों में 36 गुण मिलाए जा रहे हैं…",
    fail: "मिलान गणना असफल रही।",
    thKoota: "कूट",
    thPoints: "अंक",
    thDetail: "विवरण",
    manglikH3: "मांगलिक दोष",
    yes: "हाँ",
    no: "नहीं",
    cancelPre: " (निरस्त: ",
    rowBoyManglik: "वर मांगलिक",
    rowGirlManglik: "वधू मांगलिक",
    rowReading: "वाचन",
    rowBoyProfile: "वर की कुंडली",
    rowGirlProfile: "वधू की कुंडली",
    moonLbl: "चंद्र ",
    padaLbl: " पद ",
    flagline: "कूट तालिकाएँ व्यापक रूप से प्रकाशित रूपों के अनुसार हैं — परिणामों को संकेतात्मक ही मानें।",
    errBackend: "बैकएंड तक पहुँच नहीं बन पाई — कृपया रीफ़्रेश करके दोबारा कोशिश करें।",
  },
};
