/**
 * Build-time search index (top-nav search).
 *
 * Uses the shared sitemap builder as the single route source (so search can
 * never send a visitor to a 404 or omit an indexable page) and enriches rows
 * with navigation copy, keywords and real astrologer/pooja fields. Emitted as
 * two static JSON assets (`/search-index-en.json`, `/search-index-hi.json`)
 * that the header search fetches lazily on first interaction.
 */
import { NAV_TABS } from "../data/navigation";
import { fetchAstrologers, fetchPujas } from "./content";
import { type Lang, withLang } from "./i18n";
import { SEARCH, type SearchCategoryId } from "./i18n/search";
import { navPath } from "./public-path";
import { buildSitemapEntries, entryLang, type SitemapGroup } from "./sitemap-entries";

export interface SearchIndexEntry {
  href: string;
  title: string;
  description: string;
  category: SearchCategoryId;
  icon: string;
  badge: string;
  keywords: string;
}

export interface SearchIndexPayload {
  lang: Lang;
  categories: Array<"all" | SearchCategoryId>;
  quickJump: string[];
  entries: SearchIndexEntry[];
}

interface NavCopy {
  en: string;
  hi: string;
  icon: string;
}

const CATEGORY_ICON: Record<SearchCategoryId, string> = {
  tools: "calculate",
  panchang: "calendar_month",
  horoscope: "auto_awesome",
  astrologers: "support_agent",
  poojan: "temple_hindu",
  articles: "article",
  vastu: "home",
  pages: "info",
};

const QUICK_JUMP_PATHS = ["/kundli", "/matching", "/panchang", "/muhurat"];

/** Filter tabs match the Stitch design's seven-category set; pages/Vastu stay
 * reachable through All (the index still carries every route). */
const FILTER_CATEGORIES: SearchCategoryId[] = [
  "tools",
  "panchang",
  "horoscope",
  "astrologers",
  "poojan",
  "articles",
];

/** Search-result titles for the primary portals (clearer than the short
 * sitemap anchor labels, and keeps quick-jump labels matching the design). */
const TITLE_OVERRIDES: Record<string, Record<Lang, string>> = {
  "/kundli": { en: "Free Janam Kundli", hi: "मुफ्त जन्म कुंडली" },
  "/matching": { en: "Kundli Matching (36 Guna)", hi: "कुंडली मिलान (36 गुण)" },
  "/panchang": { en: "Today's Panchang", hi: "आज का पंचांग" },
  "/horoscope": { en: "Horoscope", hi: "राशिफल" },
  "/muhurat": { en: "Shubh Muhurat Finder", hi: "शुभ मुहूर्त खोजक" },
  "/poojan/navagraha-shanti": { en: "Navagraha Shanti Pooja", hi: "नवग्रह शांति पूजा" },
};

/** Normalize an internal href to a lookup key: no hash/query, no trailing slash. */
function pathKey(href: string): string {
  const raw = href.split("#")[0]?.split("?")[0] ?? "/";
  const withSlash = raw.startsWith("/") ? raw : `/${raw}`;
  return withSlash.replace(/\/+$/, "") || "/";
}

/** Strip the /hi prefix from a sitemap location ("" = EN home). */
function englishPath(loc: string): string {
  if (!loc || loc === "/" || loc === "/hi" || loc === "/hi/") return "/";
  const clean = loc.startsWith("/hi/") ? loc.slice(3) : loc;
  return clean.startsWith("/") ? clean : `/${clean}`;
}

function categoryFor(base: string, group: SitemapGroup): SearchCategoryId {
  if (base === "/") return "pages";
  if (base.startsWith("/vastu")) return "vastu";
  if (base.startsWith("/panchang") || base.startsWith("/muhurat")) return "panchang";
  if (base.startsWith("/horoscope") || base.startsWith("/compatibility")) return "horoscope";
  if (base.startsWith("/consultations")) return "astrologers";
  if (base.startsWith("/poojan")) return "poojan";
  if (base.startsWith("/blog") || base.startsWith("/astrology/learn") || base === "/astrology") {
    return "articles";
  }
  if (base === "/kundli" || base === "/matching" || base.startsWith("/calculators")) {
    return "tools";
  }
  if (group === "blog" || group === "learn") return "articles";
  if (group === "consultations") return "astrologers";
  if (group === "poojan") return "poojan";
  if (group === "horoscope") return "horoscope";
  if (group === "panchang") return "panchang";
  if (group === "calculators" || group === "tools") return "tools";
  return "pages";
}

function keywordKey(base: string): string | null {
  if (base === "/") return "home";
  if (base === "/kundli") return "kundli";
  if (base === "/matching") return "matching";
  if (base === "/panchang" || base.startsWith("/panchang/")) return "panchang";
  if (base === "/muhurat") return "muhurat";
  if (base === "/horoscope") return "horoscope";
  if (base === "/calculators/sade-sati") return "sade-sati";
  if (base === "/calculators/mangal-dosha") return "mangal-dosha";
  if (base.includes("navagraha")) return "navagraha";
  if (base === "/poojan" || base.startsWith("/poojan/")) return "poojan";
  return null;
}

function clip(text: string, max = 150): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  return `${cut.slice(0, Math.max(0, cut.lastIndexOf(" "))).trim()}…`;
}

