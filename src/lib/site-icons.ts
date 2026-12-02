import names from "./site-icon-names.json";

const siteIcons = new Set(names);

/** CMS authors may select icons that have not been seen at build time. */
export function fullIconClass(name: string): string | undefined {
  return siteIcons.has(name) ? undefined : "material-symbols-full";
}
