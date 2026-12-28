import type { APIRoute } from "astro";
import {
  displayDate,
  fetchGochar,
  type GocharData,
  planetNames,
  planets,
  signs,
} from "../../../lib/gochar";
export const prerender = false;
export const GET: APIRoute = async ({ params, url }) => {
  const year = Number(params.year),
    lang = url.searchParams.get("lang") === "hi" ? "hi" : "en",
    hi = lang === "hi";
  const sign = url.searchParams.get("sign") ?? "",
    mode = url.searchParams.get("mode"),
    planet = url.searchParams.get("planet") ?? "";
  if (!/^\d{4}$/.test(params.year ?? "") || !signs.some((s) => s === sign))
    return new Response(null, { status: 400 });
  const { data } = await fetchGochar<GocharData>("editions/" + year + "/moon-signs/" + sign, lang);
  if (!data?.reading) return new Response(null, { status: 503 });
  const lines: string[] = [];
  function periodsFor(p: string) {
    const periods: Array<{
      start: string;
      end: string;
      house: number;
      quality: string;
      retrograde: boolean;
    }> = [];
    for (const item of data!.reading!.periods) {
      const position = item.positions.find((x) => x[0] === p);
      if (!position) continue;
      const previous = periods.at(-1);
      if (
        previous &&
        previous.house === position[1] &&
        previous.quality === position[2] &&
        previous.retrograde === position[3] &&
        previous.end === item.start_utc
      ) {
        previous.end = item.end_utc;
        continue;
      }
      periods.push({
        start: item.start_utc,
        end: item.end_utc,
        house: position[1],
        quality: position[2],
        retrograde: position[3],
      });
    }
    return periods;
  }
  if (mode === "sade-sati") {
    const index = signs.indexOf(sign as (typeof signs)[number]);
    for (const segment of data.saturn ?? []) {
      const phase = segment.signs.find((s) => s.moon_sign_index === index);
      if (phase)
        lines.push(
          phase.phase_label +
            " · " +
            displayDate(segment.start_utc, lang) +
            " – " +
            displayDate(segment.end_utc, lang) +
            " IST",
        );
    }
  } else {
    const subjects =
      mode === "planet" && planets.some((p) => p === planet)
        ? [planet]
        : ["jupiter", "saturn", "rahu", "ketu"];
    for (const p of subjects) {
      const periods = periodsFor(p);
      const selected = mode === "planet" ? periods : periods.slice(0, 2);
      for (const period of selected) {
        lines.push(
          planetNames[lang][p] +
            " · " +
            (hi ? "भाव " : "House ") +
            period.house +
            " · " +
            displayDate(period.start, lang) +
            " – " +
            displayDate(period.end, lang) +
            " IST · " +
            (data.copy["lib.planet_house." + p + "." + period.house] ?? ""),
        );
      }
    }
  }
  return Response.json({ lines }, { headers: { "Cache-Control": "public,max-age=0,s-maxage=60" } });
};
