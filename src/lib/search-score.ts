/**
 * Pure text normalization + ranking for the top-nav search.
 * Kept framework-free so the scoring rules (including Devanagari matras and
 * primary-portal tie-breaks) are unit-tested in scripts/search-score.test.ts.
 *
 * Devanagari vowel signs and anusvara are Unicode marks (Mc/Mn), so tokens
 * must include \p{M} or a word like "कुंडली" would split into consonant pieces.
 */
export interface SearchScoreSource {
  href: string;
  title: string;
  description: string;
  keywords: string;
  category?: string;
}

export interface NormalizedSearchEntry {
  title: string;
  description: string;
  keywords: string;
  titleTokens: string[];
}

export interface PreparedSearchEntry<T extends SearchScoreSource> {
  entry: T;
  normalized: NormalizedSearchEntry;
}

export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .replace(/['’]/g, "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "");
}

/** Split a query or field into search tokens, keeping Unicode combining marks. */
export function searchTokens(value: string): string[] {
  return value
    .trim()
    .replace(/['’]/g, "")
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter(Boolean);
}

export function prepareSearchEntry<T extends SearchScoreSource>(entry: T): PreparedSearchEntry<T> {
  const title = normalizeSearchText(entry.title);
  return {
    entry,
    normalized: {
      title,
      description: normalizeSearchText(entry.description),
      keywords: normalizeSearchText(entry.keywords),
      titleTokens: searchTokens(title),
    },
  };
}

const MAX_QUERY_TOKENS = 8;

/**
 * Score one prepared entry for the normalized tokens/phrase. Returns -1 when
 * any token is absent from title + description + keywords.
 *
 * Multi-word keyword phrases are the curated portal aliases (e.g. "abhijit
 * muhurat" → /muhurat/) and intentionally outrank a single article that
 * happens to carry the same words in its headline. For one-word queries,
 * primary quick-jump portals get a small deterministic tie-break so "kundli"
 * lands on /kundli/ rather than /matching/.
 */
export function scorePreparedEntry<T extends SearchScoreSource>(
  prepared: PreparedSearchEntry<T>,
  tokens: string[],
  phrase: string,
  quickJump: string[] = [],
): number {
  const { title, description, keywords, titleTokens } = prepared.normalized;
  const haystack = `${title} ${description} ${keywords}`;
  if (!tokens.every((token) => haystack.includes(token))) return -1;

  let score = 0;
  for (const token of tokens) {
    if (title === token) score += 120;
    else if (titleTokens.includes(token)) score += 70;
    else if (title.startsWith(token)) score += 50;
    else if (title.includes(token)) score += 30;
    if (description.includes(token)) score += 10;
    if (keywords.includes(token)) score += 5;
  }
  if (tokens.length > 1) {
    if (title.includes(phrase)) score += 120;
    if (description.includes(phrase)) score += 20;
    if (keywords.includes(phrase)) score += 200;
  }
  if (prepared.entry.href.includes("/horoscope/") && prepared.entry.href.endsWith("/daily/")) {
    score += 3;
  }
  const quickIndex = quickJump.indexOf(prepared.entry.href);
  if (quickIndex >= 0) score += 30 - quickIndex * 4;
  return score;
}

export interface RankedEntry<T extends SearchScoreSource> {
  entry: T;
  score: number;
}

export interface RankSearchResult<T extends SearchScoreSource> {
  ranked: Array<RankedEntry<T>>;
  total: number;
  tokens: string[];
  phrase: string;
}

/** Rank prepared entries for a query, optionally restricted to one category. */
export function rankSearchEntries<T extends SearchScoreSource>(
  prepared: Array<PreparedSearchEntry<T>>,
  query: string,
  options: { category?: string; quickJump?: string[] } = {},
): RankSearchResult<T> {
  const tokens = searchTokens(query)
    .map(normalizeSearchText)
    .filter(Boolean)
    .slice(0, MAX_QUERY_TOKENS);
  const phrase = normalizeSearchText(query.trim());
  if (tokens.length === 0) {
    return { ranked: [], total: 0, tokens, phrase };
  }
  const category = options.category ?? "all";
  const quickJump = options.quickJump ?? [];
  const ranked = prepared
    .filter((item) => category === "all" || item.entry.category === category)
    .map((item) => ({
      entry: item.entry,
      score: scorePreparedEntry(item, tokens, phrase, quickJump),
    }))
    .filter((row) => row.score >= 0)
    .sort((a, b) => b.score - a.score);
  return { ranked, total: ranked.length, tokens, phrase };
}
