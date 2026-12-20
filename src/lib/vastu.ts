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
