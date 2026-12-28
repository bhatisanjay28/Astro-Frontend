import { createHash } from "node:crypto";
import { readdir, rename, unlink } from "node:fs/promises";
import { inlineScripts, pageWithScriptPolicy, securityHeaders } from "../src/lib/public-response";

const origin = "https://vyotish.com";
const root = "dist";
const pages = new Bun.Glob("**/index.html");
const redirects = new Map<string, string>();
const adminModule = Bun.file(`${root}/_worker.js/admin-pages.mjs`);
const adminPages: Record<string, string> =
  await adminModule.exists()
    ? JSON.parse((await adminModule.text()).trim().slice("export default ".length, -1))
    : {};
const hash = (code: string) => `'sha256-${createHash("sha256").update(code).digest("base64")}'`;

for (const line of (await Bun.file("public/_redirects").text()).split(/\r?\n/)) {
  const [from, to, status] = line.trim().split(/\s+/);
  if (!from || !to || from.startsWith("#")) continue;
  redirects.set(from, `${to.endsWith("/") ? to : `${to}/`} ${status ?? "301"}`);
}

for await (const file of pages.scan({ cwd: root })) {
  const path = file.replaceAll("\\", "/").slice(0, -"/index.html".length);
  if (!path) continue;
  const from = new URL(`/${path}`, origin).pathname;
  if (!redirects.has(from)) redirects.set(from, `${from}/ 301`);
  redirects.set(`${from}.html`, `${from}/ 301`);
  redirects.set(`${from}/index.html`, `${from}/ 301`);
  const html = await Bun.file(`${root}/${file}`).text();
  const secured = pageWithScriptPolicy(html, inlineScripts(html).map(hash), true);
  if (path === "admin" || path.startsWith("admin/")) {
    adminPages[`${from}/`] = secured;
    await unlink(`${root}/${file}`);
  } else {
    await Bun.write(`${root}/${file}`, secured);
  }
}
// The not-found page is served as a built file for every unknown address, outside
// the Worker, so it needs the policy written into it like the other pages.
const notFound = `${root}/404.html`;
if (!(await Bun.file(notFound).exists())) throw new Error("The not-found build output is missing");
const notFoundHtml = await Bun.file(notFound).text();
await Bun.write(notFound, pageWithScriptPolicy(notFoundHtml, inlineScripts(notFoundHtml).map(hash), true));
// The Hindi home is rendered by the Worker.
redirects.set("/hi", "/hi/ 301");
redirects.set("/hi.html", "/hi/ 301");
redirects.set("/hi/index.html", "/hi/ 301");
redirects.set("/index.html", "/ 301");
// Compress one form of the city aliases to stay within the Pages static-rule budget.
const cityIndex = /^\/(?:hi\/)?panchang\/[a-z0-9-]+\/index\.html$/;
const assetRedirects = [...redirects].filter(([from]) =>
  !/^\/admin(?:\/|\.html$|$)/.test(from) && !cityIndex.test(from));
const fixedRedirects = assetRedirects.filter(([from]) => !from.includes("*"));
const patternRedirects = assetRedirects.filter(([from]) => from.includes("*"));
patternRedirects.push(
  ["/panchang/:city/index.html", "/panchang/:city/ 301"],
  ["/hi/panchang/:city/index.html", "/hi/panchang/:city/ 301"],
);
if (fixedRedirects.length > 2_000 || patternRedirects.length > 100) {
  throw new Error("Generated redirects exceed the Cloudflare Pages rule limits");
}
await Bun.write(`${root}/_redirects`, [...fixedRedirects, ...patternRedirects]
  .map(([from, to]) => `${from} ${to}`).join("\n") + "\n");
