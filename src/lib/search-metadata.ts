/**
 * Search-result metadata (S35). A title keeps its brand suffix and is cut
 * only at a clean boundary; nothing is ever cut inside a word and no
 * ellipsis is added. Lengths are counted in graphemes (user-perceived
 * characters), so a Devanagari conjunct or vowel sign counts as one.
 */
const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });

export const TITLE_LIMIT = 60;
export const DESCRIPTION_LIMIT = 160;
/** Shortest description that is still a usable search snippet. */
export const DESCRIPTION_MIN = 70;

const count = (text: string): number => [...graphemes.segment(text)].length;
/** Length in user-perceived characters — the unit of every limit here. */
export const graphemeCount = count;
const collapse = (text: string): string => text.trim().replace(/\s+/gu, " ");

/** The first `limit` graphemes — never splits one. */
function head(text: string, limit: number): string {
  return [...graphemes.segment(text)]
    .slice(0, limit)
    .map((g) => g.segment)
    .join("");
}

const SEPARATOR = String.raw`\s+(?:\||—|–|-)\s+`;
const QUALIFIER = "Blog|Learn|Poojan|Consultations|ब्लॉग|परामर्श|पूजन|सीखें";
/** Brand at the end of a title: "| Vyotish", "— Vyotish Learn", "| व्योतिष पूजन". */
const QUALIFIER_GROUP = `(?:\\s+(?:${QUALIFIER}))?`;
const BRAND_SUFFIX = new RegExp(
  `${SEPARATOR}(Vyotish${QUALIFIER_GROUP}|व्योतिष${QUALIFIER_GROUP})$`,
  "iu",
);
const SEPARATOR_AT_END = new RegExp(`${SEPARATOR}$`, "u");

/** Words a cut title must not end on. */
const DANGLING = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "nor",
  "for",
  "to",
  "of",
  "in",
  "on",
  "at",
  "by",
  "with",
  "from",
  "vs",
  "versus",
  "और",
  "या",
  "के",
  "की",
  "का",
  "को",
  "में",
  "से",
  "पर",
  "ने",
  "है",
  "हैं",
  "था",
  "थे",
  "भी",
  "तथा",
  "अथवा",
  "किन्तु",
]);
const TAIL_PUNCT = /[\s,;:—–|।]+$/u;
const ABBREVIATION = new Set([
  "mr",
  "mrs",
  "ms",
  "dr",
  "sr",
  "jr",
  "vs",
  "etc",
  "approx",
  "no",
  "st",
]);

/** Drop trailing separators, then any dangling function word(s). */
function tidy(text: string): string {
  let out = text.replace(TAIL_PUNCT, "");
  for (let cut = out.lastIndexOf(" "); cut > 0; cut = out.lastIndexOf(" ")) {
    if (!DANGLING.has(out.slice(cut + 1).toLowerCase())) break;
    out = out.slice(0, cut).replace(TAIL_PUNCT, "");
  }
  return out;
}

/** A title that does not fit: clause boundary first, word boundary second. */
function clipTitle(text: string, limit: number): string {
  if (count(text) <= limit) return text;
  const window = head(text, limit);
  const clause = Math.max(
    window.lastIndexOf(":"),
    window.lastIndexOf("—"),
    window.lastIndexOf("–"),
    window.lastIndexOf(","),
  );
  // The index is in UTF-16 units, the budget in graphemes — measure the prefix.
  if (clause > 0 && count(window.slice(0, clause)) >= limit * 0.6)
    return tidy(window.slice(0, clause));
  const word = window.lastIndexOf(" ");
  // One unbreakable word longer than the limit stays whole.
  if (word <= 0) return text.includes(" ") ? text.slice(0, text.indexOf(" ")) : text;
  return tidy(window.slice(0, word));
}

/** Index of the last sentence end inside the window, or -1. */
function sentenceEnd(window: string): number {
  for (let i = window.length - 1; i >= 0; i--) {
    const ch = window[i];
    if (ch === "।") return i;
    if (ch !== "." && ch !== "!" && ch !== "?") continue;
    if (i + 1 < window.length && !/\s/u.test(window[i + 1] ?? "")) continue; // "24.5"
    if (/[0-9]/u.test(window[i - 1] ?? "")) continue;
    const before =
      window
        .slice(0, i)
        .split(/\s+/)
        .pop()
        ?.toLowerCase()
        .replace(/[^a-z]/g, "") ?? "";
    if (ABBREVIATION.has(before)) continue;
    return i;
  }
  return -1;
}

export function searchTitle(title: string): string {
  const clean = collapse(title);
  const brand = clean.match(BRAND_SUFFIX);
  if (!brand) return clipTitle(clean, TITLE_LIMIT);
  let subject = clean.slice(0, brand.index).replace(SEPARATOR_AT_END, "");
  while (BRAND_SUFFIX.test(subject)) subject = subject.replace(BRAND_SUFFIX, "");
  const label = brand[1];
  // The subject already ends with the brand: it is the whole title.
  if (subject.toLowerCase().endsWith(` ${label.toLowerCase()}`))
    return clipTitle(subject, TITLE_LIMIT);
  if (!subject) return label;
  // A qualifier ("| Vyotish Consultations") is the first thing to go when
  // the subject needs the room.
  let suffix = ` | ${label}`;
  if (count(subject) + count(suffix) > TITLE_LIMIT && /\s/u.test(label))
    suffix = ` | ${label.split(/\s+/)[0]}`;
  return clipTitle(subject, TITLE_LIMIT - count(suffix)) + suffix;
}

export function searchDescription(description: string): string {
  const clean = collapse(description);
  if (count(clean) <= DESCRIPTION_LIMIT) return clean;
  const window = head(clean, DESCRIPTION_LIMIT);
  // A sentence end is used only when it still leaves a usable snippet — the
  // last full stop inside the window can sit right at its start.
  const stop = sentenceEnd(window);
  // UTF-16 index versus a grapheme budget: measure the sentence itself.
  if (count(window.slice(0, stop + 1)) >= DESCRIPTION_MIN) return tidy(window.slice(0, stop + 1));
  const word = window.lastIndexOf(" ");
  if (word <= 0) return clean;
  return tidy(window.slice(0, word));
}
