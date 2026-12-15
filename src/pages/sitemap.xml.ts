/**
 * /sitemap.xml — rendered from the ONE shared entry list
 * (lib/sitemap-entries.ts) so the XML sitemap and the HTML sitemap pages
 * (/sitemap/, /hi/sitemap/) can never disagree (Epic 15, S39). The entry
 * rules live there: S24 reciprocal en/hi/x-default alternates, S27 learn
 * has_body gating, blog pairs by translation_group_id, category archives
 * gated by MIN_INDEXED_POSTS (the same threshold CategoryPage uses for
 * noindex), S34 noindex drops (/coming-soon, gemstones), and S38 honest
 * W3C-date lastmod only where content changes.
 *
 * Output format unchanged (Epic 6.3): <urlset> with the sitemap + xhtml
 * namespaces, <loc>, optional <lastmod>, and reciprocal <xhtml:link>
 * alternates per twinned URL.
 */

import { publicPath } from "../lib/public-path";
import { buildSitemapEntries, type SitemapEntry } from "../lib/sitemap-entries";

const SITE = "https://vyotish.com";

export async function GET() {
  const entries = await buildSitemapEntries();

  const url = (path: string) =>
    new URL(publicPath(path), SITE).href.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const altLink = (lang: string, path: string): string =>
    `<xhtml:link rel="alternate" hreflang="${lang}" href="${url(path)}"/>`;
  const alternates = (e: SitemapEntry): string => {
    // !== undefined, not truthiness: the home EN twin is "" (apex URL).
    if (e.hi !== undefined) {
      return altLink("en", e.loc) + altLink("hi", e.hi) + altLink("x-default", e.loc);
    }
    if (e.en !== undefined) {
      return altLink("en", e.en) + altLink("hi", e.loc) + altLink("x-default", e.en);
    }
    return "";
  };

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    entries
      .map(
        (e) =>
          `<url><loc>${url(e.loc)}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ""}${alternates(e)}</url>`,
      )
      .join("\n") +
    `\n</urlset>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
