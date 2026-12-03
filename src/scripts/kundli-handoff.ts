import type { ChartStyle } from "./kundli-chart";
import type { KundliBirth } from "./kundli-request";

const HANDOFF_KEY = "vyotish.kundli.handoff";
const HANDOFF_TTL_MS = 60_000;

interface KundliHandoff {
  birth: KundliBirth;
  placeLabel: string;
  style: ChartStyle;
}

export function saveKundliHandoff(input: KundliHandoff) {
  try {
    sessionStorage.setItem(
      HANDOFF_KEY,
      JSON.stringify({ ...input, expiresAt: Date.now() + HANDOFF_TTL_MS }),
    );
  } catch {
    // The link still opens the standard form when tab storage is unavailable.
  }
}

export function takeKundliHandoff(): KundliHandoff | null {
  try {
    const raw = sessionStorage.getItem(HANDOFF_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(HANDOFF_KEY);
    const handoff = JSON.parse(raw) as (KundliHandoff & { expiresAt: number }) | null;
    const birth = handoff?.birth;
    if (
      !handoff ||
      !Number.isFinite(handoff.expiresAt) ||
      handoff.expiresAt < Date.now() ||
      typeof handoff.placeLabel !== "string" ||
      !birth ||
      typeof birth.date !== "string" ||
      typeof birth.time !== "string" ||
      !Number.isFinite(birth.lat) ||
      !Number.isFinite(birth.lng) ||
      typeof birth.tz !== "string"
    ) {
      return null;
    }
    return handoff;
  } catch {
    return null;
  }
}
