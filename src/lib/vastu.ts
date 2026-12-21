import { API_BASE } from "./content";
import type { Lang } from "./i18n";

export const VASTU_ENABLED = import.meta.env?.PUBLIC_VASTU_ENABLED === "true";
export const VASTU_PATHS = [
  "residential",
  "industrial",
  "office",
  "tools",
  "tools/direction",
  "tools/checklist",
  "learn",
  "learn-brihat-samhita",
  "learn-manasara",
  "learn-agni-purana",
  "room-guide",
  "consultation",
] as const;
export type VastuPath = "home" | (typeof VASTU_PATHS)[number];

export type Section = {
  title: string;
  text: string;
  href?: string;
  items?: string[];
  links?: { label: string; href: string }[];
  faq?: { question: string; answer: string }[];
  recommendation?: {
    zones: string[];
    alternatives?: string[];
    avoid_directions?: string[];
    remedy: string;
  };
  property_type?: string;
  space_type?: string;
  detail?: {
    reason: string;
    observation: string;
    mistake: string;
    faq_question: string;
    faq_answer: string;
  };
  remedy?: string;
  diagram?: string;
  diagram_alt?: string;
};
export type VastuPage = {
  slug: string;
  lang: Lang;
  title: string;
  description: string;
  sections: Section[];
};
type Choice = {
  slug: string;
  label_en: string;
  label_hi: string;
  safety_sensitive?: boolean;
  subtypes?: { slug: string; en: string; hi: string; scopes: string[] }[];
};
export type VastuCatalog = {
  property_types: Choice[];
  space_types: Choice[];
  areas: {
    property_type: string;
    space_type: string;
    label_en: string;
    label_hi: string;
    scopes: string[];
  }[];
};

