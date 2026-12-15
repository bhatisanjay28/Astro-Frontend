/**
 * S40 — barrel for the calculator SEO copy and the small seo-owned UI
 * strings. CALCULATOR_SEO merges the four per-group dictionaries into one
 * slug-keyed lookup for the explainer component.
 */
import type { Lang } from "../../i18n";
import { ANALYSIS_SEO } from "./analysis";
import { FUN_SEO } from "./fun";
import { NUMEROLOGY_SEO } from "./numerology";
import type { SeoBlock } from "./types";
import { VEDIC_SEO } from "./vedic";

export type { SeoBlock, SeoDoc, SeoSection } from "./types";
export { seoWords } from "./types";

/** All 23 calculator explainer blocks, keyed by tool slug then language. */
export const CALCULATOR_SEO: Record<string, Record<Lang, SeoBlock>> = {
  ...VEDIC_SEO,
  ...ANALYSIS_SEO,
  ...NUMEROLOGY_SEO,
  ...FUN_SEO,
};

/**
 * UI strings for markup the seo components render. The breadcrumb aria label
 * was hard-coded English on /hi calculator pages (AUD-011); "पृष्ठ मार्ग" is
 * the same term the learn and panchang-city dictionaries already use.
 */
export const SEO_UI = {
  crumbAria: { en: "Breadcrumb", hi: "पृष्ठ मार्ग" },
} as const;
