/**
 * ONE shared list of every indexable URL on the site (Epic 15 — S34/S38/S39).
 * /sitemap.xml AND the HTML sitemap pages (/sitemap/, /hi/sitemap/) render
 * from this builder, so the two can never disagree.
 *
 * Rules carried over from the original sitemap.xml.ts:
 * - S24: every prerendered /hi twin is listed beside its EN page with
 *   reciprocal en/hi/x-default xhtml alternates.
 * - S27: learn articles enter only with `has_body === true` (highlight-only
 *   placeholders carry noindex); EN↔HI pairs matched by translation_group_id.
 * - Blog redesign: article pairs matched by translation_group_id (never a
 *   fabricated twin for an unpublished HI draft); category archives only with
 *   MIN_INDEXED_POSTS posts of that edition — the same threshold
 *   components/blog/CategoryPage.astro uses for its `noindex`, so only
 *   indexable archives are listed.
 *
 * Epic 15 changes:
 * - S34: /coming-soon/, /gemstones/, /hi/gemstones/ (now noindex) are absent;
 *   /blog/tag/* archives are noindex and were never listed.
 * - S39: /sitemap/ + /hi/sitemap/ added; every entry carries a `group` (the
 *   HTML sitemap section it renders under) and a page-language `label`
 *   (its anchor text on the HTML page).
 * - S38: lastmod only where content really changes, in W3C date form
 *   (YYYY-MM-DD): home, panchang hub + city pages, horoscope hub and muhurat
 *   hub (rebuilt daily by the backend cron) = build date; horoscope period
 *   pages = the date their content is keyed to (periodLastmod, mirroring the
 *   backend's periodDateKey); learn articles = content updated_at; blog
 *   articles = publish_at (listing rows carry no updated_at; no backend
 *   change). Static pages, calculators, pair pages, profiles and pujas carry
 *   none.
 *
 * The pure date helpers are unit-tested in scripts/sitemap-entries.test.ts;
 * the builder itself needs the backend API and is only exercised by the dev
 * server / build.
 */
import { MIN_INDEXED_POSTS } from "./blog-agg";
import {
  type BlogPostSummary,
  categoryForLang,
  fetchAllBlogPosts,
  fetchAstrologers,
  fetchBlogCategories,
  fetchLearnArticles,
  fetchPanchangCities,
  fetchPujas,
  fetchSettings,
  type LearnArticleSummary,
} from "./content";
import {
  fetchEditions,
  planets as gocharPlanets,
  signs as gocharSigns,
  planetNames,
  signNames,
} from "./gochar";
import { PERIOD_LABEL } from "./horoscope-l10n";
import { hiPathOf, type Lang } from "./i18n";
import { SITEMAP_PATH_LABELS, SITEMAP_TOOL_LABELS } from "./i18n/sitemap-page";
import { fetchVastuPage, fetchVastuRelease, VASTU_ENABLED, VASTU_PATHS } from "./vastu";
import { canonicalPairs, ZODIAC_SIGNS } from "./zodiac-signs";

/** Section of the HTML sitemap an entry renders under. */
export type SitemapGroup =
  | "home"
  | "horoscope"
  | "panchang"
  | "calculators"
  | "compatibility"
  | "learn"
  | "blog"
  | "tools"
  | "consultations"
  | "poojan"
  | "pages";

export interface SitemapEntry {
  /** Root-relative path without trailing slash ("" is the EN home apex URL);
   * publicPath() adds the slash when rendering. */
  loc: string;
  /** Hindi twin path (set on EN entries; drives xhtml alternates). */
  hi?: string;
  /** English twin path (set on HI entries; drives xhtml alternates). */
  en?: string;
  /** W3C date (YYYY-MM-DD) — only where content really changes (S38 AC1). */
  lastmod?: string;
  /** HTML sitemap section (S39). */
  group: SitemapGroup;
  /** Anchor text in the entry's own language (S39-4: meaningful anchors). */
  label: string;
}

