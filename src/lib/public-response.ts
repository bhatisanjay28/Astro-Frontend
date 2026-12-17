export const securityHeaders = {
  "Strict-Transport-Security": "max-age=31536000",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "Content-Security-Policy":
    "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; frame-src https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; font-src 'self' data:",
};

export const publicPageCache = "public, max-age=0, s-maxage=60, stale-while-revalidate=120";

/** Extract executable inline scripts from the generated Astro document. */
export function inlineScripts(html: string): string[] {
  const scripts = [];
  for (const [, attributes, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (code && !/\bsrc\s*=|application\/(?:ld\+)?json/i.test(attributes ?? "")) {
      // Browsers normalize CR and CRLF before checking an inline script hash.
      scripts.push(code.replace(/\r\n?/g, "\n"));
    }
  }
  return scripts;
}

export function scriptPolicy(hashes: Iterable<string>, includeAnalytics: boolean): string {
  const analytics = includeAnalytics
    ? " https://www.googletagmanager.com https://static.cloudflareinsights.com"
    : "";
  return `script-src 'self' https://challenges.cloudflare.com${analytics} ${[...new Set(hashes)].join(" ")}; script-src-attr 'none'`;
}

/** Put the script policy for a page's own inline scripts into its head, replacing any policy it carries. */
export function pageWithScriptPolicy(
  html: string,
  hashes: Iterable<string>,
  includeAnalytics: boolean,
): string {
  const meta = `<meta http-equiv="Content-Security-Policy" content="${scriptPolicy(hashes, includeAnalytics)}">`;
  const withoutPolicy = html.replace(
    /<meta http-equiv="Content-Security-Policy" content="[^"]*">/i,
    "",
  );
  return withoutPolicy.replace(
    /<head\b[^>]*>(?:\s*<meta charset="[^"]*">)?/i,
    (head) => head + meta,
  );
}
