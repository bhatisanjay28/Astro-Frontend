/**
 * S40 content pins — the SEO explainer copy must stay deep enough and the
 * meta descriptions must never truncate again. Lives in scripts/ like the
 * other bun tests (tsconfig excludes it from astro check). Run:
 * bun test scripts/seo-content.test.ts
 *
 * Two guarantees, checked against the registry as the page actually renders
 * it (the TOOLS array lives inside getStaticPaths in the .astro frontmatter,
 * so it is regex-scanned rather than imported):
 * 1. Every tool slug has an EN and HI explainer of >=120 words (hubs: the
 *    intro sits between 120 and 200 words).
 * 2. description + CALC_TOOL descSuffix stays between 70 and 160 graphemes
 *    AND <=160 UTF-16 code units (Base's shorten() cuts at 160 code units
 *    and appends "…"), and never ends mid-word (trailing hyphen or ellipsis).
 */

import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Lang } from "../src/lib/i18n";
import { CALC_TOOL } from "../src/lib/i18n/calculators";
import { CALCULATOR_SEO } from "../src/lib/i18n/seo";
import { seoWords } from "../src/lib/i18n/seo/types";
import { SEO_HUBS } from "../src/lib/i18n/seo-hubs";
import { SEO_PANCHANG } from "../src/lib/i18n/seo-panchang";

const LANGS: Lang[] = ["en", "hi"];

// --- the tool registry, scanned out of the page's frontmatter ---------------
const src = readFileSync(join(import.meta.dir, "../src/pages/calculators/[tool].astro"), "utf8");
const tools = src
  .split(/\n {6}slug: "/)
  .slice(1)
  .map((chunk) => ({
    slug: chunk.slice(0, chunk.indexOf('"')),
    en: chunk.match(/description:\s*\n?\s*"((?:[^"\\]|\\.)*)"/)?.[1],
    hi: chunk.match(/description_hi:\s*\n?\s*"((?:[^"\\]|\\.)*)"/)?.[1],
  }));

// --- meta description checks ------------------------------------------------
const segmenter = new Intl.Segmenter();
const graphemes = (s: string) => [...segmenter.segment(s)].length;
/** A cut mid-word shows as a trailing hyphen/dash or the "…" Base appends. */
const endsMidWord = (s: string) => /[-–—…]\s*$/.test(s.trimEnd());

test("seo: the registry scan found every tool entry", () => {
  expect(tools.length).toBe(23);
  for (const tool of tools) {
    expect(tool.slug.length).toBeGreaterThan(0);
    expect(tool.en, `${tool.slug}: EN description missing`).toBeTruthy();
    expect(tool.hi, `${tool.slug}: HI description missing`).toBeTruthy();
  }
});

for (const lang of LANGS) {
  const key = lang === "en" ? ("en" as const) : ("hi" as const);
  test(`seo: ${lang} meta description is 70–160 graphemes and ends clean for every tool`, () => {
    for (const tool of tools) {
      const desc = tool[key];
      expect(desc, `${tool.slug}: ${lang} description missing`).toBeTruthy();
      const full = desc + CALC_TOOL[lang].descSuffix;
      const label = `${tool.slug} (${lang})`;
      expect(graphemes(full), `${label}: under 70 graphemes`).toBeGreaterThanOrEqual(70);
      expect(graphemes(full), `${label}: over 160 graphemes`).toBeLessThanOrEqual(160);
      expect(full.length, `${label}: over 160 code units (Base would add "…")`).toBeLessThanOrEqual(
        160,
      );
      expect(endsMidWord(full), `${label}: ends mid-word`).toBe(false);
      expect(endsMidWord(desc), `${label}: description itself ends mid-word`).toBe(false);
    }
  });
}

// --- calculator explainer copy ----------------------------------------------
test("seo: every tool slug has an explainer, and only those", () => {
  expect(Object.keys(CALCULATOR_SEO).sort()).toEqual(tools.map((t) => t.slug).sort());
});

for (const lang of LANGS) {
  test(`seo: ${lang} calculator explainer >=120 words for every tool`, () => {
    for (const tool of tools) {
      const doc = CALCULATOR_SEO[tool.slug]?.[lang];
      expect(doc, `${tool.slug}: no ${lang} explainer`).toBeTruthy();
      expect(
        seoWords(doc),
        `${tool.slug} (${lang}): explainer under 120 words`,
      ).toBeGreaterThanOrEqual(120);
    }
  });
}

// --- hub intros (120–200 words) ---------------------------------------------
const HUB_IDS = ["horoscope", "muhurat", "astrology", "calculators"] as const;

for (const hub of HUB_IDS) {
  for (const lang of LANGS) {
    test(`seo: ${hub} hub intro ${lang} is 120–200 words`, () => {
      const doc = SEO_HUBS[hub][lang];
      const words = seoWords(doc);
      expect(words, `${hub} (${lang}): intro under 120 words`).toBeGreaterThanOrEqual(120);
      expect(words, `${hub} (${lang}): intro over 200 words`).toBeLessThanOrEqual(200);
    });
  }
}

// --- panchang explainer (>=120 words, city inserted) -------------------------
for (const lang of LANGS) {
  test(`seo: ${lang} panchang explainer >=120 words with a city name`, () => {
    const t = SEO_PANCHANG[lang];
    const words = seoWords({ heading: t.heading, paras: [t.intro("Jaipur")], qa: t.qa });
    expect(words, `panchang (${lang}): explainer under 120 words`).toBeGreaterThanOrEqual(120);
    expect(t.intro("Jaipur").includes("Jaipur")).toBe(true);
    expect(t.intro("Pune").includes("Pune")).toBe(true);
  });
}
