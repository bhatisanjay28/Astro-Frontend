import { defineMiddleware } from "astro:middleware";
import { publicPath } from "./lib/public-path";
import {
  inlineScripts,
  publicPageCache,
  scriptPolicy,
  securityHeaders,
} from "./lib/public-response";

const publicRenderedPage = /^(?:\/(?:hi\/?)?|\/(?:hi\/)?horoscope\/[^/]+\/[^/]+\/?)$/;
type EdgeRuntime = {
  caches?: { default?: Cache };
  ctx: { waitUntil(promise: Promise<unknown>): void };
};

export const onRequest = defineMiddleware(async ({ request, redirect, url, locals }, next) => {
  const publicHtml = publicRenderedPage.test(url.pathname);
  const documentPath = publicHtml || /^\/(?:hi\/)?panchang\/place\/?$/.test(url.pathname);
  if (documentPath && !url.pathname.endsWith("/")) {
    return redirect(publicPath(url.pathname) + url.search, 301);
  }

  const runtime = (locals as { runtime?: EdgeRuntime }).runtime;
  // Public data currently varies by path only. Query URLs and clients with
  // credentials stay outside the shared HTML cache.
  const cacheEligible =
    publicHtml &&
    (request.method === "GET" || request.method === "HEAD") &&
    !url.search &&
    !request.headers.has("Authorization") &&
    !request.headers.has("Cookie");
  const cache = cacheEligible && request.method === "GET" ? runtime?.caches?.default : undefined;
  const cached = await cache?.match(request).catch(() => undefined);
  if (cached) return cached;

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
    runtime &&
    cache &&
    response.ok &&
    headers.get("Cache-Control") === publicPageCache &&
    !headers.has("Set-Cookie")
  ) {
    runtime.ctx.waitUntil(cache.put(request, secured.clone()).catch(() => undefined));
  }
  return secured;
});
