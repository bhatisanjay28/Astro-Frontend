/**
 * Compatibility result renderer — Epic ZC S-ZC-3.
 * Emits the pair-result structure into [data-zc-result]; styles live in the
 * `is:global` block of pages/compatibility/[sign1]/[sign2].astro keyed off
 * [data-zc-result] (JS-injected nodes never match Astro scoped CSS — the
 * established root-cause fix for "alignment" bugs).
 *
 * Pair readings and the score breakdown come from the API.
 */
import type { Lang } from "../lib/i18n";
import { calcTr } from "../lib/i18n/calc-render";
import { COMPATIBILITY, ZC_METHOD } from "../lib/i18n/compatibility";

type CategoryKey = keyof (typeof ZC_METHOD)["en"]["categories"];

export interface ZcPairPayload {
  pair: string;
  language?: Lang;
  requested: { sign1: string; sign2: string };
  facts: {
    aspect: string;
    degrees: number;
    element_pair: string;
    modality_pair: string;
    polarity_pair: string;
    rulers: string;
    ruler_note: string;
    shared_ruler: { planet: string; disputed: boolean } | null;
  };
  overall: { score: number; band: string; band_note: string; verdict: string };
  score_factors?: {
    aspect_base: number;
    element_relation: keyof (typeof ZC_METHOD)["en"]["elements"];
    element_points: number;
    ruler_points: number;
  };
  categories: Array<{ key: string; label: string; score: number; explanation: string }>;
  tips: string[];
  disclaimer: string;
  method_note: string;
}

export function esc(s: unknown): string {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (ch) => {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch] as string;
  });
}

function chip(label: string, value: string): string {
  return `<span class="zc-chip"><span class="zc-chip-label">${esc(label)}</span> ${esc(value)}</span>`;
}

const HINDI_FACTS: Record<string, string> = {
  conjunction: "युति",
  semisextile: "अर्ध-षडंश",
  sextile: "षडंश",
  square: "वर्ग",
  trine: "त्रिकोण",
  quincunx: "क्विनकंक्स",
  opposition: "आमने-सामने",
  Fire: "अग्नि",
  Earth: "पृथ्वी",
  Air: "वायु",
  Water: "जल",
  Cardinal: "चर",
  Fixed: "स्थिर",
  Mutable: "द्विस्वभाव",
  Yang: "यांग",
  Yin: "यिन",
};

function factChips(facts: ZcPairPayload["facts"], lang: Lang): string {
  const translate = (value: string) => HINDI_FACTS[value] ?? calcTr(value, lang);
  const fact = (value: string, separator: string) =>
    lang === "hi" ? value.split(separator).map(translate).join(separator) : value;
  // Raw values — chip() escapes once; do NOT pre-escape (double-escape bug).
  let html = chip(calcTr("Aspect", lang), `${fact(facts.aspect, " × ")} · ${facts.degrees}°`);
  html += chip(calcTr("Elements", lang), fact(facts.element_pair, " × "));
  html += chip(calcTr("Modes", lang), fact(facts.modality_pair, " × "));
  html += chip(calcTr("Polarity", lang), fact(facts.polarity_pair, " × "));
  html += chip(calcTr("Rulers", lang), fact(facts.rulers, " / "));
  if (facts.shared_ruler) {
    const disputed = facts.shared_ruler.disputed
      ? calcTr(" (traditional — disputed by modern astrologers)", lang)
      : "";
    html += chip(
      calcTr("Shared ruler", lang),
      `${calcTr(facts.shared_ruler.planet, lang)}${disputed}`,
    );
  }
  return html;
}

function categoryCard(
  cat: ZcPairPayload["categories"][number],
  lang: Lang,
  readingLang: Lang,
): string {
  const label = ZC_METHOD[lang].categories[cat.key as CategoryKey] ?? cat.label;
  return `
    <div class="zc-cat">
      <div class="zc-cat-head">
        <h3>${esc(label)}</h3>
      </div>
      <p class="zc-cat-text" lang="${readingLang}">${esc(cat.explanation)}</p>
    </div>`;
}

function scoreReasons(payload: ZcPairPayload, lang: Lang): string {
  const factors = payload.score_factors;
  if (!factors) return "";
  const t = ZC_METHOD[lang];
  const aspect = lang === "hi" ? HINDI_FACTS[payload.facts.aspect] : payload.facts.aspect;
  const signed = (points: number) => (points > 0 ? `+${points}` : String(points));
  return `
    <h2 class="zc-section-title">${esc(t.why)}</h2>
    <ul class="zc-score-factors">
      <li>${esc(t.angle)} (${esc(aspect)}, ${esc(payload.facts.degrees)}°) · ${esc(factors.aspect_base)}</li>
      <li>${esc(t.elements[factors.element_relation])} · ${esc(signed(factors.element_points))}</li>
      ${factors.ruler_points === 0 ? "" : `<li>${esc(t.rulers)} · ${esc(signed(factors.ruler_points))}</li>`}
    </ul>`;
}

/** Renders the full success payload. Returns the HTML string. */
export function renderPairResult(payload: ZcPairPayload, lang: Lang): string {
  const ov = payload.overall;
  const t = ZC_METHOD[lang];
  const readingLang = payload.language === "hi" ? "hi" : "en";
  const html = `
    <div class="zc-overall">
      <div class="zc-score-block">
        <span class="zc-score-value">${esc(ov.score)}</span><span class="zc-score-range">/ 95</span>
      </div>
      <div class="zc-overall-copy">
        <p class="zc-eyebrow">${esc(calcTr("Vyotish’s editorial score", lang))}</p>
        <p class="zc-band-line"><span class="zc-band-chip">${esc(calcTr(ov.band, lang))}</span></p>
        ${lang !== readingLang && t.englishReading ? `<p class="zc-band-note">${esc(t.englishReading)}</p>` : ""}
        <p class="zc-verdict" lang="${readingLang}">${esc(ov.verdict)}</p>
        <p class="zc-band-note" lang="${readingLang}">${esc(ov.band_note)}</p>
      </div>
    </div>
    ${scoreReasons(payload, lang)}
    <div class="zc-facts">${factChips(payload.facts, lang)}</div>
    ${payload.facts.ruler_note ? `<p class="zc-ruler-note" lang="${readingLang}">${esc(payload.facts.ruler_note)}</p>` : ""}
    <h2 class="zc-section-title">${esc(calcTr("How the two signs compare", lang))}</h2>
    <div class="zc-cats">${payload.categories.map((cat) => categoryCard(cat, lang, readingLang)).join("")}</div>
    <h2 class="zc-section-title">${esc(calcTr("Relationship tips for this pairing", lang))}</h2>
    <ul class="zc-tips" lang="${readingLang}">${payload.tips.map((tip) => `<li>${esc(tip)}</li>`).join("")}</ul>
    <div class="zc-note-strip">
      <details class="zc-method">
        <summary>${esc(t.summary)}</summary>
        <p>${esc(t.detail)}</p>
      </details>
      <p class="zc-disclaimer">${esc(t.limit)}</p>
      <a class="zc-matching-link" href="${lang === "hi" ? "/hi/matching/" : "/matching/"}">${esc(COMPATIBILITY[lang].vedicBtn)}</a>
    </div>`;
  return html;
}
