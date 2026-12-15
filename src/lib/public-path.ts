/** Format document URLs for Astro's directory build output. */
export function publicPath(path: string): string {
  return `${path.replace(/\/+$/, "")}/`;
}

export function canonicalUrl(value: string, source = "https://vyotish.com"): string {
  const url = new URL(value, source);
  if (url.origin === source) url.pathname = publicPath(url.pathname);
  return url.href;
}

/** A file's last segment: a dot then 1–12 letters/digits ("/rss.xml", "/manifest.webmanifest"). */
const FILE_SEGMENT = /\.[a-z0-9]{1,12}$/i;

/** Split a root-relative href into its path and any "?query#fragment" tail. */
function splitHref(href: string): [string, string] {
  const rest = href.slice(1);
  const cut = rest.search(/[?#]/);
  return cut === -1 ? [rest, ""] : [rest.slice(0, cut), rest.slice(cut)];
}

/** True for a root-relative href whose last path segment is a file ("/blog/rss.xml"). */
export function isFileHref(href: string): boolean {
  if (!href.startsWith("/") || href.startsWith("//")) return false;
  const [path] = splitHref(href);
  return FILE_SEGMENT.test(path.slice(path.lastIndexOf("/") + 1));
}

/**
 * Internal href with a trailing slash (S33). The site is built with
 * `trailingSlash: "always"`, so a bare route href such as `/consultations`
 * costs every crawler and visitor a 301 before it resolves. Files, the bare
 * root, and hrefs that are not root-relative (external, `mailto:`, `tel:`,
 * `#anchor`) are returned untouched.
 */
export function navPath(href: string): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const [path, tail] = splitHref(href);
  if (path === "" || isFileHref(href)) return href;
  return `/${path.replace(/\/+$/, "")}/${tail}`;
}
