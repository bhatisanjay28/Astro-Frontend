import type { ChartStyle } from "./kundli-chart";

export type Division = "D1" | "D3" | "D7" | "D9" | "D10" | "D12";
type Varga = Exclude<Division, "D1">;
type PanchangLimb = "tithi" | "nakshatra" | "yoga" | "karana" | "vara";

export interface DashaPeriod {
  lord: string;
  start: string;
  end: string;
  years: number;
  antardashas?: DashaPeriod[];
  pratyantardashas?: DashaPeriod[];
}

interface Graha {
  id: string;
  planet: string;
  lon: number;
  sign: string;
  signIndex: number;
  nakshatra: string;
  pada: number;
  retrograde: boolean;
  combustion?: { combust: boolean; separation_deg: number; orb_deg: number } | null;
}

export interface KundliData {
  birth: { date: string; time: string; timezone: string; datetime_utc: string };
  lagna: { sign: string; signIndex: number; nakshatra: string; pada: number };
  grahas: Graha[];
  divisionals: Record<string, Record<Varga, number>>;
  birth_panchang?: Record<PanchangLimb, { name: string } | null>;
  dasha: {
    moon_nakshatra_lord: string;
    balance_at_birth_years: number;
    mahadashas: DashaPeriod[];
    current: { mahadasha_lord: string; antardasha_lord: string } | null;
  };
  manglik: {
    is_manglik: boolean;
    cancelled: boolean;
    mars_houses: { lagna: number; moon: number; venus: number };
  };
  kaal_sarp: { present: boolean; type: string | null };
  sade_sati: {
    in_sade_sati: boolean;
    retrograde_gap?: boolean;
    phase: number | null;
    saturn_sign: string;
    moon_sign: string;
    current: { start: string; end: string } | null;
    next: { start: string; end: string } | null;
  };
  engine_version: string;
}

export type KundliBirth = {
  date: string;
  time: string;
  lat: number;
  lng: number;
  tz: string;
  time_disambiguation?: string;
};

export type KundliResponse = {
  data?: KundliData;
  meta?: { combustion_orbs?: Record<string, [number, number]> };
  error?: { details?: { reason?: "ambiguous_time" | "nonexistent_time" } };
};

export function readKundliBirth(form: HTMLFormElement): KundliBirth | null {
  const fields = new FormData(form);
  const [lat, lng, tz] = String(fields.get("city") || "").split(",");
  if (!lat || !lng || !tz || !Number.isFinite(Number(lat)) || !Number.isFinite(Number(lng)))
    return null;
  const occurrence = fields.get("time_disambiguation");
  return {
    date: String(fields.get("date") || ""),
    time: String(fields.get("time") || ""),
    lat: Number(lat),
    lng: Number(lng),
    tz,
    ...(occurrence ? { time_disambiguation: String(occurrence) } : {}),
  };
}

export async function requestKundli(api: string, lang: string, birth: KundliBirth, full = false) {
  const query = new URLSearchParams({ lang });
  if (full) query.set("report", "full");
  const response = await fetch(`${api}/api/v1/kundli?${query}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(birth),
    cache: "no-store",
  });
  const result = (await response.json()) as KundliResponse;
  return response.ok ? result : { error: result.error };
}

export function chartStyle(value: string): ChartStyle {
  return value === "east" || value === "south" ? value : "north";
}
