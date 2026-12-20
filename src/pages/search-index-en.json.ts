import type { APIRoute } from "astro";
import { getSearchIndex } from "../lib/search-index";

export const prerender = true;

export const GET: APIRoute = async () =>
  new Response(JSON.stringify(await getSearchIndex("en")), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
