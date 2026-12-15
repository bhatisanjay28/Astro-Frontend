/**
 * RSS 2.0 builder for the blog feeds (Epic 15 — S38). One builder serves
 * /blog/rss.xml (English edition) and /hi/blog/rss.xml (Hindi edition).
 * Built at build time from the public blog API; no extra dependency. The
 * article body is intentionally omitted — readers click through.
 */
import { fetchBlogPosts } from "./content";
import type { Lang } from "./i18n";
import { BLOG_HUB } from "./i18n/hubs";
import { imageType, SITE_ORIGIN } from "./share-meta";

const FEED_PATH: Record<Lang, string> = { en: "/blog/rss.xml", hi: "/hi/blog/rss.xml" };
const HUB_PATH: Record<Lang, string> = { en: "/blog/", hi: "/hi/blog/" };
const FEED_TITLE: Record<Lang, string> = { en: "Vyotish Blog", hi: "व्योतिष ब्लॉग" };
const FEED_LANGUAGE: Record<Lang, string> = { en: "en-in", hi: "hi-in" };

function esc(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** Text for a CDATA section; "]]>" would end the section early. */
function cdata(text: string): string {
  return `<![CDATA[${text.replace(/\]\]>/g, "]]]]><![CDATA[>")}]]>`;
}

export async function buildRssFeed(lang: Lang): Promise<string> {
  const result = await fetchBlogPosts({ page: 1, perPage: 50, lang });
  const posts = result?.posts ?? [];
  const items = posts
    .map((p) => {
      const url = esc(`${SITE_ORIGIN}${HUB_PATH[lang]}${p.slug}/`);
      // An unparsable timestamp would print "Invalid Date" — omit pubDate instead.
      const published = p.publish_at ? new Date(p.publish_at) : null;
      const date = published && !Number.isNaN(published.getTime()) ? published.toUTCString() : "";
      const desc = p.excerpt ? `<description>${cdata(p.excerpt)}</description>` : "";
      const type = p.featured_image_url ? imageType(p.featured_image_url) : undefined;
      const img =
        p.featured_image_url && type
          ? `<enclosure url="${esc(p.featured_image_url)}" type="${type}" length="0" />`
          : "";
      return `<item><title>${esc(p.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid>${date ? `<pubDate>${date}</pubDate>` : ""}${desc}${img}</item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${esc(FEED_TITLE[lang])}</title>
<link>${SITE_ORIGIN}${HUB_PATH[lang]}</link>
<atom:link href="${SITE_ORIGIN}${FEED_PATH[lang]}" rel="self" type="application/rss+xml" />
<description>${esc(BLOG_HUB[lang].description)}</description>
<language>${FEED_LANGUAGE[lang]}</language>
<lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
</channel></rss>`;
}

export function rssResponse(xml: string): Response {
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
