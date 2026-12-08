import type { Lang } from "./i18n";
import { canonicalUrl } from "./public-path";

export interface Crumb {
  name: string;
  /** Omit on the current (final) item if no URL is needed, or pass its canonical path. */
  path?: string;
}

/**
 * Schema.org BreadcrumbList helper (AUD-008). Prepends the localized Home root
 * automatically and formats every item URL through canonicalUrl().
 */
export function breadcrumbLd(crumbs: Crumb[], lang: Lang): Record<string, unknown> {
  const home: Crumb = {
    name: lang === "hi" ? "होम" : "Home",
    path: lang === "hi" ? "/hi/" : "/",
  };
  const items = [home, ...crumbs];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      ...(crumb.path ? { item: canonicalUrl(crumb.path) } : {}),
    })),
  };
}
