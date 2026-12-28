import type { APIRoute } from "astro";
import { API_BASE } from "../../../lib/content";
export const prerender = false;
export const GET: APIRoute = async ({ params, url, request }) => {
  const year = params.year;
  if (!/^\d{4}$/.test(year ?? "")) return new Response("Invalid edition", { status: 404 });
  const query = new URLSearchParams(url.search);
  const types = query.getAll("types");
  if (types.length) {
    query.delete("types");
    query.set("types", types.join(","));
  }
  const endpoint =
    API_BASE + "/api/v1/transit/editions/" + year + "/calendar.ics?" + query.toString();
  try {
    const headers = new Headers();
    const prior = request.headers.get("If-None-Match");
    if (prior) headers.set("If-None-Match", prior);
    const result = await fetch(endpoint, { headers, signal: AbortSignal.timeout(15000) });
    const outgoing = new Headers();
    for (const name of [
      "content-type",
      "content-disposition",
      "cache-control",
      "etag",
      "last-modified",
    ]) {
      const value = result.headers.get(name);
      if (value) outgoing.set(name, value);
    }
    return new Response(result.body, { status: result.status, headers: outgoing });
  } catch {
    return new Response("Calendar temporarily unavailable", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
};
