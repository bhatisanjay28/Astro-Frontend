import { fetchEditions, planets, signs } from "../lib/gochar";

export const prerender = false;
export async function GET() {
  const result = await fetchEditions();
  if (!result.data)
    return new Response("Temporarily unavailable", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  const items: { path: string; lastmod?: string }[] = [];
  if (result.data.editions.length) items.push({ path: "/gochar/archive/" });
  for (const edition of result.data.editions) {
    const root = `/gochar/${edition.year}/`;
    const lastmod = edition.updatedAt?.slice(0, 10);
    for (const suffix of [
      "",
      ...planets.map((p) => p + "/"),
      ...signs.map((s) => "moon-sign/" + s + "/"),
      "sade-sati/",
      "eclipses/",
    ])
      items.push({ path: root + suffix, lastmod });
  }
  const body = items
    .flatMap(({ path, lastmod }) => {
      const en = "https://vyotish.com" + path,
        hi = "https://vyotish.com/hi" + path;
      const alternate = `<xhtml:link rel="alternate" hreflang="en" href="${en}"/><xhtml:link rel="alternate" hreflang="hi" href="${hi}"/><xhtml:link rel="alternate" hreflang="x-default" href="${en}"/>`;
      return [en, hi].map(
        (url) =>
          `<url><loc>${url}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}${alternate}</url>`,
      );
    })
    .join("\n");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${body}</urlset>`,
    {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=0, s-maxage=300",
      },
    },
  );
}
