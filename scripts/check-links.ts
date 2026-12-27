const site = new URL(process.env.LINK_CHECK_ORIGIN ?? "https://vyotish.com");
const canonical = new URL("https://vyotish.com");
const buildOnly = process.argv.includes("--build");
const sitemap = buildOnly
  ? await Bun.file("dist/sitemap.xml").text()
  : await fetch(new URL("/sitemap.xml", site), { signal: AbortSignal.timeout(20_000) }).then((response) => {
      if (!response.ok) throw new Error(`Could not open sitemap (HTTP ${response.status})`);
      return response.text();
    });
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => new URL(loc!));
if (paths.length === 0) throw new Error("Sitemap is empty");
const failures: string[] = [];
const seen = new Set<string>();

for (const url of paths) {
  if (url.origin !== canonical.origin || !url.pathname.endsWith("/") || seen.has(url.pathname)) {
    failures.push(`Invalid or duplicate sitemap URL: ${url.href}`);
  }
  seen.add(url.pathname);
}

if (buildOnly) {
  // Gochar editions are server-rendered from published snapshots; their
  // public sitemap paths are checked live alongside other runtime pages.
  const runtimePage = /^(?:\/(?:hi\/)?|\/(?:hi\/)?horoscope\/[^/]+\/[^/]+\/|\/(?:hi\/)?gochar\/(?:archive\/|\d{4}\/(?:[a-z-]+\/|moon-sign\/[a-z-]+\/)?))$/;
  for (const path of seen) {
    if (runtimePage.test(path)) continue;
    const file = Bun.file(`dist${decodeURIComponent(path)}index.html`);
    if (!(await file.exists())) {
      failures.push(`Missing built sitemap page: ${path}`);
      continue;
    }
    const html = await file.text();
    const href = html.match(/<link rel="canonical" href="([^"]+)"\s*\/?\s*>/)?.[1];
    if (href !== new URL(path, canonical).href) {
      failures.push(`Canonical URL differs from sitemap: ${path}`);
    }
  }
} else {
  const links = new Map<string, string>();
  const batch = async <T>(items: T[], check: (item: T) => Promise<void>) => {
    for (let i = 0; i < items.length; i += 8) {
      await Promise.all(items.slice(i, i + 8).map(check));
    }
  };
  const get = (path: string, redirect: RequestRedirect) =>
    fetch(new URL(path, site), { redirect, signal: AbortSignal.timeout(20_000) });
  await batch([...seen], async (path) => {
    try {
      const response = await get(path, "manual");
      if (response.status !== 200) {
        failures.push(`Sitemap ${path}: HTTP ${response.status}`);
        await response.body?.cancel();
        return;
      }
      const doc = new HTMLRewriter().on("a[href]", {
        element(anchor) {
          const href = anchor.getAttribute("href");
          if (!href) return;
          const url = URL.parse(href, new URL(path, site));
          if (!url || (url.origin !== site.origin && url.origin !== canonical.origin)) return;
          if (/^\/admin(?:\/|$)/.test(url.pathname)) return;
          // Cloudflare replaces mailto links with a fragment decoded in the browser.
          if (url.pathname === "/cdn-cgi/l/email-protection" && /^#[0-9a-f]+$/i.test(url.hash)) return;
          if (!seen.has(url.pathname) && !seen.has(`${url.pathname}/`) || url.search) {
            links.set(url.pathname + url.search, path);
          }
        },
      }).transform(response);
      await doc.text();
    } catch (error) {
      failures.push(`Sitemap ${path}: ${String(error)}`);
    }
  });
  await batch([...links], async ([path, from]) => {
    try {
      const response = await get(path, "follow");
      if (!response.ok) failures.push(`Internal link ${path} from ${from}: HTTP ${response.status}`);
      await response.body?.cancel();
    } catch (error) {
      failures.push(`Internal link ${path} from ${from}: ${String(error)}`);
    }
  });
  console.log(`Checked ${links.size} additional linked URLs.`);
}
for (const failure of failures) console.error(failure);
console.log(`Checked ${paths.length} sitemap URLs.`);
process.exitCode = failures.length ? 1 : 0;