// The Worker handles canonical aliases before Cloudflare's automatic HTML
// redirects. Keep legacy redirects in the existing asset file as well.
const worker = `${root}/_worker.js`;
const build = await Bun.build({
  entrypoints: ["scripts/pages-policy.ts"],
  outdir: worker,
  naming: "pages-policy.mjs",
  target: "browser",
  format: "esm",
});
if (!build.success) throw new Error("Could not bundle Cloudflare Pages policies");
if (!(await Bun.file(`${worker}/astro-entry.mjs`).exists())) {
  await rename(`${worker}/index.js`, `${worker}/astro-entry.mjs`);
}
const aliases = Object.fromEntries([...redirects]
  .filter(([from]) => !from.includes("*"))
  .map(([from, to]) => [from, to.split(" ")[0]]));
// The sitemap also lists request-time pages that have no HTML asset aliases.
const sitemap = await Bun.file(`${root}/sitemap.xml`).text();
for (const [, location] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  if (!location) continue;
  const page = new URL(location);
  if (page.origin !== origin || page.pathname === "/" || !page.pathname.endsWith("/")) continue;
  const from = page.pathname.slice(0, -1);
  aliases[`${from}.html`] ??= page.pathname;
  aliases[`${page.pathname}index.html`] ??= page.pathname;
}
for (const path of Object.keys(adminPages)) {
  aliases[path.slice(0, -1)] = path;
  aliases[`${path.slice(0, -1)}.html`] = path;
  aliases[`${path}index.html`] = path;
}
if (!adminPages["/admin/login/"]) throw new Error("The admin login build output is missing");
await Bun.write(`${worker}/admin-pages.mjs`, `export default ${JSON.stringify(adminPages)};\n`);
await Bun.write(`${worker}/index.js`, `import astro from "./astro-entry.mjs";
import { pagesPolicy } from "./pages-policy.mjs";
import adminPages from "./admin-pages.mjs";
export default pagesPolicy(astro, ${JSON.stringify(aliases)}, adminPages);
`);
// Static files skip the Worker. Brand assets are cached for a week and must be
// renamed when their bytes change — their names are not content-hashed (S41).
await Bun.write(`${root}/_routes.json`, JSON.stringify({
  version: 1,
  include: ["/*"],
  exclude: [
    "/_astro/*",
    "/images/*",
    "/downloads/gochar/*",
    "/fonts/*",
    "/icons/*",
    "/favicon.svg",
    "/favicon.ico",
    "/apple-touch-icon.png",
    "/manifest.webmanifest",
    "/robots.txt",
    "/turnstile.js",
    "/search-index-en.json",
    "/search-index-hi.json",
  ],
}, null, 2));

const format = (headers: Record<string, string>) =>
  Object.entries(headers).map(([name, value]) => `  ${name}: ${value}`).join("\n");
const immutable = format({ "Cache-Control": "public, max-age=31536000, immutable" });
const staticHtml = format({
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=86400",
});
const brandAsset = format({ "Cache-Control": "public, max-age=604800" });
const dayLong = format({ "Cache-Control": "public, max-age=86400" });
const searchIndexCache = format({ "Cache-Control": "public, max-age=3600" });
const siteFont = (await readdir("public/fonts")).find((name) => /^material-symbols-site-.*\.woff2$/.test(name));
if (!siteFont) throw new Error("The versioned Material Symbols subset is missing");
await Bun.write(`${root}/_headers`, [
  `/*\n${format(securityHeaders)}`,
  `/*/\n${staticHtml}`,
  `/_astro/*\n${immutable}`,
  `/images/blog/optimized/*\n${immutable}`,
  `/images/gochar/*\n${immutable}`,
  `/downloads/gochar/manifest.json\n${format({ "Cache-Control": "no-cache" })}`,
  `/fonts/*\n${immutable}`,
  `/icons/*\n${brandAsset}`,
  `/images/og/*\n${brandAsset}`,
  `/favicon.ico\n${brandAsset}`,
  `/favicon.svg\n${brandAsset}`,
  `/apple-touch-icon.png\n${brandAsset}`,
  `/manifest.webmanifest\n${dayLong}`,
  `/turnstile.js\n${dayLong}`,
  `/search-index-en.json\n${searchIndexCache}`,
  `/search-index-hi.json\n${searchIndexCache}`,
].join("\n\n") + "\n");
