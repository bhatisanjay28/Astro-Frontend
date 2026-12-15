/**
 * check-seo-dist.ts — SEO gate on the built output (Epic 15 — S42).
 *
 *   bun run check:seo        (after `bun run build`)
 *
 * Reads every index.html under dist/, plus the XML sitemap and the two RSS
 * feeds, and exits non-zero on a regression. It is deliberately NOT wired into
 * `build`: a gate bug must never block a deploy — the pre-push checklist
 * calls it. Worker-rendered routes (home, horoscope, panchang/place) are not
 * in dist/; the live sweep covers those after a release.
 */
const ORIGIN = "https://vyotish.com";
const ROOT = "dist";

const graphemes = (text: string): number =>
  [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text)].length;
const decode = (s: string): string =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&quot;|&#34;|&#x22;/gi, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

/** <meta … key="val" …> content, whichever attribute order Astro emitted. */
function meta(html: string, key: string, val: string): string | null {
  const tag = html.match(new RegExp(`<meta\\s[^>]*\\b${key}="${val}"[^>]*>`, "i"))?.[0];
  if (!tag) return null;
  const content = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)')/i);
  return content ? decode(content[1] ?? content[2] ?? "").trim() : null;
}
const links = (html: string, rel: string): string[] =>
  [...html.matchAll(new RegExp(`<link\\s[^>]*\\brel="${rel}"[^>]*>`, "gi"))].map(
    (m) => (m[0].match(/\bhref=(?:"([^"]*)"|'([^']*)')/i) ?? [])[1],
  );
const hreflangs = (html: string): Array<{ lang: string; href: string }> =>
  [...html.matchAll(/<link\s[^>]*\bhreflang=("[^"]*"|'[^']*')[^>]*>/gi)].map((m) => {
    const href = m[0].match(/\bhref=("[^"]*"|'[^']*')/i)?.[1] ?? '""';
    return { lang: (m[1] ?? '""').slice(1, -1), href: href.slice(1, -1) };
  });

/** A root-relative href to a route (no file extension) must end with "/". */
function isBareRouteHref(href: string): boolean {
  if (!href.startsWith("/") || href.startsWith("//")) return false;
  const path = href.split(/[?#]/)[0] ?? "";
  if (path === "" || path === "/") return false;
  const last = path.slice(path.lastIndexOf("/") + 1);
  return !path.endsWith("/") && !/\.[a-z0-9]{1,12}$/i.test(last);
}

/* ---- XML well-formedness (no dependency) -------------------------------- */
function tagEnd(xml: string, from: number): number {
  let quote = "";
  for (let i = from; i < xml.length; i++) {
    const ch = xml[i];
    if (quote) {
      if (ch === quote) quote = "";
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === ">") return i;
  }
  return -1;
}
const BAD_AMP = /&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);)/i;
function xmlError(xml: string): string | null {
  const stack: string[] = [];
  let i = 0;
  while (i < xml.length) {
    const lt = xml.indexOf("<", i);
    if (lt === -1) return BAD_AMP.test(xml.slice(i)) ? "unescaped & in text" : null;
    if (BAD_AMP.test(xml.slice(i, lt))) return "unescaped & in text";
    const endOf = (marker: string, close: string): number => xml.indexOf(close, lt + marker.length);
    if (xml.startsWith("<!--", lt)) {
      const end = endOf("<!--", "-->");
      if (end === -1) return "unterminated comment";
      i = end + 3;
    } else if (xml.startsWith("<![CDATA[", lt)) {
      const end = endOf("<![CDATA[", "]]>");
      if (end === -1) return "unterminated CDATA";
      i = end + 3;
    } else if (xml.startsWith("<?", lt) || xml.startsWith("<!", lt)) {
      const end = xml.startsWith("<?", lt) ? endOf("<?", "?>") : tagEnd(xml, lt + 1);
      if (end === -1) return "unterminated declaration";
      i = end + (xml.startsWith("<?", lt) ? 2 : 1);
    } else {
      const gt = tagEnd(xml, lt + 1);
      if (gt === -1) return "unterminated tag";
      const tag = xml.slice(lt + 1, gt);
      if (tag.startsWith("/")) {
        const name = tag.slice(1).trim();
        if (stack.pop() !== name) return `unexpected </${name}>`;
      } else if (!tag.endsWith("/")) stack.push(tag.match(/^([^\s/>]+)/)?.[1] ?? tag);
      i = gt + 1;
    }
  }
  return stack.length ? `unclosed <${stack[stack.length - 1]}>` : null;
}

/* ---- Run ---------------------------------------------------------------- */
type Finding = { page: string; detail: string };
const failures = new Map<string, Finding[]>();
const warnings = new Map<string, Finding[]>();
const fail = (check: string, page: string, detail: string): void => {
  failures.set(check, [...(failures.get(check) ?? []), { page, detail }]);
};
const warn = (check: string, page: string, detail: string): void => {
  warnings.set(check, [...(warnings.get(check) ?? []), { page, detail }]);
};

const pages: Array<{ path: string; html: string }> = [];
for await (const file of new Bun.Glob("**/index.html").scan({ cwd: ROOT })) {
  const rel = file.replaceAll("\\", "/").slice(0, -"/index.html".length);
  pages.push({
    path: rel === "" ? "/" : `/${rel}/`,
    html: await Bun.file(`${ROOT}/${file}`).text(),
  });
}
console.log(`Scanned ${pages.length} HTML pages in ${ROOT}/`);

const noindexPaths = new Set<string>();
const seenTitles = new Map<string, string>();
const ldNodeCounts: Record<string, number> = {};

for (const { path, html } of pages) {
  const robots = meta(html, "name", "robots") ?? "";
  const indexable = !robots.includes("noindex");
  if (!indexable) noindexPaths.add(new URL(path, ORIGIN).href);

  // 1–3: exactly one title, a description, exactly one canonical
  const titles = [...html.matchAll(/<title[^>]*>([\s\S]*?)<\/title>/gi)].map((m) =>
    decode(m[1]).trim(),
  );
  if (titles.length !== 1) fail("title-single", path, `${titles.length} <title> tags`);
  if (!meta(html, "name", "description")) fail("description-present", path, "no meta description");
  const canonicals = links(html, "canonical");
  if (canonicals.length !== 1)
    fail("canonical-single", path, `${canonicals.length} canonical links`);
  const canonical = canonicals[0] ?? "";

  if (indexable && titles.length === 1) {
    const title = titles[0] ?? "";
    // 4: title floor, brand at the end, no ellipsis
    const length = graphemes(title);
    if (length < 25) fail("title-length", path, `${length} graphemes: ${title}`);
    if (
      !/(?:Vyotish|व्योतिष)(?:\s+(?:Blog|Learn|Poojan|Consultations|ब्लॉग|परामर्श|पूजन|सीखें))?$/iu.test(
        title,
      )
    ) {
      fail("title-brand", path, `does not end with the brand: ${title}`);
    }
    if (/…|\.\.\./.test(title)) fail("title-ellipsis", path, title);
    // 5: duplicate titles
    const key = title.toLowerCase();
    if (seenTitles.has(key))
      fail("title-duplicate", path, `same as ${seenTitles.get(key)}: ${title}`);
    else seenTitles.set(key, path);

    // 6: description length
    const description = meta(html, "name", "description") ?? "";
    const descLength = graphemes(description);
    if (descLength < 70 || descLength > 160)
      fail("description-length", path, `${descLength} graphemes: ${description}`);
    else if (descLength < 120) warn("description-short", path, `${descLength} graphemes`);

    // 7: share tags, icon links, self-referencing hreflang
    for (const property of [
      "og:image",
      "og:image:alt",
      "og:image:width",
      "og:image:height",
      "og:image:type",
      "og:locale",
    ]) {
      if (!meta(html, "property", property)) fail("og-tags", path, `missing ${property}`);
    }
    if (
      !meta(html, "name", "twitter:image") ||
      meta(html, "name", "twitter:card") !== "summary_large_image"
    ) {
      fail("twitter-card", path, "twitter:image or twitter:card=summary_large_image missing");
    }
    const icons = links(html, "icon");
    if (!icons.includes("/favicon.ico")) fail("icon-links", path, "missing favicon.ico link");
    if (!icons.includes("/favicon.svg")) fail("icon-links", path, "missing favicon.svg link");
    if (!links(html, "apple-touch-icon").includes("/apple-touch-icon.png"))
      fail("icon-links", path, "missing apple-touch-icon link");
    if (!links(html, "manifest").includes("/manifest.webmanifest"))
      fail("icon-links", path, "missing manifest link");
    const pageLang = (html.match(/<html\b[^>]*\blang="([^"]+)"/i) ?? [])[1] ?? "";
    const selfHreflang = hreflangs(html).some((h) => h.lang === pageLang && h.href === canonical);
    if (!pageLang || !selfHreflang)
      fail("hreflang-self", path, `no hreflang="${pageLang}" pointing at ${canonical}`);
    if (!meta(html, "property", "og:locale:alternate") && pageLang)
      warn("locale-alternate", path, "no og:locale:alternate");

    // 10: every indexable page links the HTML sitemap from the footer
    if (!/href="\/(?:hi\/)?sitemap\/"/.test(html))
      fail("footer-sitemap", path, "no footer link to the HTML sitemap");
    if (!robots.includes("max-image-preview:large"))
      fail("robots-preview", path, "no max-image-preview:large");
  }

  // 8: no bare internal route href in <a> or <link>
  const hrefs = [
    ...[...html.matchAll(/<(?:a|link)\b[^>]*\bhref=("[^"]*"|'[^']*')[^>]*>/gi)].map((m) =>
      decode(m[1].slice(1, -1)),
    ),
  ];
  for (const href of hrefs) {
    if (isBareRouteHref(href)) fail("bare-href", path, href);
  }

  // 9: JSON-LD parses; no email / review properties
  for (const script of html.matchAll(/application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const nodes: unknown[] = Array.isArray(JSON.parse(script[1] ?? ""))
        ? JSON.parse(script[1] ?? "")
        : [JSON.parse(script[1] ?? "")];
      for (const node of nodes) {
        const type = String((node as Record<string, unknown>)["@type"] ?? "?");
        ldNodeCounts[type] = (ldNodeCounts[type] ?? 0) + 1;
      }
      if (/"(?:email|review|aggregateRating)"\s*:/.test(script[1] ?? ""))
        fail("ld-forbidden", path, "email/review/aggregateRating property");
    } catch {
      fail("ld-parse", path, "JSON-LD does not parse");
    }
  }
}

// 11: a well-formed XML sitemap with no noindex URL; the HTML sitemap pages
// exist and list no noindex URL either
const sitemap = await Bun.file(`${ROOT}/sitemap.xml`).text();
const sitemapError = xmlError(sitemap);
if (sitemapError) fail("sitemap-xml", "sitemap.xml", `not well-formed: ${sitemapError}`);
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1] ?? ""));
const htmlSitemaps = await Promise.all(
  // Only the list itself counts — the shared footer may link a noindex page.
  ["sitemap", "hi/sitemap"].map(async (p) => ({
    path: `/${p}/`,
    list: (await Bun.file(`${ROOT}/${p}/index.html`).text()).match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? "",
  })),
);
for (const url of noindexPaths) {
  if (locs.includes(url)) fail("sitemap-noindex", url, "noindex page listed in sitemap.xml");
  const href = new URL(url).pathname;
  for (const page of htmlSitemaps) {
    if (page.list.includes(`href="${href}"`))
      fail("sitemap-noindex", page.path, `links noindex ${href}`);
  }
}
for (const must of ["/sitemap/", "/hi/sitemap/"]) {
  if (!locs.includes(ORIGIN + must))
    fail("sitemap-html", must, "HTML sitemap missing from sitemap.xml");
}
const lastmods = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1] ?? "");
for (const value of lastmods) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value))
    fail("sitemap-lastmod", "sitemap.xml", `not W3C date form: ${value}`);
}

