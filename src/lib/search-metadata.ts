const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const brandSuffix =
  /\s+(?:\||—|–|-)\s+((?:Vyotish|व्योतिष)(?:\s+(?:Blog|Consultations|ब्लॉग|परामर्श))?)$/iu;

function shorten(text: string, limit: number): string {
  const clean = text.trim().replace(/\s+/gu, " ");
  if (clean.length <= limit) return clean;
  let end = 0;
  for (const { index, segment } of graphemes.segment(clean)) {
    if (index + segment.length >= limit) break;
    end = index + segment.length;
  }
  const prefix = clean.slice(0, end);
  const wordEnd = prefix.lastIndexOf(" ");
  const cut =
    /\s/u.test(clean.slice(end, end + 1)) || wordEnd < limit * 0.8
      ? prefix
      : prefix.slice(0, wordEnd);
  return `${cut.trimEnd()}…`;
}

export function searchTitle(title: string): string {
  const clean = title.trim().replace(/\s+/gu, " ");
  const brand = clean.match(brandSuffix);
  const label = brand?.[1];
  if (!label) return shorten(clean, 60);
  let subject = clean.slice(0, brand?.index);
  while (brandSuffix.test(subject)) subject = subject.replace(brandSuffix, "");
  if (subject.toLowerCase().endsWith(` ${label.toLowerCase()}`)) return shorten(subject, 60);
  const suffix = ` | ${label}`;
  return shorten(subject, 60 - suffix.length) + suffix;
}

export function searchDescription(description: string): string {
  return shorten(description, 160);
}