const IST_OFFSET_MIN = 330;

/**
 * IST (Asia/Kolkata) calendar date of an instant, YYYY-MM-DD. IST is a fixed
 * UTC+5:30 offset with no DST, so a millisecond shift is exact. Mirrors
 * istDateKey in backend/src/horoscope/ist.ts — the backend repo is not
 * importable from the frontend, hence the local copy.
 */
export function istDateKey(instant: Date): string {
  return new Date(instant.getTime() + IST_OFFSET_MIN * 60_000).toISOString().slice(0, 10);
}

/** Add n days to a YYYY-MM-DD date key (UTC arithmetic on the key — no DST). */
function addDays(dateKey: string, n: number): string {
  const [y, m, d] = dateKey.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/**
 * The YYYY-MM-DD date a horoscope period page's content is keyed to, resolved
 * in IST exactly like the backend's periodDateKey
 * (backend/src/horoscope/ist.ts): daily → today, yesterday → today−1,
 * tomorrow → today+1, weekly → the week's Monday, monthly → the 1st,
 * yearly → 1 January. Pure; unit tests cover an IST midnight boundary and a
 * year boundary.
 */
export function periodLastmod(period: string, now: Date): string {
  const today = istDateKey(now);
  switch (period) {
    case "yesterday":
      return addDays(today, -1);
    case "tomorrow":
      return addDays(today, 1);
    case "weekly": {
      const [y, m, d] = today.split("-").map(Number) as [number, number, number];
      const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 Sun … 6 Sat
      return addDays(today, wd === 0 ? -6 : 1 - wd); // back to this week's Monday
    }
    case "monthly":
      return `${today.slice(0, 7)}-01`;
    case "yearly":
      return `${today.slice(0, 4)}-01-01`;
    default: // daily
      return today;
  }
}

/**
 * The YYYY-MM-DD date part of an API timestamp; undefined when missing or not
 * ISO-shaped, so a raw database timestamp can never reach <lastmod> (S38).
 */
export function toDateOnly(value: string | null | undefined): string | undefined {
  const m = value ? /^(\d{4}-\d{2}-\d{2})/.exec(value) : null;
  return m ? m[1] : undefined;
}

/** The edition language of an entry ("" apex loc is EN). */
export function entryLang(e: SitemapEntry): Lang {
  return e.loc.startsWith("/hi/") ? "hi" : "en";
}

const PERIODS = ["yesterday", "daily", "tomorrow", "weekly", "monthly", "yearly"];

const TOOLS = [
  "rashi",
  "nakshatra",
  "lagna",
  "vimshottari-dasha",
  "sade-sati",
  "mangal-dosha",
  "kaal-sarp",
  "karakas",
  "ishta-devata",
  "transits",
  "moon-phase",
  "sun-sign",
  "numerology",
  "destiny-number",
  "lo-shu",
  "vehicle-number",
  "name-numerology",
  "mobile-numerology",
  "age",
  "name-compatibility",
  "love",
  "friendship",
  "flames",
];

/** Static routes, in the order the XML sitemap has always emitted them.
 * /gemstones and /coming-soon dropped (noindex per S34); /sitemap added
 * (S39). changesDaily marks hubs whose rendered data is rebuilt daily. */
const STATIC_PATHS: Array<{ path: string; group: SitemapGroup; changesDaily?: boolean }> = [
  { path: "", group: "home", changesDaily: true },
  { path: "/about", group: "pages" },
  { path: "/astrology", group: "learn" },
  { path: "/astrology/learn", group: "learn" },
  { path: "/blog", group: "blog" },
  { path: "/calculators", group: "calculators" },
  { path: "/compatibility", group: "compatibility" },
  { path: "/consultations", group: "consultations" },
  { path: "/contact", group: "pages" },
  { path: "/disclaimer", group: "pages" },
  { path: "/horoscope", group: "horoscope", changesDaily: true },
  { path: "/kundli", group: "tools" },
  { path: "/matching", group: "tools" },
  { path: "/muhurat", group: "tools", changesDaily: true },
  { path: "/panchang", group: "panchang", changesDaily: true },
  { path: "/poojan", group: "poojan" },
  { path: "/privacy", group: "pages" },
  { path: "/refund", group: "pages" },
  { path: "/sitemap", group: "pages" },
  { path: "/terms", group: "pages" },
];

/**
 * Build the shared entry list. `now` defaults to build time; pass a fixed
 * date to make a run reproducible.
 */
export async function buildSitemapEntries(now: Date = new Date()): Promise<SitemapEntry[]> {
  const [cities, posts, hiPosts, categories, astrologers, pujas, learnEn, learnHi, settings] =
    await Promise.all([
      fetchPanchangCities(),
      fetchAllBlogPosts("en"),
      fetchAllBlogPosts("hi"),
      fetchBlogCategories(),
      fetchAstrologers(),
      fetchPujas(),
      fetchLearnArticles("en"),
      fetchLearnArticles("hi"),
      fetchSettings(),
    ]);

  const entries: SitemapEntry[] = [];
  const buildDay = istDateKey(now);

  // Twinned pairs: both twins listed, each carrying the full alternate set
  // pointing at the OTHER side (reciprocal hreflang, S24).
  const pushPair = (
    path: string,
    group: SitemapGroup,
    labelEn: string,
    labelHi: string,
    lastmodEn?: string,
    lastmodHi?: string,
  ): void => {
    const hi = hiPathOf(path);
    entries.push({ loc: path, hi, group, label: labelEn, lastmod: lastmodEn });
    entries.push({ loc: hi, en: path, group, label: labelHi, lastmod: lastmodHi });
  };

  for (const { path, group, changesDaily } of STATIC_PATHS) {
    const meta = SITEMAP_PATH_LABELS[path] ?? { en: path || "Home", hi: path || "होम" };
    const lm = changesDaily ? buildDay : undefined;
    pushPair(path, group, meta.en, meta.hi, lm, lm);
  }

  const gochar = await fetchEditions();
  if (gochar.data?.editions?.length) {
    pushPair("/gochar/archive", "horoscope", "Planetary Transit Archive", "ग्रह गोचर संग्रह");
    for (const edition of gochar.data.editions) {
      const root = `/gochar/${edition.year}`;
      const lastmod = edition.updatedAt?.slice(0, 10);
      pushPair(
        root,
        "horoscope",
        `Planetary Transit ${edition.year}`,
        `ग्रह गोचर ${edition.year}`,
        lastmod,
        lastmod,
      );
      for (const planet of gocharPlanets) {
        pushPair(
          `${root}/${planet}`,
          "horoscope",
          `${planetNames.en[planet]} Transit ${edition.year}`,
          `${planetNames.hi[planet]} गोचर ${edition.year}`,
          lastmod,
          lastmod,
        );
      }
      for (const sign of gocharSigns) {
        pushPair(
          `${root}/moon-sign/${sign}`,
          "horoscope",
          `${signNames.en[sign]} Moon Sign Transit ${edition.year}`,
          `${signNames.hi[sign]} चंद्र राशि गोचर ${edition.year}`,
          lastmod,
          lastmod,
        );
      }
      pushPair(
        `${root}/sade-sati`,
        "horoscope",
        `Sade Sati ${edition.year}`,
        `साढ़ेसाती ${edition.year}`,
        lastmod,
        lastmod,
      );
      pushPair(
        `${root}/eclipses`,
        "horoscope",
        `Eclipses ${edition.year}`,
        `ग्रहण ${edition.year}`,
        lastmod,
        lastmod,
      );
    }
  }

  if (VASTU_ENABLED) {
    const slugs = ["home", ...VASTU_PATHS.filter((p) => !p.startsWith("tools/"))];
    const localized = await Promise.all(
      slugs.map(async (slug) => ({
        slug,
        en: await fetchVastuPage(slug, "en"),
        hi: await fetchVastuPage(slug, "hi"),
      })),
    );
    for (const entry of localized) {
      if (entry.en && entry.hi)
        pushPair(
          entry.slug === "home" ? "/vastu" : "/vastu/" + entry.slug,
          "pages",
          entry.en.title,
          entry.hi.title,
        );
    }
    pushPair("/vastu/tools/direction", "tools", "Vastu direction finder", "वास्तु दिशा ज्ञात करें");
    if (await fetchVastuRelease())
      pushPair("/vastu/tools/checklist", "tools", "Vastu room checklist", "वास्तु कक्ष जाँच सूची");
  }
  // S34: gemstones is noindex until the store URL is set — the same condition
  // src/pages/gemstones.astro uses, so an indexable page is never left out.
  if (settings?.gemstones_site_url) {
    const meta = SITEMAP_PATH_LABELS["/gemstones"] ?? { en: "Gemstones", hi: "रत्न" };
    pushPair("/gemstones", "pages", meta.en, meta.hi);
  }

  // Horoscope sign × period pages (S38 AC1: lastmod = the date the content is
  // keyed to — periodLastmod).
  for (const s of ZODIAC_SIGNS) {
    for (const per of PERIODS) {
      const lm = periodLastmod(per, now);
      pushPair(
        `/horoscope/${s.slug}/${per}`,
        "horoscope",
        `${s.en} horoscope — ${PERIOD_LABEL.en[per]}`,
        `${s.hi} राशिफल — ${PERIOD_LABEL.hi[per]}`,
        lm,
        lm,
      );
    }
  }

  for (const t of TOOLS) {
    const lbl = SITEMAP_TOOL_LABELS[t] ?? { en: t, hi: t };
    pushPair(`/calculators/${t}`, "calculators", lbl.en, lbl.hi);
  }

  for (const p of canonicalPairs()) {
    pushPair(
      `/compatibility/${p.sign1.slug}/${p.sign2.slug}`,
      "compatibility",
      `${p.sign1.en} and ${p.sign2.en} compatibility`,
      `${p.sign1.hi} और ${p.sign2.hi} अनुकूलता`,
    );
  }

  for (const a of astrologers ?? []) {
    pushPair(`/consultations/${a.slug}`, "consultations", a.name, a.name);
  }

  for (const p of pujas ?? []) {
    pushPair(`/poojan/${p.slug}`, "poojan", p.name, p.name_hi ?? p.name);
  }

  // Panchang city pages: rendered data rebuilds daily → build date (S38 AC1).
  for (const c of cities ?? []) {
    pushPair(
      `/panchang/${c.slug}`,
      "panchang",
      c.name_en || c.name,
      c.name_hi || c.name_en || c.name,
      buildDay,
      buildDay,
    );
  }

  // S27 — Learn: only editions with body content (has_body === true) are
  // indexable. Highlight-only placeholders carry noindex and stay out of the
  // sitemap; once both EN and HI have body content, reciprocal alternates
  // emit automatically. lastmod = each edition's own updated_at (S38 AC1).
  const indexedLearnEn = (learnEn ?? []).filter((a) => a.has_body);
  const indexedLearnHi = (learnHi ?? []).filter((a) => a.has_body);
  const learnHiByGroup = new Map<string, LearnArticleSummary>();
  for (const a of indexedLearnHi) {
    if (a.translation_group_id) learnHiByGroup.set(a.translation_group_id, a);
  }
  for (const a of indexedLearnEn) {
    const hiRow = a.translation_group_id ? learnHiByGroup.get(a.translation_group_id) : undefined;
    if (hiRow) {
      entries.push({
        loc: `/astrology/learn/${a.slug}`,
        hi: `/hi/astrology/learn/${hiRow.slug}`,
        group: "learn",
        label: a.title,
        lastmod: toDateOnly(a.updated_at),
      });
      entries.push({
        loc: `/hi/astrology/learn/${hiRow.slug}`,
        en: `/astrology/learn/${a.slug}`,
        group: "learn",
        label: hiRow.title,
        lastmod: toDateOnly(hiRow.updated_at),
      });
    } else {
      entries.push({
        loc: `/astrology/learn/${a.slug}`,
        group: "learn",
        label: a.title,
        lastmod: toDateOnly(a.updated_at),
      });
    }
  }
  for (const a of indexedLearnHi) {
    const paired =
      !!a.translation_group_id &&
      indexedLearnEn.some((e) => e.translation_group_id === a.translation_group_id);
    if (!paired) {
      entries.push({
        loc: `/hi/astrology/learn/${a.slug}`,
        group: "learn",
        label: a.title,
        lastmod: toDateOnly(a.updated_at),
      });
    }
  }

  // Blog redesign: articles + categories are bilingual. An article pair
  // (matched by translation_group_id) lists BOTH editions with reciprocal
  // alternates; a single-language article lists EN-only (never a fabricated
  // twin for an unpublished HI draft). lastmod = publish_at (S38 AC1).
  const hiByGroup = new Map<string, BlogPostSummary>();
  for (const p of hiPosts?.posts ?? []) {
    if (p.translation_group_id) hiByGroup.set(p.translation_group_id, p);
  }
  for (const p of posts?.posts ?? []) {
    const hiRow = p.translation_group_id ? hiByGroup.get(p.translation_group_id) : undefined;
    if (hiRow) {
      entries.push({
        loc: `/blog/${p.slug}`,
        hi: `/hi/blog/${hiRow.slug}`,
        group: "blog",
        label: p.title,
        lastmod: toDateOnly(p.publish_at),
      });
      entries.push({
        loc: `/hi/blog/${hiRow.slug}`,
        en: `/blog/${p.slug}`,
        group: "blog",
        label: hiRow.title,
        lastmod: toDateOnly(hiRow.publish_at),
      });
    } else {
      entries.push({
        loc: `/blog/${p.slug}`,
        group: "blog",
        label: p.title,
        lastmod: toDateOnly(p.publish_at),
      });
    }
  }
  for (const p of hiPosts?.posts ?? []) {
    const paired =
      !!p.translation_group_id &&
      (posts?.posts ?? []).some((e) => e.translation_group_id === p.translation_group_id);
    if (!paired) {
      entries.push({
        loc: `/hi/blog/${p.slug}`,
        group: "blog",
        label: p.title,
        lastmod: toDateOnly(p.publish_at),
      });
    }
  }
  for (const c of categories ?? []) {
    const enIndexed =
      (posts?.posts.filter((post) => post.category_id === c.id).length ?? 0) >= MIN_INDEXED_POSTS;
    const hiIndexed =
      c.slug_hi &&
      (hiPosts?.posts.filter((post) => post.category_id === c.id).length ?? 0) >= MIN_INDEXED_POSTS;
    // The MIN_INDEXED_POSTS threshold mirrors CategoryPage.astro's noindex,
    // so no noindex archive is ever listed (S39: HTML sitemap lists only
    // indexable URLs).
    if (enIndexed && hiIndexed) {
      entries.push({
        loc: `/blog/category/${c.slug}`,
        hi: `/hi/blog/category/${c.slug_hi}`,
        group: "blog",
        label: categoryForLang(c, "en").name,
      });
      entries.push({
        loc: `/hi/blog/category/${c.slug_hi}`,
        en: `/blog/category/${c.slug}`,
        group: "blog",
        label: categoryForLang(c, "hi").name,
      });
    } else if (enIndexed) {
      entries.push({
        loc: `/blog/category/${c.slug}`,
        group: "blog",
        label: categoryForLang(c, "en").name,
      });
    } else if (hiIndexed) {
      entries.push({
        loc: `/hi/blog/category/${c.slug_hi}`,
        group: "blog",
        label: categoryForLang(c, "hi").name,
      });
    }
  }

  return entries;
}
