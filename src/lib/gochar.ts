import { API_BASE } from "./content";
import type { Lang } from "./i18n";

export const planets = [
  "sun",
  "moon",
  "mars",
  "mercury",
  "jupiter",
  "venus",
  "saturn",
  "rahu",
  "ketu",
] as const;
export const signs = [
  "aries",
  "taurus",
  "gemini",
  "cancer",
  "leo",
  "virgo",
  "libra",
  "scorpio",
  "sagittarius",
  "capricorn",
  "aquarius",
  "pisces",
] as const;
export const planetNames: Record<Lang, Record<string, string>> = {
  en: {
    sun: "Sun",
    moon: "Moon",
    mars: "Mars",
    mercury: "Mercury",
    jupiter: "Jupiter",
    venus: "Venus",
    saturn: "Saturn",
    rahu: "Rahu",
    ketu: "Ketu",
  },
  hi: {
    sun: "सूर्य",
    moon: "चंद्र",
    mars: "मंगल",
    mercury: "बुध",
    jupiter: "गुरु",
    venus: "शुक्र",
    saturn: "शनि",
    rahu: "राहु",
    ketu: "केतु",
  },
};
export const signNames: Record<Lang, Record<string, string>> = {
  en: Object.fromEntries(signs.map((sign) => [sign, sign.charAt(0).toUpperCase() + sign.slice(1)])),
  hi: Object.fromEntries(
    signs.map((sign, i) => [
      sign,
      ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुम्भ", "मीन"][i]!,
    ]),
  ),
};
export interface GocharEvent {
  id: string;
  kind: string;
  planet: string;
  annual: boolean;
  start_utc: string;
  end_utc: string | null;
  start_ist: string;
  end_ist: string | null;
  date_label: string;
  end_label: string | null;
  label: string;
  detail: string;
  planet_label: string;
  facts: {
    clipped_start?: boolean;
    from_index?: number;
    to_index?: number;
    direction?: string;
    station_type?: string;
    global_kind?: string;
    eclipse?: string;
    reference_cities?: Array<{
      city: string;
      label: string;
      visible: boolean;
      visibility: string;
      peak_utc?: string;
      partial_begin_utc?: string;
      partial_end_utc?: string;
    }>;
    penumbral_begin_utc?: string;
    penumbral_end_utc?: string;
    partial_begin_utc?: string;
    partial_end_utc?: string;
    total_begin_utc?: string;
    total_end_utc?: string;
  };
}
export interface ReadingArea {
  key: string;
  label: string;
  rating: string;
  rating_label: string;
  meaning: string;
  driver_label?: string;
  driver_meaning?: string;
}
export interface Reading {
  sign: string;
  label: string;
  annual: ReadingArea[];
  monthly: Array<{ month: number; areas: ReadingArea[] }>;
  periods: Array<{
    start_utc: string;
    end_utc: string;
    positions: Array<[string, number, string, boolean]>;
  }>;
}
export interface SaturnSegment {
  start_utc: string;
  end_utc: string;
  saturn_sign: string;
  signs: Array<{
    moon_sign_index: number;
    moon_sign: string;
    sade_sati: boolean;
    dhaiya: boolean;
    retrograde_gap: boolean;
    phase: string;
    phase_label: string;
    meaning: string;
  }>;
}
export interface GocharData {
  year: number;
  lang: Lang;
  revision: string;
  edition: { year: number; is_fallback: boolean; archive: boolean };
  publishedYears: number[];
  events: GocharEvent[];
  copy: Record<string, string>;
  edition_copy: Record<string, string>;
  planet_labels: Record<string, string>;
  sign_labels: Record<string, string>;
  reading?: Reading;
  saturn?: SaturnSegment[];
  initial_state?: { sign_index: number; retrograde: boolean };
  initial_states?: Record<string, { sign_index: number; retrograde: boolean }>;
  sign_effects?: Array<{
    sign: string;
    periods: Array<{
      start_utc: string;
      end_utc: string;
      house: number;
      quality: string;
      retrograde: boolean;
    }>;
  }>;
}
export interface EditionList {
  year: number | null;
  targetYear: number;
  isFallback: boolean;
  publishedYears: number[];
  editions: Array<{ year: number; revision: string; updatedAt: string; isArchive: boolean }>;
}
export type GocharMode = "year" | "planet" | "sign" | "sade-sati" | "eclipses" | "print";
export async function loadGocharPage(
  mode: GocharMode,
  year: string | undefined,
  slug: string | undefined,
  lang: Lang,
  response: { status?: number; headers: Headers },
  pageMonth?: number,
  compact = true,
) {
  const valid =
    /^\d{4}$/.test(year ?? "") &&
    (mode !== "planet" || planets.some((p) => p === slug)) &&
    (mode !== "sign" || signs.some((s) => s === slug));
  const suffix =
    mode === "planet"
      ? `/planets/${slug}`
      : mode === "sign"
        ? `/moon-signs/${slug}`
        : mode === "sade-sati" || mode === "eclipses"
          ? `/${mode}`
          : "";
  const result = valid
    ? await fetchGochar<GocharData>(
        `editions/${year}${suffix}${compact ? "?view=compact" + (pageMonth === undefined ? "" : "&page_month=" + pageMonth) : ""}`,
        lang,
      )
    : { data: null, status: 404 };
  if (
    result.data &&
    (!Array.isArray(result.data.events) ||
      !result.data.copy ||
      !result.data.edition ||
      !result.data.revision)
  ) {
    response.status = 503;
    response.headers.set("Cache-Control", "no-store");
    return { data: null, status: 503 };
  }
  if (!result.data) response.status = result.status === 400 || result.status === 404 ? 404 : 503;
  response.headers.set(
    "Cache-Control",
    result.data ? "public, max-age=0, s-maxage=60" : "no-store",
  );
  return result;
}
export async function fetchGochar<T>(
  suffix: string,
  lang: Lang,
): Promise<{ data: T | null; status: number }> {
  try {
    const res = await fetch(
      API_BASE + "/api/v1/transit/" + suffix + (suffix.includes("?") ? "&" : "?") + "lang=" + lang,
      { signal: AbortSignal.timeout(10000) },
    );
    if (!res.ok) return { data: null, status: res.status };
    const result = (await res.json()) as { data: T };
    return { data: result.data ?? null, status: result.data ? 200 : 503 };
  } catch {
    return { data: null, status: 503 };
  }
}
export async function fetchEditions() {
  const result = await fetchGochar<EditionList>("editions", "en");
  if (!result.data) return result;
  if (!Array.isArray(result.data.editions) || !Array.isArray(result.data.publishedYears))
    return { data: null, status: 503 };
  if (result.data.year !== null && !result.data.editions.some((e) => e.year === result.data?.year))
    return { data: null, status: 503 };
  return result;
}
export function editionPath(lang: Lang, year?: number, suffix = "") {
  return (
    (lang === "hi" ? "/hi" : "") +
    "/gochar/" +
    (year === undefined ? "" : year + "/" + (suffix ? suffix.replace(/^\/+|\/+$/g, "") + "/" : ""))
  );
}
const dateFormats = {
  en: new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }),
  hi: new Intl.DateTimeFormat("hi-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }),
};
const monthFormats = {
  en: new Intl.DateTimeFormat("en-IN", { month: "long", timeZone: "UTC" }),
  hi: new Intl.DateTimeFormat("hi-IN", { month: "long", timeZone: "UTC" }),
};
export function displayDate(utc: string, lang: Lang) {
  return dateFormats[lang].format(new Date(utc));
}
export function monthName(month: number, lang: Lang) {
  return monthFormats[lang].format(new Date(Date.UTC(2027, month - 1, 1)));
}
export function eventsInMonth(events: GocharEvent[], year: number, month: number) {
  if (!month) return events;
  const start = Date.UTC(year, month - 1, 1) - 19_800_000,
    end = Date.UTC(year, month, 1) - 19_800_000;
  return events.filter(
    (e) =>
      Date.parse(e.start_utc) < end &&
      (e.end_utc ? Date.parse(e.end_utc) > start : Date.parse(e.start_utc) >= start),
  );
}
