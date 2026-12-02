/** Format document URLs for Astro's directory build output. */
export function publicPath(path: string): string {
  return `${path.replace(/\/+$/, "")}/`;
}

export function canonicalUrl(value: string, source = "https://vyotish.com"): string {
  const url = new URL(value, source);
  if (url.origin === source) url.pathname = publicPath(url.pathname);
  return url.href;
}
