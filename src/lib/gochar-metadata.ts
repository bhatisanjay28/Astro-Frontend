import {
  editionPath,
  type GocharData,
  type GocharEvent,
  planetNames,
  signNames,
  signs,
} from "./gochar";
import type { Lang } from "./i18n";
import { graphemeCount, searchDescription, searchTitle, TITLE_LIMIT } from "./search-metadata";
import type { Crumb } from "./structured-data";

export type GocharAssetMode =
  | "year"
  | "all"
  | "planet"
  | "sign"
  | "sade-sati"
  | "eclipses"
  | "archive"
  | "print";
export interface GocharMetadataOptions {
  mode: GocharAssetMode;
  lang: Lang;
  year?: number;
  slug?: string;
  data?: GocharData | null;
  publishedYears?: number[];
  revision?: string;
}
export interface GocharAssetEntry {
  image?: string;
  pdf?: string;
  metadata?: Pick<
    GocharMetadata,
    "heading" | "title" | "description" | "highlights" | "breadcrumbs"
  >;
}
export interface GocharMetadata {
  heading: string;
  title: string;
  description: string;
  highlights: string[];
  image?: string;
  pdf?: string;
  breadcrumbs: Crumb[];
}

function loadAssetManifest(): Record<string, GocharAssetEntry> {
  // Vite fills the generated manifest at build time. The Bun generation script
  // also imports this module before the manifest exists.
  try {
    const generated = import.meta.glob("../generated/gochar-assets.json", {
      eager: true,
      import: "default",
    });
    return (generated["../generated/gochar-assets.json"] as Record<string, GocharAssetEntry>) ?? {};
  } catch {
    return {};
  }
}
const assetManifest = loadAssetManifest();
function scope(mode: GocharAssetMode, slug?: string): string {
  if (mode === "planet" || mode === "sign") return mode + "-" + (slug ?? "");
  if (mode === "all" || mode === "print") return "year";
  return mode;
}

export function gocharAssetKey({ mode, year, slug, lang, revision }: GocharMetadataOptions) {
  return [scope(mode, slug), year ?? "archive", lang, revision ?? ""].join(":");
}
export function archiveRevision(editions: Array<{ year: number; revision: string }>) {
  return editions.map(({ year, revision }) => year + "-" + revision).join("_");
}
export function gocharAsset(options: GocharMetadataOptions): GocharAssetEntry {
  const revision = options.revision ?? options.data?.revision;
  if (!revision) return {};
  return assetManifest[gocharAssetKey({ ...options, revision })] ?? {};
}

const shortDateFormat = {
  en: new Intl.DateTimeFormat("en-IN", {
    month: "short",
    day: "numeric",
    timeZone: "Asia/Kolkata",
  }),
  hi: new Intl.DateTimeFormat("hi-IN", {
    month: "short",
    day: "numeric",
    timeZone: "Asia/Kolkata",
  }),
};
const dateLabel = (date: string, lang: Lang) => shortDateFormat[lang].format(new Date(date));

function eventHighlight(event: GocharEvent, lang: Lang, data: GocharData | null | undefined) {
  const date = dateLabel(event.start_utc, lang);
  if (
    event.kind === "sign_ingress" &&
    Number.isInteger(event.facts.to_index) &&
    signs[event.facts.to_index!]
  ) {
    const sign = signs[event.facts.to_index!]!;
    const name = data?.sign_labels[sign] ?? signNames[lang][sign];
    return name + " " + date;
  }
  return event.label + " · " + date;
}

function localizedName(labels: Record<string, string>, slug: string | undefined, fallback: string) {
  return slug ? (labels[slug] ?? fallback) : fallback;
}

