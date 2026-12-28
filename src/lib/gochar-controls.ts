import {
  displayDate,
  editionPath,
  eventsInMonth,
  type GocharData,
  type GocharEvent,
  type GocharMode,
  monthName,
  planetNames,
  planets,
  signNames,
  signs,
} from "./gochar";
import type { Lang } from "./i18n";

export const calendarTypes = ["major", "retrograde", "eclipses", "nakshatra", "all"] as const;
export const timelineKinds = [
  "sign_ingress",
  "nakshatra_ingress",
  "station",
  "combustion",
  "eclipse",
] as const;
export type GocharScope = "all" | "planet" | "sign" | "sade-sati" | "eclipses";
export const scopeFor = (mode: GocharMode): GocharScope =>
  mode === "year" || mode === "print" ? "all" : mode;
export function yearStart(year: number) {
  return new Date(Date.UTC(year, 0, 1) - 19_800_000).toISOString();
}
export function yearEnd(year: number) {
  return yearStart(year + 1);
}
export function selectedMonth(params: URLSearchParams, fallback = 0) {
  const raw = params.get("month");
  return raw !== null && /^(?:[0-9]|1[0-2])$/.test(raw) ? Number(raw) : fallback;
}
export function istMonth(now = new Date()) {
  return new Date(now.getTime() + 19_800_000).getUTCMonth() + 1;
}
export function istYear(now = new Date()) {
  return new Date(now.getTime() + 19_800_000).getUTCFullYear();
}
export function periodInMonth(start: string, end: string | null, year: number, month: number) {
  if (!month) return true;
  const left = Date.UTC(year, month - 1, 1) - 19_800_000;
  const right = Date.UTC(year, month, 1) - 19_800_000;
  return Date.parse(start) < right && (end ? Date.parse(end) > left : Date.parse(start) >= left);
}
export function monthHref(url: URL, month: number, anchor = "timeline") {
  const params = new URLSearchParams(url.search);
  params.set("month", String(month));
  return url.pathname + "?" + params.toString() + "#" + anchor;
}
export function filterTimeline(events: GocharEvent[], planet: string, kind: string) {
  return events.filter(
    (event) => (!planet || event.planet === planet) && (!kind || event.kind === kind),
  );
}
export function monthCounts(events: GocharEvent[], year: number) {
  return Array.from({ length: 12 }, (_, i) => eventsInMonth(events, year, i + 1).length);
}
export function scopeQuery(scope: GocharScope, slug?: string) {
  const query = new URLSearchParams({ scope });
  if (scope === "planet" && slug && planets.some((p) => p === slug)) query.set("planet", slug);
  if (scope === "sign" && slug && signs.some((s) => s === slug)) query.set("sign", slug);
  return query;
}
export function printHref(lang: Lang, year: number, scope: GocharScope, slug?: string) {
  const query = new URLSearchParams({ scope });
  if (slug && (scope === "planet" || scope === "sign")) query.set("slug", slug);
  return editionPath(lang, year, "print") + "?" + query.toString();
}
export function scopeLabel(lang: Lang, year: number, scope: GocharScope, slug?: string) {
  const hi = lang === "hi";
  if (scope === "planet" && slug)
    return hi ? planetNames[lang][slug] + " " + year : planetNames[lang][slug] + " " + year;
  if (scope === "sign" && slug)
    return hi
      ? signNames[lang][slug] + " की " + year + " की चंद्र राशि"
      : signNames[lang][slug] + " Moon sign " + year;
  if (scope === "sade-sati") return hi ? "शनि चक्र " + year : "Saturn cycles " + year;
  if (scope === "eclipses") return hi ? "ग्रहण " + year : "Eclipses " + year;
  return hi ? "पूरा वर्ष " + year : "Full year " + year;
}
export function eclipseVisibility(event: GocharEvent, lang: Lang) {
  const cities = event.facts.reference_cities ?? [];
  const count = cities.filter((city) => city.visible).length;
  const hi = lang === "hi";
  if (!cities.length) return hi ? "स्थानीय दृश्यता उपलब्ध नहीं" : "Local visibility unavailable";
  if (!count)
    return hi ? "जाँचे गए भारतीय शहरों में दृश्यता नहीं" : "Not visible from sampled Indian cities";
  if (count === cities.length)
    return hi
      ? "सभी जाँचे गए भारतीय शहरों में दृश्यता संभव"
      : "Visibility possible in all sampled Indian cities";
  return hi
    ? "कुछ जाँचे गए भारतीय शहरों में दृश्यता संभव"
    : "Visibility possible in some sampled Indian cities";
}
export function retrogradeRanges(data: GocharData, slug?: string) {
  const states =
    data.initial_states ?? (slug && data.initial_state ? { [slug]: data.initial_state } : {});
  const result: Array<{
    planet: string;
    start: string;
    end: string;
    clippedStart: boolean;
    clippedEnd: boolean;
  }> = [];
  for (const planet of slug ? [slug] : planets) {
    const state = states[planet];
    const stations = data.events
      .filter((e) => e.planet === planet && e.kind === "station")
      .sort((a, b) => Date.parse(a.start_utc) - Date.parse(b.start_utc));
    let start: string | null = state?.retrograde ? yearStart(data.year) : null;
    for (const event of stations) {
      if (event.facts.station_type === "retrograde") start = event.start_utc;
      if (event.facts.station_type === "direct" && start) {
        result.push({
          planet,
          start,
          end: event.start_utc,
          clippedStart: start === yearStart(data.year),
          clippedEnd: false,
        });
        start = null;
      }
    }
    if (start)
      result.push({
        planet,
        start,
        end: yearEnd(data.year),
        clippedStart: start === yearStart(data.year),
        clippedEnd: true,
      });
  }
  return result;
}
export function dateRange(start: string, end: string, lang: Lang) {
  return displayDate(start, lang) + " – " + displayDate(end, lang) + " IST";
}
export function localizedMonth(month: number, lang: Lang) {
  return month ? monthName(month, lang) : lang === "hi" ? "सभी महीने" : "All months";
}
