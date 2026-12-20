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
  "consultation",
] as const;
export type VastuPath = "home" | (typeof VASTU_PATHS)[number];

type Section = {
  title: string;
  text: string;
  href?: string;
  sources?: { title: string; url: string }[];
};
export type VastuPage = {
  slug: string;
  lang: Lang;
  title: string;
  description: string;
  sections: Section[];
};
type Choice = { slug: string; label_en: string; label_hi: string; safety_sensitive?: boolean };
export type VastuCatalog = { property_types: Choice[]; space_types: Choice[] };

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
      title: "Industrial Vastu Consultation Guide | Vyotish",
      description:
        "Prepare a Vastu enquiry for a factory, warehouse or workshop with information about the property, activities and professional safety requirements.",
    },
    hi: {
      title: "कारखाने और गोदाम के लिए औद्योगिक वास्तु | व्योतिष",
      description:
        "कारखाने, गोदाम और कार्यशाला के लिए संपत्ति की दिशा, गतिविधियों और उपलब्ध जानकारी के आधार पर वास्तु परामर्श के प्रश्न तैयार करें। सुरक्षा निर्णय योग्य विशेषज्ञ से लें।",
    },
  },
  office: {
    en: {
      title: "Office and Shop Vastu Consultation Guide | Vyotish",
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
        "Explore free Vastu tools for recording property directions and reviewing eligible room observations, with uncertainty and classical references.",
    },
    hi: {
      title: "निःशुल्क वास्तु उपकरण और दिशा की जानकारी | व्योतिष",
      description:
        "संपत्ति की दिशा दर्ज करने और उपयुक्त कक्षों का अवलोकन करने के लिए वास्तु उपकरण देखें। दिशा की अनिश्चितता और पारंपरिक स्रोत भी समझें।",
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
      title: "Residential Vastu Room Checklist | Vyotish",
      description:
        "Record room directions for a residential property and review available classical preferences with source citations, uncertainty and report version.",
    },
    hi: {
      title: "आवासीय वास्तु कक्ष और दिशा जाँच सूची | व्योतिष",
      description:
        "आवासीय संपत्ति के कक्षों की दिशा दर्ज करें और उपलब्ध पारंपरिक प्राथमिकताओं का अवलोकन करें। स्रोत, अनिश्चितता और रिपोर्ट संस्करण की जानकारी देखें।",
    },
  },
  learn: {
    en: {
      title: "Learn Traditional Vastu Concepts | Vyotish",
      description:
        "Explore the historical planning vocabulary of Vastu, directions, grids and spatial concepts, with attention to uncertainty and classical sources.",
    },
    hi: {
      title: "वास्तु की पारंपरिक अवधारणाएं और शब्दावली | व्योतिष",
      description:
        "वास्तु की ऐतिहासिक नियोजन शब्दावली, दिशा, मंडल और स्थान की अवधारणाओं को समझें। पारंपरिक स्रोतों और उनकी व्याख्या की सीमाओं के बारे में जानें।",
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