export function gocharMetadata(options: GocharMetadataOptions): GocharMetadata {
  const cached = gocharAsset(options);
  if (cached.metadata) return { ...cached.metadata, image: cached.image, pdf: cached.pdf };
  const { mode, year, slug, lang, data, publishedYears } = options;
  const hi = lang === "hi";
  const center = hi ? "ग्रह गोचर केंद्र" : "Planetary Transit Centre";
  const yearTitle = hi ? "ग्रह गोचर " + year : "Planetary Transit " + year;
  const planet = localizedName(
    { ...planetNames[lang], ...data?.planet_labels },
    slug,
    hi ? "ग्रह" : "Planet",
  );
  const sign = localizedName(
    { ...signNames[lang], ...data?.sign_labels },
    slug,
    hi ? "राशि" : "Moon sign",
  );
  const events = data?.events ?? [];
  const ingress = events.filter((event) => event.kind === "sign_ingress");
  let heading = yearTitle;
  let description = hi
    ? year +
      " के प्रमुख ग्रहों के राशि परिवर्तन, वक्री और मार्गी तिथियाँ, ग्रहण तथा चंद्र राशि के अनुसार मार्गदर्शन भारतीय समय में देखें।"
    : "Explore " +
      year +
      " planetary sign changes, retrograde dates, eclipses and Moon-sign guidance with the published Indian Standard Time calendar.";
  let highlights = ingress
    .filter((event) => ["jupiter", "saturn", "rahu", "ketu"].includes(event.planet))
    .slice(0, 3)
    .map((event) => event.planet_label + " · " + eventHighlight(event, lang, data));
  let titleSubject = yearTitle;

  if (mode === "planet") {
    heading = hi ? planet + " गोचर " + year : planet + " Transit " + year;
    titleSubject = heading;
    highlights = ingress.slice(0, 3).map((event) => eventHighlight(event, lang, data));
    // Dates stay concise in titles; the description and share card provide the complete first three movements.
    if (highlights.length) {
      const expanded = heading + " · " + highlights[0];
      if (graphemeCount(expanded + " | Vyotish") <= TITLE_LIMIT) titleSubject = expanded;
    }
    const movements = highlights.length ? highlights.join(", ") + (hi ? "। " : ". ") : "";
    description = hi
      ? heading +
        ": " +
        movements +
        "राशि परिवर्तन, गति की तिथियाँ और चंद्र राशि के अनुसार पारंपरिक मार्गदर्शन। समय IST।"
      : heading +
        ": " +
        movements +
        "Track sign changes, motion dates and traditional Moon-sign guidance in Indian time.";
    if (!highlights.length)
      highlights = events.slice(0, 3).map((event) => eventHighlight(event, lang, data));
  } else if (mode === "sign") {
    heading = hi ? sign + " चंद्र राशि गोचर " + year : sign + " Moon Sign Transit " + year;
    titleSubject = heading;
    const saturn =
      data?.saturn
        ?.map((segment) => {
          const phase = segment.signs.find(
            (entry) => entry.moon_sign_index === signs.indexOf(slug as (typeof signs)[number]),
          );
          return phase?.phase_label;
        })
        .filter((phase): phase is string => !!phase) ?? [];
    highlights = [...new Set(saturn)].slice(0, 2);
    const areas = data?.reading?.annual
      .slice(0, 2)
      .map((entry) => entry.label)
      .join(hi ? " और " : " and ");
    if (areas) highlights.push(areas);
    description = hi
      ? year +
        " में " +
        sign +
        " चंद्र राशि की मासिक प्रमुख तिथियाँ, ग्रहों की भाव स्थिति, शनि के चरण और जीवन के क्षेत्रों का पारंपरिक मार्गदर्शन।"
      : year +
        " transit guide for " +
        sign +
        " Moon sign: monthly dates, planetary house positions, Saturn phases and traditional guidance for life areas.";
  } else if (mode === "sade-sati") {
    heading = hi ? "साढ़ेसाती और ढैया " + year : "Sade Sati & Dhaiya " + year;
    titleSubject = heading;
    highlights =
      data?.saturn
        ?.slice(0, 3)
        .map(
          (segment) =>
            dateLabel(segment.start_utc, lang) + " · " + dateLabel(segment.end_utc, lang),
        ) ?? [];
    description = hi
      ? year +
        " में सभी बारह चंद्र राशियों के लिए साढ़ेसाती और ढैया के चरण, शनि के पारगमन और हर अवधि की शुरू तथा समाप्ति की तिथियाँ।"
      : "View " +
        year +
        " Sade Sati and Dhaiya phases for all 12 Moon signs, with Saturn's transit windows, affected signs and start and end dates in Indian time.";
  } else if (mode === "eclipses") {
    heading = hi ? "ग्रहण " + year : "Eclipses " + year;
    titleSubject = hi ? heading + " सूर्य और चंद्र ग्रहण" : heading + " Solar & Lunar";
    highlights = events
      .filter((event) => event.kind === "eclipse")
      .slice(0, 3)
      .map((event) => eventHighlight(event, lang, data));
    description = hi
      ? year +
        " के सूर्य और चंद्र ग्रहणों की तिथियाँ, समय, प्रकार और भारत के संदर्भ शहरों की खगोलीय दृश्यता की जानकारी देखें।"
      : "Check the " +
        year +
        " solar and lunar eclipse dates, timings, types and geometric visibility from sampled Indian cities using the published calendar.";
  } else if (mode === "archive") {
    heading = hi ? "गोचर संग्रह" : "Planetary Transit Archive";
    titleSubject = heading;
    const years = (publishedYears ?? []).join(", ");
    highlights = years ? [years] : [];
    description = hi
      ? "वर्षवार प्रकाशित ग्रह गोचर संग्रह" +
        (years ? " (" + years + ")" : "") +
        "। राशि परिवर्तन, चंद्र राशि मार्गदर्शन, शनि के चरण और ग्रहण की तिथियाँ चुनें।"
      : "Browse published planetary transit editions" +
        (years ? " (" + years + ")" : "") +
        " with sign changes, Moon-sign guidance, Saturn phases and eclipse dates.";
  } else if (mode === "print") {
    heading = hi ? "मुद्रण योग्य गोचर सारांश " + year : "Printable Transit Summary " + year;
    titleSubject = heading;
    description = hi
      ? heading + " में गोचर की तिथियाँ और पारंपरिक मार्गदर्शन देखें।"
      : heading + " with the edition's published dates and traditional guidance.";
  }

  const breadcrumbs: Crumb[] = [{ name: center, path: editionPath(lang) }];
  if (mode === "archive") breadcrumbs.push({ name: heading });
  else if (year) {
    breadcrumbs.push({ name: yearTitle, path: editionPath(lang, year) });
    if (!["all", "year"].includes(mode)) breadcrumbs.push({ name: heading });
    else breadcrumbs[breadcrumbs.length - 1] = { name: yearTitle };
  }

  return {
    heading,
    title: searchTitle(titleSubject + (hi ? " | व्योतिष" : " | Vyotish")),
    description: searchDescription(description),
    highlights,
    ...gocharAsset(options),
    breadcrumbs,
  };
}
