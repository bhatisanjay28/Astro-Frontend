import { defineMiddleware } from "astro:middleware";
import { publicPath } from "./lib/public-path";
import {
  inlineScripts,
  publicPageCache,
  scriptPolicy,
  securityHeaders,
} from "./lib/public-response";

const publicRenderedPage = /^(?:\/(?:hi\/?)?|\/(?:hi\/)?horoscope\/[^/]+\/[^/]+\/?)$/;
const horoscopePage = /^\/(?:hi\/)?horoscope\/[^/]+\/[^/]+\/$/;
const horoscopeCacheDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" });
type EdgeCacheStorage = CacheStorage & { default?: Cache };

export const onRequest = defineMiddleware(async ({ request, redirect, url }, next) => {
  const publicHtml = publicRenderedPage.test(url.pathname);
  const documentPath = publicHtml || /^\/(?:hi\/)?panchang\/place\/?$/.test(url.pathname);
  if (documentPath && !url.pathname.endsWith("/")) {
    return redirect(publicPath(url.pathname) + url.search, 301);
  }

  // Public data currently varies by path only. Query URLs and clients with
  // credentials stay outside the shared HTML cache.
  const cacheEligible =
    publicHtml &&
    (request.method === "GET" || request.method === "HEAD") &&
    !url.search &&
    !request.headers.has("Authorization") &&
    !request.headers.has("Cookie") &&
    !request.headers.has("Cf-Access-Jwt-Assertion");
  const cacheUrl = new URL(url);
  if (horoscopePage.test(url.pathname)) {
    cacheUrl.searchParams.set("horoscope-day", horoscopeCacheDay.format());
  }
  const cacheKey = new Request(cacheUrl);
  let cache: Cache | undefined;
  if (cacheEligible && request.method === "GET") {
    try {
      cache = (globalThis.caches as EdgeCacheStorage | undefined)?.default;
      const cached = await cache?.match(cacheKey);
      if (cached?.ok) {
        const headers = new Headers(cached.headers);
        headers.set("Server-Timing", 'vyotish-edge;desc="HIT"');
        return new Response(cached.body, { status: cached.status, headers });
      }
    } catch {
      // The cache is optional. Render the page if lookup is unavailable.
      cache = undefined;
    }
  }

  const response = await next();
  if (!response.headers.get("Content-Type")?.toLowerCase().startsWith("text/html")) return response;
  const headers = new Headers(response.headers);
  headers.set("Content-Type", "text/html; charset=utf-8");
  for (const [name, value] of Object.entries(securityHeaders)) headers.set(name, value);
  if (publicHtml && !cacheEligible) headers.set("Cache-Control", "no-store");
  let body: string | null = null;
  if (request.method !== "HEAD") {
    body = await response.text();
    const hashes = await Promise.all(
      inlineScripts(body).map(async (script) => {
        const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(script));
        return `'sha256-${btoa(String.fromCharCode(...new Uint8Array(digest)))}'`;
      }),
    );
    headers.set(
      "Content-Security-Policy",
      `${securityHeaders["Content-Security-Policy"]} ; ${scriptPolicy(hashes, true)}`,
    );
    headers.delete("Content-Length");
  }
  const secured = new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
  if (
    cache &&
    response.ok &&
    headers.get("Cache-Control") === publicPageCache &&
    !headers.has("Set-Cookie")
  ) {
    try {
      await cache.put(cacheKey, secured.clone());
      secured.headers.set("Server-Timing", 'vyotish-edge;desc="MISS"');
    } catch {
      // Cache write failures must not change the public response.
    }
  }
  return secured;
});
