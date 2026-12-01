import { API_BASE } from "./content";
import type { Lang } from "./i18n";
import { HOME } from "./i18n/home";

export interface PanchangPlace {
  lat: number;
  lng: number;
  tz: string;
  label: string;
}

const LIMBS = ["tithi", "nakshatra", "yoga", "karana"] as const;
type LimbKey = (typeof LIMBS)[number];
type Named = { name: string; name_hi?: string };
type Window = Named & { end: string };
type Segment = { start: string; end: string };

interface Panchang {
  date: string;
  timezone: string;
  vaar: Named;
  active: Record<LimbKey, { window: Window | null; next: Named | null }>;
  vedic_day: { sunrise: string; sunset: string };
  rahu_kaal: Segment;
  abhijit: Segment;
  hindu_month: { purnimanta: Named; adhika: boolean };
  samvat: { vikram: number };
}

const WEEKDAYS = [
  "Ravivara",
  "Somavara",
  "Mangalavara",
  "Budhavara",
  "Guruvara",
  "Shukravara",
  "Shanivara",
];

export function defaultPanchangPlace(lang: Lang): PanchangPlace {
  return { lat: 28.6139, lng: 77.209, tz: "Asia/Kolkata", label: HOME[lang].panchangDefaultCity };
}

export async function loadHomePanchang(
  place: PanchangPlace,
  day: "today" | "tomorrow",
  lang: Lang,
  controller = new AbortController(),
) {
  const dateParts = new Intl.DateTimeFormat("en", {
    timeZone: place.tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: string) => dateParts.find((entry) => entry.type === type)?.value;
  const calendarDay = new Date(`${part("year")}-${part("month")}-${part("day")}T00:00:00Z`);
  if (day === "tomorrow") calendarDay.setUTCDate(calendarDay.getUTCDate() + 1);
  const date = calendarDay.toISOString().slice(0, 10);
  const url = new URL("/api/v1/panchang", API_BASE);
  url.search = new URLSearchParams({
    lat: String(place.lat),
    lng: String(place.lng),
    tz: place.tz,
    date,
  }).toString();

  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`Panchang API returned ${response.status}`);
    const { data } = (await response.json()) as { data?: Panchang };
    if (
      data?.date !== date ||
      data.timezone !== place.tz ||
      !Number.isFinite(data.samvat?.vikram)
    ) {
      throw new Error("Invalid Panchang response");
    }
    const locale = lang === "hi" ? "hi-IN" : "en-IN";
    const t = HOME[lang];
    const clock = new Intl.DateTimeFormat(locale, {
      timeZone: place.tz,
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    const time = (iso: string) => clock.format(new Date(iso));
    const name = (value: Named) => {
      const label = (lang === "hi" && value.name_hi) || value.name;
      if (typeof label !== "string" || !label.trim()) {
        throw new Error("Panchang response is missing a name");
      }
      return label;
    };
    const segment = ({ start, end }: Segment) => `${time(start)} - ${time(end)}`;
    const limbs: Record<string, { name: string; upto: string; followed: string }> = {
      vaar: {
        name: name(data.vaar),
        upto: t.weekdays[WEEKDAYS.indexOf(data.vaar.name)] ?? "",
        followed: t.rulingPre + data.vaar.name.replace("vara", ""),
      },
    };
    for (const key of LIMBS) {
      const { window, next } = data.active[key];
      limbs[key] = {
        name: window ? name(window) : "—",
        upto: window ? t.uptoPre + time(window.end) + t.uptoSuf : "",
        followed: next ? t.followedPre + name(next).replace(/^(Shukla|Krishna) /, "") : "",
      };
    }
    const month =
      name(data.hindu_month.purnimanta) + (data.hindu_month.adhika ? ` ${t.adhika}` : "");
    const dateLabel = new Intl.DateTimeFormat(locale, {
      timeZone: "UTC",
      dateStyle: "medium",
    }).format(calendarDay);

    return {
      label: `${place.label} · ${dateLabel}`,
      limbs,
      times: {
        sun: `${time(data.vedic_day.sunrise)} • ${time(data.vedic_day.sunset)}`,
        rahu: segment(data.rahu_kaal),
        abhijit: segment(data.abhijit),
        samvat: `${month} • ${t.vikram} ${data.samvat.vikram}`,
      },
    };
  } finally {
    clearTimeout(timeout);
  }
}
