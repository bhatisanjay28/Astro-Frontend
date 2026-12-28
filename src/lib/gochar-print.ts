import {
  displayDate,
  editionPath,
  eventsInMonth,
  fetchGochar,
  type GocharData,
  type GocharEvent,
  loadGocharPage,
  monthName,
  planetNames,
  planets,
  signNames,
  signs,
} from "./gochar";
import type { Lang } from "./i18n";

export type PrintScope = {
  mode: "year" | "planet" | "sign" | "sade-sati" | "eclipses";
  slug?: string;
};

export interface PrintSection {
  heading: string;
  intro?: string;
  columns: string[];
  rows: string[][];
}

export interface PrintSummary {
  title: string;
  intro: string;
  sourceNote: string;
  sections: PrintSection[];
}

export function parsePrintScope(query: URLSearchParams): PrintScope | null {
  if (query.getAll("scope").length > 1 || query.getAll("slug").length > 1) return null;
  const scope = query.get("scope") || "all";
  const slug = query.get("slug");
  if (scope === "planet" && slug !== null && planets.some((planet) => planet === slug)) {
    return { mode: "planet", slug };
  }
  if (scope === "sign" && slug !== null && signs.some((sign) => sign === slug)) {
    return { mode: "sign", slug };
  }
  if (slug !== null) return null;
  if (scope === "all" || scope === "year") return { mode: "year" };
  if (scope === "sade-sati" || scope === "eclipses") return { mode: scope };
  return null;
}

export function printScopeUrl(lang: Lang, year: number, scope: PrintScope) {
  const query = new URLSearchParams();
  if (scope.mode !== "year") query.set("scope", scope.mode);
  if (scope.slug) query.set("slug", scope.slug);
  const search = query.toString();
  return editionPath(lang, year, "print") + (search ? `?${search}` : "");
}

export function printBackUrl(lang: Lang, year: number, scope: PrintScope) {
  const suffix =
    scope.mode === "planet"
      ? scope.slug
      : scope.mode === "sign"
        ? `moon-sign/${scope.slug}`
        : scope.mode === "year"
          ? ""
          : scope.mode;
  return editionPath(lang, year, suffix);
}

export async function loadPrintSummary(
  rawYear: string | undefined,
  lang: Lang,
  query: URLSearchParams,
  response: { status?: number; headers: Headers },
) {
  const scope = parsePrintScope(query);
  const year = Number(rawYear);
  if (!scope || !/^\d{4}$/.test(rawYear ?? "")) {
    response.status = 404;
    response.headers.set("Cache-Control", "no-store");
    return { year, lang, scope, data: null };
  }
  const selection = new URLSearchParams({
    scope: scope.mode === "year" ? "all" : scope.mode,
    types: "all",
    format: "summary",
  });
  if (scope.slug && (scope.mode === "planet" || scope.mode === "sign"))
    selection.set(scope.mode, scope.slug);
  const [page, summary] = await Promise.all([
    loadGocharPage(scope.mode, rawYear, scope.slug, lang, response, undefined, false),
    fetchGochar<{ year: number; revision: string; events: GocharEvent[] }>(
      `editions/${year}/calendar.ics?${selection}`,
      lang,
    ),
  ]);
  const scopedEvents =
    summary.data?.year === year &&
    page.data?.revision === summary.data?.revision &&
    Array.isArray(summary.data?.events)
      ? summary.data.events
      : undefined;
  return {
    year,
    lang,
    scope,
    data: page.data,
    scopedEvents,
    autoPrint: query.get("autoprint") === "1",
  };
}