// 12: both feeds exist and are well-formed RSS 2.0 with absolute slashed links
for (const feed of ["/blog/rss.xml", "/hi/blog/rss.xml"]) {
  const file = Bun.file(`${ROOT}${feed}`);
  if (!(await file.exists())) {
    fail("rss", feed, "missing");
    continue;
  }
  const xml = await file.text();
  const error = xmlError(xml);
  if (error) fail("rss", feed, `not well-formed: ${error}`);
  for (const needle of ['<rss version="2.0"', "<language>", "<lastBuildDate>", 'rel="self"']) {
    if (!xml.includes(needle)) fail("rss", feed, `missing ${needle}`);
  }
  for (const url of [...xml.matchAll(/<(?:link|guid)[^>]*>([^<]+)</g)].map((m) => m[1] ?? "")) {
    if (!url.startsWith(ORIGIN) || !url.endsWith("/"))
      fail("rss", feed, `item link not absolute with a trailing slash: ${url}`);
  }
}

/* ---- Report ------------------------------------------------------------- */
const report = (title: string, map: Map<string, Finding[]>): number => {
  let total = 0;
  for (const [check, items] of map) {
    total += items.length;
    console.log(`  ${check}: ${items.length}`);
    for (const item of items.slice(0, 40)) console.log(`    - ${item.page} — ${item.detail}`);
    if (items.length > 40) console.log(`    … and ${items.length - 40} more`);
  }
  console.log(`${title}: ${total}`);
  return total;
};
// Bare hrefs repeat across hundreds of pages — show the distinct targets.
const bareTargets = new Map<string, number>();
for (const item of failures.get("bare-href") ?? [])
  bareTargets.set(item.detail, (bareTargets.get(item.detail) ?? 0) + 1);
console.log(
  "Distinct bare hrefs:",
  [...bareTargets]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 60)
    .map(([h, n]) => `${h}×${n}`)
    .join("  "),
);
console.log(
  "\nJSON-LD nodes:",
  Object.entries(ldNodeCounts)
    .sort()
    .map(([t, n]) => `${t}=${n}`)
    .join(" "),
);
console.log(`Sitemap: ${locs.length} URLs, ${lastmods.length} with lastmod`);
console.log("\nWarnings:");
const warningCount = report("Total warnings", warnings);
console.log("\nFailures:");
const failureCount = report("Total failures", failures);
console.log(
  failureCount
    ? "\nSEO gate: FAILED"
    : `\nSEO gate: passed (${warningCount} warning${warningCount === 1 ? "" : "s"})`,
);
process.exit(failureCount ? 1 : 0);
