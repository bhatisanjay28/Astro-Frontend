import names from "./site-icon-names.json";

const siteIcons = new Set(names);

/** Public pages must stay inside the site Material Symbols subset (AUD-013):
 * known icons render verbatim and unknown CMS icons fall back in-subset so
 * public pages never pull the 1.14 MB full font face. */
export function siteIcon(name: string | null | undefined, fallback = "auto_awesome"): string {
  const trimmed = name?.trim();
  return trimmed && siteIcons.has(trimmed) ? trimmed : fallback;
}