async function buildIndexes(): Promise<Record<Lang, SearchIndexPayload>> {
  const [entries, astrologers, pujas] = await Promise.all([
    buildSitemapEntries(),
    fetchAstrologers(),
    fetchPujas(),
  ]);

  // Navigation copy is the richer, localized source for all linked routes.
  const navCopy = new Map<string, NavCopy>();
  for (const tab of NAV_TABS) {
    navCopy.set(pathKey(tab.href), {
      en: tab.description,
      hi: tab.description_hi ?? tab.description,
      icon: tab.icon,
    });
    for (const group of tab.menu ?? []) {
      for (const link of group.links) {
        // Cross-tab hash/query links (e.g. Vastu → Muhurat finder) must not
        // overwrite the target hub's own copy; links without a description
        // keep the category fallback instead of repeating a generic tab line.
        if (link.href.includes("#") || link.href.includes("?")) continue;
        const key = pathKey(link.href);
        if (!link.desc && !link.hi_desc && key !== pathKey(tab.href)) continue;
        navCopy.set(key, {
          en: link.desc ?? tab.description,
          hi: link.hi_desc ?? link.desc ?? tab.description_hi ?? tab.description,
          icon: tab.icon,
        });
      }
    }
  }

  const astroByBase = new Map((astrologers ?? []).map((a) => [`/consultations/${a.slug}`, a]));
  const pujaByBase = new Map((pujas ?? []).map((p) => [`/poojan/${p.slug}`, p]));

  const build = (lang: Lang): SearchIndexPayload => {
    const copy = SEARCH[lang];
    const seen = new Set<string>();
    const rows: SearchIndexEntry[] = [];

    for (const entry of entries) {
      if (entryLang(entry) !== lang) continue;
      const base = pathKey(englishPath(entry.loc));
      const href = entry.loc === "" ? "/" : navPath(`/${entry.loc.replace(/^\/+/, "")}`);
      if (seen.has(href)) continue;
      seen.add(href);

      const category = categoryFor(base, entry.group);
      const nav = navCopy.get(base);
      const astro = astroByBase.get(base);
      const puja = pujaByBase.get(base);
      const title = TITLE_OVERRIDES[base]?.[lang] ?? entry.label;

      let description = "";
      if (base === "/") {
        description = copy.homeDesc;
      } else if (astro) {
        const aTitle = lang === "hi" && astro.title_hi ? astro.title_hi : (astro.title ?? "");
        const langs = Array.isArray(astro.languages) ? astro.languages : [];
        description = copy.astrologerDesc(
          aTitle,
          String(astro.experience_years ?? "—"),
          langs.length > 0 ? langs.join(", ") : copy.categories.all.short,
        );
      } else if (puja) {
        const localizedName = lang === "hi" && puja.name_hi ? puja.name_hi : (puja.name ?? "");
        const descriptionText = typeof puja.description === "string" ? puja.description : "";
        if (lang === "hi") {
          const hiDesc = typeof puja.description_hi === "string" ? puja.description_hi.trim() : "";
          description = hiDesc ? clip(hiDesc) : copy.pujaDesc(localizedName);
        } else {
          description = descriptionText.trim()
            ? clip(descriptionText)
            : copy.pujaDesc(localizedName);
        }
      } else if (base.startsWith("/panchang/") && base !== "/panchang") {
        description = copy.cityDesc(title);
      } else if (base.startsWith("/astrology/learn/") && base !== "/astrology/learn") {
        description = copy.learnDesc;
      } else if (base.startsWith("/blog/") && base !== "/blog") {
        description = copy.blogDesc;
      } else if (base.startsWith("/compatibility/")) {
        description = copy.compatDesc;
      } else if (nav) {
        description = lang === "hi" ? nav.hi : nav.en;
      } else {
        description = copy.fallbackDesc[category];
      }

      const keywords = [
        // City URLs carry an English slug alias (e.g. /panchang/new-delhi →
        // "new delhi") while the API label may be just "Delhi".
        base.startsWith("/panchang/") && base !== "/panchang" ? base.replace(/[/-]+/g, " ") : "",
        keywordKey(base) ? (copy.keywordPhrases[keywordKey(base) as string] ?? "") : "",
        astro
          ? [
              astro.name,
              astro.title,
              astro.title_hi,
              ...(Array.isArray(astro.expertise) ? astro.expertise : []),
              "astrologer consultation",
            ]
              .filter(Boolean)
              .join(" ")
          : "",
        puja ? [puja.name, puja.name_hi, puja.purpose, "pooja puja"].filter(Boolean).join(" ") : "",
      ]
        .filter(Boolean)
        .join(" ");

      rows.push({
        href,
        title,
        description,
        category,
        icon: nav?.icon ?? CATEGORY_ICON[category],
        badge: copy.badges[category],
        keywords,
      });
    }

    const present = FILTER_CATEGORIES.filter((c) => rows.some((r) => r.category === c));
    const quickJump = QUICK_JUMP_PATHS.map((p) => withLang(p, lang === "hi" ? "/hi/" : "/"));

    return {
      lang,
      categories: ["all", ...present],
      quickJump,
      entries: rows,
    };
  };

  return { en: build("en"), hi: build("hi") };
}

let cached: Promise<Record<Lang, SearchIndexPayload>> | null = null;

export async function getSearchIndex(lang: Lang): Promise<SearchIndexPayload> {
  cached ??= buildIndexes();
  return (await cached)[lang];
}
