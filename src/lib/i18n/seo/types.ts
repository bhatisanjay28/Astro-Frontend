/**
 * S40 — shared shapes for the SEO explainer copy. Calculator and panchang
 * blocks use question-style h3 sections (story AC-1); hub intros are plain
 * paragraphs under the page h1 (AC-4). `seoWords` counts words the way the
 * story measures them: whitespace-split (scripts/seo-content.test.ts).
 */

/** One question-style subsection: an h3 question plus its answer paragraphs. */
export interface SeoSection {
  q: string;
  a: string[];
}

/** A full explainer block: h2 heading, intro paragraphs, then h3 sections. */
export interface SeoBlock {
  heading: string;
  paras: string[];
  qa: SeoSection[];
}

/** Anything renderable by the seo components: blocks always, qa optional. */
export interface SeoDoc {
  heading: string;
  paras: string[];
  qa?: SeoSection[];
}

/** Whitespace-split word count across the whole doc (headings included). */
export function seoWords(doc: SeoDoc): number {
  const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
  let n = words(doc.heading) + doc.paras.reduce((sum, p) => sum + words(p), 0);
  for (const section of doc.qa ?? []) {
    n += words(section.q) + section.a.reduce((sum, p) => sum + words(p), 0);
  }
  return n;
}
