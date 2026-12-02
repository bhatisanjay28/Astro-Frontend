import { createRemoteJWKSet, jwtVerify } from "jose";
import { securityHeaders } from "../src/lib/public-response";

interface AccessBindings {
  CF_ACCESS_TEAM_DOMAIN?: string;
  CF_ACCESS_ADMIN_AUD?: string;
}

const issuers = new Map<string, ReturnType<typeof createRemoteJWKSet>>();

async function authorizeAdmin(request: Request, url: URL, env: AccessBindings): Promise<boolean> {
  const issuer = env.CF_ACCESS_TEAM_DOMAIN?.replace(/\/$/, "");
  const audience = env.CF_ACCESS_ADMIN_AUD;
  if (!issuer && !audience && url.protocol === "http:" &&
      ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) {
    return true;
  }
  const assertion = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!issuer || !audience || !assertion || !/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer)) {
    return false;
  }
  try {
    let keys = issuers.get(issuer);
    if (!keys) {
      keys = createRemoteJWKSet(new URL("/cdn-cgi/access/certs", issuer));
      issuers.set(issuer, keys);
    }
    await jwtVerify(assertion, keys, {
      issuer, audience, algorithms: ["RS256"], requiredClaims: ["exp", "iat", "sub"],
    });
    return true;
  } catch {
    return false;
  }
}

export function pagesPolicy<Env extends AccessBindings, Context>(
  astro: { fetch(request: Request, env: Env, context: Context): Promise<Response> },
  aliases: Record<string, string>,
  adminPages: Record<string, string>,
) {
  return {
    async fetch(request: Request, env: Env, context: Context): Promise<Response> {
      const url = new URL(request.url);
      const path = url.pathname;
      let decoded: string;
      try {
        decoded = decodeURIComponent(path);
      } catch {
        return new Response("Invalid path", { status: 400 });
      }
      const admin = /^\/+admin(?:\/|\.html$|$)/i.test(decoded);
      if (admin && !(await authorizeAdmin(request, url, env))) {
        return new Response("Access required", {
          status: 403,
          headers: { ...securityHeaders, "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" },
        });
      }
      if (request.method === "GET" || request.method === "HEAD") {
        const alias = Object.hasOwn(aliases, path) ? aliases[path] : undefined;
        const destination = alias ?? (path.startsWith("/blog/page/") ? "/blog/" : undefined);
        if (destination) {
          return new Response(null, { status: 301, headers: { ...securityHeaders, Location: destination + url.search } });
        }
      }
      if (!admin) return astro.fetch(request, env, context);
      const page = Object.hasOwn(adminPages, path) ? adminPages[path] : undefined;
      const readable = request.method === "GET" || request.method === "HEAD";
      const status = !readable ? 405 : page === undefined ? 404 : 200;
      return new Response(request.method === "HEAD" ? null : page ?? "Not found", {
        status,
        headers: {
          ...securityHeaders,
          "Content-Type": page === undefined ? "text/plain; charset=utf-8" : "text/html; charset=utf-8",
          "Cache-Control": "private, no-store",
          "X-Robots-Tag": "noindex, nofollow",
        },
      });
    },
  };
}