async function read<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${API_BASE}/api/v1/vastu/${path}`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as { data?: T };
    return payload.data ?? null;
  } catch {
    return null;
  }
}
export const fetchVastuPage = (slug: string, lang: Lang) =>
  read<VastuPage>(`pages/${slug}?lang=${lang}`);
export const fetchVastuCatalog = () => read<VastuCatalog>("catalog");
export const fetchVastuRelease = () => read<{ version: string }>("release");

export const VASTU_SEO: Record<VastuPath, Record<Lang, { title: string; description: string }>> = {
  home: {
    en: {
      title: "Vastu for Homes, Industry and Offices | Vyotish",
      description:
        "Explore classical Vastu concepts, home and workplace orientation, free direction tools and consultation options for your property.",
    },
    hi: {
      title: "घर, उद्योग और कार्यालय के लिए वास्तु | व्योतिष",
      description:
        "घर, कार्यालय और औद्योगिक संपत्ति में दिशा और विन्यास की पारंपरिक अवधारणाओं को समझें। निःशुल्क दिशा उपकरण देखें और परामर्श की तैयारी करें।",
    },
  },
  residential: {
    en: {
      title: "Residential Vastu for Homes and Flats | Vyotish",
      description:
        "Understand the orientation of houses and flats, review the location of rooms and prepare questions about traditional Vastu preferences.",
    },
    hi: {
      title: "घर और फ्लैट के लिए आवासीय वास्तु मार्गदर्शन | व्योतिष",
      description:
        "घर या फ्लैट की दिशा और विन्यास को समझें। कक्षों की स्थिति का अवलोकन करें और पारंपरिक वास्तु प्राथमिकताओं पर परामर्श के लिए प्रश्न तैयार करें।",
    },
  },
  industrial: {
    en: {
      title: "Industrial Vastu for Factories and Warehouses | Vyotish",
      description:
        "Explore practical Vastu layout guidance for a factory, warehouse or workshop, including property orientation, entrances and work zones.",
    },
    hi: {
      title: "कारखाने और गोदाम के लिए औद्योगिक वास्तु | व्योतिष",
      description:
        "कारखाने, गोदाम और कार्यशाला की संपत्ति की दिशा, प्रवेश मार्ग, कार्य क्षेत्र और भंडारण के उपयोगी वास्तु नियोजन बिंदु जानें।",
    },
  },
  office: {
    en: {
      title: "Office and Shop Vastu Planning | Vyotish",
      description:
        "Prepare a Vastu enquiry about an office, shop, showroom or shared workspace, including its orientation and practical workplace requirements.",
    },
    hi: {
      title: "कार्यालय, दुकान और शोरूम के लिए वास्तु | व्योतिष",
      description:
        "कार्यालय, दुकान, शोरूम और साझा कार्यस्थल की दिशा, विन्यास और व्यावहारिक आवश्यकताओं के आधार पर वास्तु परामर्श के लिए जानकारी तैयार करें।",
    },
  },
  tools: {
    en: {
      title: "Free Vastu Tools and Direction Checks | Vyotish",
      description:
        "Explore free Vastu tools for recording property directions and reviewing eligible room observations, with clear guidance on measuring directions.",
    },
    hi: {
      title: "निःशुल्क वास्तु उपकरण और दिशा की जानकारी | व्योतिष",
      description:
        "संपत्ति की दिशा दर्ज करने और उपयुक्त कक्षों का अवलोकन करने के लिए वास्तु उपकरण देखें। दिशा के मापन और उसकी अनिश्चितता को समझें।",
    },
  },
  "tools/direction": {
    en: {
      title: "Vastu Direction and Bearing Finder | Vyotish",
      description:
        "Enter a measured bearing, choose true or magnetic north and record uncertainty to identify the possible direction sectors of your property.",
    },
    hi: {
      title: "वास्तु दिशा और कोण ज्ञात करने का उपकरण | व्योतिष",
      description:
        "मापा हुआ कोण दर्ज करें, वास्तविक या चुंबकीय उत्तर का संदर्भ चुनें और अनिश्चितता बताएं। अपनी संपत्ति की संभावित दिशाओं का अनुमान समझें।",
    },
  },
  "tools/checklist": {
    en: {
      title: "Vastu Space and Floor Plan Checklist | Vyotish",
      description:
        "Review recommended directions and remedies for homes, offices and industry with a free visual Vastu floor plan, comparison chart and room report.",
    },
    hi: {
      title: "घर और कार्यस्थल की वास्तु जाँच सूची | व्योतिष",
      description:
        "घर, कार्यालय, दुकान और औद्योगिक संपत्ति के कक्षों की अनुशंसित दिशा, उपाय, दिशात्मक तल योजना और तुलना चार्ट निःशुल्क वास्तु जाँच सूची में देखें।",
    },
  },
  learn: {
    en: {
      title: "Learn Traditional Vastu Concepts | Vyotish",
      description:
        "Explore the historical planning vocabulary of Vastu, directions, grids and spatial concepts, with clear examples and original diagrams.",
    },
    hi: {
      title: "वास्तु की पारंपरिक अवधारणाएं और शब्दावली | व्योतिष",
      description:
        "वास्तु की ऐतिहासिक नियोजन शब्दावली, दिशा, मंडल और स्थान की अवधारणाओं को समझें। उदाहरण और आरेखों से इन्हें समझें।",
    },
  },
  "learn-brihat-samhita": {
    en: {
      title: "Brihat Samhita Vastu History and Layout | Vyotish",
      description:
        "Learn how Varahamihira discusses building plans, directions, the central grid and historical cooking and worship space arrangements.",
    },
    hi: {
      title: "बृहत्संहिता में वास्तु और भवन विन्यास | व्योतिष",
      description:
        "वराहमिहिर के ग्रंथ में भवन के मंडल, दिशाओं, मध्य भाग और रसोई तथा पूजा स्थान के पारंपरिक विन्यास को समझें।",
    },
  },
  "learn-manasara": {
    en: {
      title: "Manasara Vastu Grid and Ground Plans | Vyotish",
      description:
        "Explore the traditional Manasara ground plans, including sixty-four and eighty-one square grids and how to read their central allocation.",
    },
    hi: {
      title: "मानसार के वास्तु मंडल और भूमि विन्यास | व्योतिष",
      description:
        "मानसार में वर्णित पारंपरिक भूमि विन्यास, चौसठ और इक्यासी खंड वाले मंडल तथा उनके मध्य भाग ब्रह्मस्थान की अवधारणा और तल योजना का अर्थ जानें।",
    },
  },
  "learn-agni-purana": {
    en: {
      title: "Agni Purana Vastu and Historical Plans | Vyotish",
      description:
        "Learn about the traditional town and building arrangements described in the Agni Purana, including room directions.",
    },
    hi: {
      title: "अग्निपुराण में वास्तु और नगर विन्यास | व्योतिष",
      description:
        "अग्निपुराण में वर्णित नगर, भवन और कक्षों के ऐतिहासिक दिशा विन्यास का परिचय तथा रसोई और पूजा स्थान के पारंपरिक संदर्भ जानें।",
    },
  },
  "room-guide": {
    en: {
      title: "Vastu Room by Room Planning Guide | Vyotish",
      description:
        "Explore area-specific guidance, practical observations and layout options for 46 areas across homes, workplaces and industrial properties.",
    },
    hi: {
      title: "हर कक्ष के लिए वास्तु नियोजन मार्गदर्शिका | व्योतिष",
      description:
        "घर, कार्यालय, दुकान और औद्योगिक परिसर के 46 क्षेत्रों के लिए व्यावहारिक अवलोकन, सामान्य भूलें, विन्यास के विकल्प और अक्सर पूछे जाने वाले प्रश्न जानें।",
    },
  },
  consultation: {
    en: {
      title: "Request a Vastu Property Consultation | Vyotish",
      description:
        "Send a Vastu enquiry for a home, industrial property or workplace using your preferred language, property category and city to begin the review.",
    },
    hi: {
      title: "अपनी संपत्ति के लिए वास्तु परामर्श का अनुरोध | व्योतिष",
      description:
        "घर, औद्योगिक संपत्ति या कार्यस्थल के लिए वास्तु परामर्श का अनुरोध भेजें। अपनी पसंदीदा भाषा, संपत्ति की श्रेणी और शहर की जानकारी देकर चर्चा शुरू करें।",
    },
  },
};