/** Output is a data-only document model, shared by the browser and the PDF build. */
export function buildPrintSummary(
  data: GocharData,
  scope: PrintScope,
  scopedEvents?: GocharEvent[],
): PrintSummary {
  const { year, lang } = data;
  const t = (en: string, hi: string) => (lang === "hi" ? hi : en);
  const copy = (key: string, fallback = "") => data.edition_copy[key] ?? data.copy[key] ?? fallback;
  const planet = data.planet_labels[scope.slug ?? ""] ?? planetNames[lang][scope.slug ?? ""] ?? "";
  const sign = data.sign_labels[scope.slug ?? ""] ?? signNames[lang][scope.slug ?? ""] ?? "";
  const titles = {
    year: t(`Planetary transit summary ${year}`, `${year} वार्षिक ग्रह गोचर सारांश`),
    planet: t(`${planet} transit summary ${year}`, `${planet} गोचर सारांश ${year}`),
    sign: t(`My ${year} summary for ${sign}`, `${year} का मेरा ${sign} चंद्र राशि सारांश`),
    "sade-sati": t(`Sade Sati and Dhaiya summary ${year}`, `साढ़ेसाती और ढैया सारांश ${year}`),
    eclipses: t(`Eclipse summary ${year}`, `ग्रहण सारांश ${year}`),
  };
  const introductions = {
    year: copy(
      "lib.template.year_hero",
      t(
        `Annual transit dates for ${year}, shown in IST.`,
        `${year} की वार्षिक गोचर तिथियाँ भारतीय मानक समय में हैं।`,
      ),
    ).replaceAll("{year}", String(year)),
    planet: t(
      `The published ${planet} transits for ${year}, with dates and times in IST.`,
      `${year} में ${planet} के प्रकाशित गोचर, तारीख और समय भारतीय मानक समय में।`,
    ),
    sign: t(
      `Traditional guidance for the ${sign} Moon sign in ${year}. The overview includes relevant planetary movements and Saturn periods.`,
      `${year} में ${sign} चंद्र राशि के लिए पारंपरिक मार्गदर्शन। इसमें संबंधित ग्रह परिवर्तन और शनि की अवधियाँ शामिल हैं।`,
    ),
    "sade-sati": copy(
      "lib.faq.sade_sati",
      t(
        "Saturn phases and their dates from the published edition.",
        "प्रकाशित संस्करण में शनि की अवस्थाएँ और उनकी तिथियाँ।",
      ),
    ),
    eclipses: copy(
      "lib.faq.eclipse_visibility",
      t(
        "Eclipse dates and visibility from the published edition.",
        "प्रकाशित संस्करण की ग्रहण तिथियाँ और दृश्यता।",
      ),
    ),
  };
  const sections: PrintSection[] = [];
  const range = (start: string, end?: string | null) =>
    displayDate(start, lang) + (end ? ` – ${displayDate(end, lang)}` : "");

  // The backend summary is authoritative. The preview fallback only reduces existing
  // API results by the selected page scope and reuses published interpretation data.
  const slow = new Set(["jupiter", "saturn", "rahu", "ketu"]);
  const events =
    scopedEvents ??
    data.events.filter((event) => {
      if (scope.mode === "planet") return event.planet === scope.slug;
      if (scope.mode === "sade-sati") return event.planet === "saturn";
      if (scope.mode === "eclipses") return event.kind === "eclipse";
      if (scope.mode === "sign") return slow.has(event.planet) && event.annual;
      return event.annual;
    });
  const sorted = [...events].sort((a, b) => Date.parse(a.start_utc) - Date.parse(b.start_utc));

  if (scope.mode === "sign" && data.reading) {
    sections.push({
      heading: t("Yearly life areas", "वार्षिक जीवन क्षेत्र"),
      columns: [
        t("Area", "क्षेत्र"),
        t("Outlook", "संकेत"),
        t("Published guidance", "प्रकाशित मार्गदर्शन"),
      ],
      rows: data.reading.annual.map((area) => [
        area.label,
        area.rating_label,
        [area.meaning, area.driver_label, area.driver_meaning].filter(Boolean).join("\n"),
      ]),
    });
    sections.push({
      heading: t("Monthly outlook", "मासिक दृष्टिकोण"),
      columns: [t("Month", "महीना"), t("Life-area ratings", "जीवन क्षेत्रों के संकेत")],
      rows: data.reading.monthly.map((month) => [
        monthName(month.month, lang),
        month.areas.map((area) => `${area.label} — ${area.rating_label}`).join(" · "),
      ]),
    });
  }

  if ((scope.mode === "sign" || scope.mode === "sade-sati") && data.saturn?.length) {
    const index = signs.indexOf(scope.slug as (typeof signs)[number]);
    const allSignPhases = scope.mode === "sade-sati";
    const rows = data.saturn.flatMap((segment) =>
      segment.signs
        .filter((item) => allSignPhases || item.moon_sign_index === index)
        .map((item) => [
          range(segment.start_utc, segment.end_utc),
          item.moon_sign,
          item.phase_label + (item.retrograde_gap ? t(" · Retrograde gap", " · वक्री अंतराल") : ""),
          item.meaning,
        ]),
    );
    sections.push({
      heading: t("Sade Sati and Dhaiya", "साढ़ेसाती और ढैया"),
      columns: [
        t("Date range (IST)", "अवधि (IST)"),
        t("Moon sign", "चंद्र राशि"),
        t("Phase", "अवस्था"),
        t("Guidance", "मार्गदर्शन"),
      ],
      rows,
    });
  }

  sections.push({
    heading: t("Month-by-month activity", "महीनेवार गतिविधि"),
    intro: t(
      "An interval spanning more than one month is counted in each month it overlaps.",
      "एक से अधिक महीनों में चलने वाली अवधि प्रत्येक संबंधित महीने में गिनी गई है।",
    ),
    columns: [t("Month", "महीना"), t("Movement events", "गोचर घटनाएँ")],
    rows: Array.from({ length: 12 }, (_, index) => [
      monthName(index + 1, lang),
      String(eventsInMonth(sorted, year, index + 1).length),
    ]),
  });
  sections.push({
    heading: t("Dated transit timeline", "तिथि अनुसार गोचर"),
    columns: [
      t("Date and time (IST)", "तिथि और समय (IST)"),
      t("Movement", "परिवर्तन"),
      t("Details", "विवरण"),
    ],
    rows: sorted.map((event) => [
      event.date_label + (event.end_label ? ` – ${event.end_label}` : ""),
      event.label,
      event.detail,
    ]),
  });

  // Each range uses exact published station timestamps; if there is only a direct
  // station, the interval reaches backwards to the start of the published year.
  const stations = sorted.filter((event) => event.kind === "station");
  const retrogrades = sorted.filter((event) => event.kind === "retrograde");
  const stationRows = retrogrades.map((event) => [
    event.planet_label,
    range(event.start_utc, event.end_utc),
  ]);
  for (const planetSlug of scopedEvents ? [] : planets) {
    const relevant = stations.filter((event) => event.planet === planetSlug);
    if (!relevant.length) continue;
    const planetLabel = data.planet_labels[planetSlug] ?? planetNames[lang][planetSlug];
    const stationType = (event: GocharEvent) =>
      (event.facts as { station_type?: string }).station_type;
    let start: string | undefined;
    if (stationType(relevant[0]) === "direct")
      start = new Date(Date.UTC(year, 0, 1) - 19_800_000).toISOString();
    for (const station of relevant) {
      if (stationType(station) === "retrograde") start = station.start_utc;
      if (stationType(station) === "direct" && start) {
        stationRows.push([planetLabel, range(start, station.start_utc)]);
        start = undefined;
      }
    }
    if (start)
      stationRows.push([
        planetLabel,
        range(start, new Date(Date.UTC(year + 1, 0, 1) - 19_800_001).toISOString()),
      ]);
  }
  if (stations.length || retrogrades.length) {
    sections.push({
      heading: t("Retrograde and direct calendar", "वक्री और मार्गी पंचांग"),
      intro: t(
        "Ranges are limited to this edition year. The exact retrograde and direct stations are in the dated timeline.",
        "अवधियाँ इस संस्करण के वर्ष तक सीमित हैं। वक्री और मार्गी होने के सटीक समय तिथि सूची में हैं।",
      ),
      columns: [t("Planet", "ग्रह"), t("Retrograde date range (IST)", "वक्री अवधि (IST)")],
      rows: stationRows,
    });
  }

  if (scope.mode === "eclipses") {
    sections.push({
      heading: t("Visibility from reference cities", "संदर्भ शहरों से दृश्यता"),
      intro: t(
        "The reference-city indicators describe geometric visibility, which does not establish national coverage or viewing conditions.",
        "संदर्भ शहरों के संकेत ज्यामितीय दृश्यता बताते हैं, पूरे देश की दृश्यता या देखने की परिस्थितियाँ नहीं।",
      ),
      columns: [t("Eclipse", "ग्रहण"), t("Location", "स्थान"), t("Visibility", "दृश्यता")],
      rows: sorted.flatMap((event) =>
        (event.facts.reference_cities ?? []).map((city) => [
          event.label,
          city.label,
          city.visibility,
        ]),
      ),
    });
  }

  return {
    title: titles[scope.mode],
    intro: introductions[scope.mode],
    sourceNote: copy(
      "ui.gochar.note.method",
      t(
        "Calculations follow the published Vyotish Gochar edition, with all dates in IST.",
        "गणना प्रकाशित व्योतिष गोचर संस्करण के अनुसार है। सभी तिथियाँ भारतीय मानक समय में हैं।",
      ),
    ),
    sections,
  };
}
