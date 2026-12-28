/** Generate share PNGs and scope-specific PDFs during the Pages build from
 * published data. The renderer never runs in Worker requests. */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";
import sharp from "sharp";
import {
  type EditionList,
  type GocharData,
  type GocharEvent,
  planets,
  signs,
} from "../src/lib/gochar";
import {
  archiveRevision,
  type GocharAssetEntry,
  type GocharMetadata,
  type GocharMetadataOptions,
  gocharAssetKey,
  gocharMetadata,
} from "../src/lib/gochar-metadata";
import { buildPrintSummary, type PrintScope } from "../src/lib/gochar-print";

const api = process.env.PUBLIC_API_BASE_URL ?? "https://astro-backend.vyotish.workers.dev";
const manifestPath = "src/generated/gochar-assets.json";
type Lang = "en" | "hi";
type Edition = EditionList["editions"][number];
type Job = GocharMetadataOptions & { endpoint?: string };

const escape = (value: string | number) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const hash = (value: string) => createHash("sha256").update(value).digest("hex").slice(0, 24);

async function request<T>(path: string, lang: Lang): Promise<T> {
  const url = new URL("/api/v1/transit/" + path, api);
  url.searchParams.set("lang", lang);
  let error: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const payload = (await response.json()) as { data?: T };
      if (!payload.data) throw new Error("No published data");
      return payload.data;
    } catch (caught) {
      error = caught;
      await Bun.sleep((attempt + 1) * 700);
    }
  }
  throw new Error(path + ": " + String(error));
}

async function selectBrowser() {
  const supplied = process.env.GOCHAR_CHROME_PATH;
  if (supplied && existsSync(supplied))
    return { executablePath: supplied, args: ["--no-sandbox", "--disable-gpu"] };
  if (process.platform === "linux") {
    const packaged = (await import("@sparticuz/chromium")).default;
    return { executablePath: await packaged.executablePath(), args: packaged.args };
  }
  const installed = [
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ].find(existsSync);
  if (!installed) throw new Error("No local Chrome or Edge installation found");
  return { executablePath: installed, args: ["--no-sandbox", "--disable-gpu"] };
}

async function inlineFonts() {
  // Both local subsets are embedded in the HTML. Chromium shapes Hindi
  // conjuncts and embeds the resulting fonts in printed pages.
  const styles = [];
  for (const weight of [400, 600]) {
    for (const subset of ["latin", "devanagari"]) {
      const bytes = await readFile(`public/fonts/noto-sans-devanagari-${weight}-${subset}.woff2`);
      const range =
        subset === "latin"
          ? "U+0000-00FF,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+FEFF,U+FFFD"
          : "U+0900-097F,U+1CD0-1CF4,U+1CF7-1CF9,U+200C-200D,U+20A8,U+20B9,U+20F0,U+25CC,U+A830-A839,U+A8E0-A8FF,U+11B00-11B0A";
      styles.push(
        `@font-face{font-family:Gochar;src:url(data:font/woff2;base64,${bytes.toString("base64")}) format("woff2");font-weight:${weight};unicode-range:${range}}`,
      );
    }
  }
  return styles.join("\n");
}

const planetGlyph: Record<string, string> = {
  sun: "☉",
  moon: "☽",
  mars: "♂",
  mercury: "☿",
  jupiter: "♃",
  venus: "♀",
  saturn: "♄",
  rahu: "☊",
  ketu: "☋",
};
const signGlyph: Record<string, string> = Object.fromEntries(
  signs.map((sign, index) => [sign, String.fromCharCode(0x2648 + index)]),
);
function cardHtml(meta: GocharMetadata, job: Job, fonts: string) {
  const glyph =
    job.mode === "planet"
      ? planetGlyph[job.slug ?? ""]
      : job.mode === "sign"
        ? signGlyph[job.slug ?? ""]
        : "";
  const orbit = `<svg viewBox="0 0 300 300" width="270" height="270" aria-hidden="true">
    <circle cx="150" cy="150" r="142" fill="none" stroke="#C0841D" stroke-width="1.5"/><circle cx="150" cy="150" r="112" fill="none" stroke="#C0841D" stroke-opacity=".5"/>
    <ellipse cx="150" cy="150" rx="105" ry="40" transform="rotate(-30 150 150)" fill="none" stroke="#C0841D" stroke-width="2"/>
    <ellipse cx="150" cy="150" rx="105" ry="40" transform="rotate(30 150 150)" fill="none" stroke="#C0841D" stroke-opacity=".6" stroke-width="2"/>
    ${Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      return `<circle cx="${150 + 126 * Math.cos(a)}" cy="${150 + 126 * Math.sin(a)}" r="3" fill="#C0841D"/>`;
    }).join("")}
    <circle cx="150" cy="150" r="56" fill="#FFF8EA" stroke="#C0841D"/>
    ${
      glyph
        ? `<text x="150" y="171" font-family="Segoe UI Symbol, DejaVu Sans, sans-serif" font-size="60" fill="#8B2E05" text-anchor="middle">${glyph}</text>`
        : '<circle cx="150" cy="150" r="22" fill="#8B2E05"/><circle cx="150" cy="150" r="30" fill="none" stroke="#8B2E05" stroke-width="2"/>'
    }
  </svg>`;
  return `<!doctype html><html lang="${job.lang}"><head><meta charset="utf-8"><style>
    ${fonts}
    *{box-sizing:border-box}body{margin:0;width:1200px;height:630px;background:#FFF7E7;color:#30251C;font-family:Gochar,sans-serif;overflow:hidden}
    main{width:100%;height:100%;border:14px solid #8B2E05;position:relative;padding:52px 58px;display:flex;align-items:center;gap:38px}
    .copy{width:750px;min-width:0}.label{margin:0 0 18px;color:#8B2E05;font-weight:600;font-size:22px}
    h1{font-size:${job.lang === "hi" ? "52" : "54"}px;margin:0 0 20px;line-height:1.23;font-weight:600;overflow-wrap:break-word}.rule{height:3px;width:96px;background:#C0841D;margin-bottom:22px}
    ul{margin:0;padding-left:27px;font-size:25px;line-height:1.45}.desc{font-size:25px;line-height:1.5}
    .brand{position:absolute;bottom:25px;left:58px;color:#8B2E05;font-weight:600;font-size:21px}.site{position:absolute;bottom:25px;right:58px;color:#6C5B49;font-size:21px}svg{display:block;flex:none}
    </style></head><body><main><div class="copy"><div class="label">${job.lang === "hi" ? "ग्रह गोचर केंद्र" : "PLANETARY TRANSIT CENTRE"}</div><h1>${escape(meta.heading)}</h1><div class="rule"></div>
    ${meta.highlights.length ? `<ul>${meta.highlights.map((value) => "<li>" + escape(value) + "</li>").join("")}</ul>` : `<p class="desc">${escape(meta.description)}</p>`}
    </div>${orbit}<span class="brand">${job.lang === "hi" ? "व्योतिष" : "VYOTISH"}</span><span class="site">vyotish.com</span></main></body></html>`;
}

function printHtml(summary: ReturnType<typeof buildPrintSummary>, lang: Lang, fonts: string) {
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${escape(summary.title)}</title><style>
    ${fonts}
    @page{size:A4 portrait;margin:16mm 14mm 19mm}
    *{box-sizing:border-box}body{font-family:Gochar,sans-serif;color:#211F1C;background:white;font-size:10pt;line-height:1.5;margin:0}
    h1{font-size:21pt;line-height:1.25;margin:0 0 8mm;color:#8B2E05;font-weight:600}h2{font-size:13pt;line-height:1.4;color:#8B2E05;break-after:avoid;margin:7mm 0 2mm}
    p{margin:2mm 0 4mm}table{width:100%;border-collapse:collapse;table-layout:fixed;margin:3mm 0 5mm}th,td{border:0.3mm solid #B9B1A6;padding:2mm;text-align:left;vertical-align:top;overflow-wrap:break-word;word-break:normal}table.life-areas th:nth-child(1){width:20%}table.life-areas th:nth-child(2){width:20%}table.life-areas th:nth-child(3){width:60%}table.three-col th:nth-child(1){width:30%}table.three-col th:nth-child(2){width:28%}table.three-col th:nth-child(3){width:42%}
    th{background:#F2E7D2;font-weight:600}thead{display:table-header-group}tr{break-inside:avoid}footer{border-top:0.3mm solid #B9B1A6;margin-top:7mm;padding-top:3mm;color:#544737}
  </style></head><body><h1>${escape(summary.title)}</h1><p>${escape(summary.intro)}</p>
  ${summary.sections
    .map(
      (
        section,
      ) => `<section><h2>${escape(section.heading)}</h2>${section.intro ? `<p>${escape(section.intro)}</p>` : ""}<table class="${["Area","क्षेत्र"].includes(section.columns[0]??"") ? "life-areas" : section.columns.length===3 ? "three-col" : ""}"><thead><tr>${section.columns.map((column) => "<th>" + escape(column) + "</th>").join("")}</tr></thead>
  <tbody>${section.rows.map((row) => "<tr>" + row.map((cell) => "<td>" + escape(cell) + "</td>").join("") + "</tr>").join("")}</tbody></table></section>`,
    )
    .join("")}
  <footer>${escape(summary.sourceNote)}<br>vyotish.com</footer></body></html>`;
}

function jobsFor(editions: Edition[]): Job[] {
  return (["en", "hi"] as const).flatMap((lang) => [
    {
      mode: "archive" as const,
      lang,
      publishedYears: editions.map((e) => e.year),
      revision: archiveRevision(editions),
    },
    ...editions.flatMap(({ year, revision }) => [
      { mode: "year" as const, lang, year, revision, endpoint: `editions/${year}` },
      ...planets.map((slug) => ({
        mode: "planet" as const,
        lang,
        year,
        revision,
        slug,
        endpoint: `editions/${year}/planets/${slug}`,
      })),
      ...signs.map((slug) => ({
        mode: "sign" as const,
        lang,
        year,
        revision,
        slug,
        endpoint: `editions/${year}/moon-signs/${slug}`,
      })),
      { mode: "sade-sati" as const, lang, year, revision, endpoint: `editions/${year}/sade-sati` },
      { mode: "eclipses" as const, lang, year, revision, endpoint: `editions/${year}/eclipses` },
    ]),
  ]);
}

async function scopeEvents(job: Job): Promise<GocharEvent[] | undefined> {
  const scope = job.mode === "year" ? "all" : job.mode;
  const query = new URLSearchParams({ scope, types: "all", format: "summary" });
  if (job.mode === "planet" || job.mode === "sign") query.set(job.mode, job.slug ?? "");
  try {
    // During a frontend preview the older production backend can still return
    // iCalendar here. The browser-print model then uses its existing data.
    const url = new URL(`/api/v1/transit/editions/${job.year}/calendar.ics?${query}`, api);
    url.searchParams.set("lang", job.lang);
    const response = await fetch(url, { signal: AbortSignal.timeout(20_000) });
    if (!response.ok || !response.headers.get("content-type")?.includes("application/json"))
      return undefined;
    const result = ((await response.json()) as { data?: { events: GocharEvent[] } }).data;
    if (!result) return undefined;
    return Array.isArray(result.events) ? result.events : undefined;
  } catch {
    return undefined;
  }
}

async function previousManifest(): Promise<Record<string, GocharAssetEntry>> {
  try {
    return JSON.parse(await readFile(manifestPath, "utf8")) as Record<string, GocharAssetEntry>;
  } catch {
    return {};
  }
}

async function build() {
  await mkdir("public/images/gochar", { recursive: true });
  await mkdir("public/downloads/gochar", { recursive: true });
  await mkdir("src/generated", { recursive: true });
  const previous = await previousManifest();
  const manifest: Record<string, GocharAssetEntry> = {};
  let editions: Edition[];
  try {
    editions = (await request<EditionList>("editions", "en")).editions;
    if (!Array.isArray(editions) || !editions.length) throw new Error("No published editions");
  } catch (error) {
    console.warn(
      "Gochar published manifest unavailable; existing assets or default share cards remain available.",
      String(error),
    );
    await writeFile(manifestPath, JSON.stringify(previous));
    return;
  }
  const jobs = jobsFor(editions);
  const fonts = await inlineFonts();
  let browser: Awaited<ReturnType<typeof chromium.launch>>;
  try {
    browser = await chromium.launch({ ...(await selectBrowser()), headless: true });
  } catch (error) {
    console.warn(
      "Gochar raster/PDF renderer unavailable; existing assets and browser print fallback remain available.",
      String(error),
    );
    await writeFile(manifestPath, JSON.stringify(previous));
    return;
  }
  let count = 0;
  try {
    // Limit independent pages to bound memory and production API request rate.
    for (let index = 0; index < jobs.length; index += 3) {
      await Promise.all(
        jobs.slice(index, index + 3).map(async (job) => {
          const key = gocharAssetKey(job);
          const cached = previous[key];
          if (
            process.env.GOCHAR_FORCE_ASSETS !== "1" &&
            cached?.image &&
            existsSync("public" + cached.image) &&
            (job.mode === "archive" || (cached.pdf && existsSync("public" + cached.pdf)))
          ) {
            manifest[key] = cached;
            count++;
            return;
          }
          const page = await browser.newPage({
            viewport: { width: 1200, height: 630 },
            deviceScaleFactor: 1,
          });
          try {
            const data = job.endpoint
              ? await request<GocharData>(job.endpoint, job.lang)
              : undefined;
            if (data && data.revision !== job.revision)
              throw new Error("Edition revision changed during generation");
            const meta = gocharMetadata({ ...job, data });
            const slug = [job.year ?? "archive", job.mode, job.slug, job.lang]
              .filter(Boolean)
              .join("-");
            const digest = hash("2" + key + JSON.stringify(meta));
            const image = `/images/gochar/${slug}-${digest}.png`;
            await page.setContent(cardHtml(meta, job, fonts), { waitUntil: "load" });
            await page.evaluate(() => document.fonts.ready);
            await page.screenshot({ path: "public" + image, animations: "disabled" });
            const info = await sharp("public" + image).metadata();
            if (info.width !== 1200 || info.height !== 630)
              throw new Error("Invalid share image dimensions");
            const result: GocharAssetEntry = { image };
            if (data && job.mode !== "archive") {
              const scope = { mode: job.mode, slug: job.slug } as PrintScope;
              const summary = buildPrintSummary(data, scope, await scopeEvents(job));
              const pdf = `/downloads/gochar/${slug}-${hash(digest + JSON.stringify(summary))}.pdf`;
              await page.setContent(printHtml(summary, job.lang, fonts), { waitUntil: "load" });
              await page.evaluate(() => document.fonts.ready);
              await page.pdf({
                path: "public" + pdf,
                preferCSSPageSize: true,
                displayHeaderFooter: true,
                printBackground: true,
                headerTemplate: "<span></span>",
                footerTemplate:
                  '<div style="font-size:9px;width:100%;text-align:center"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
              });
              const bytes = await readFile("public" + pdf);
              if (bytes.subarray(0, 5).toString() !== "%PDF-" || bytes.length < 5000)
                throw new Error("Invalid PDF");
              result.pdf = pdf;
            }
            manifest[key] = result;
            count++;
          } catch (error) {
            console.warn("Gochar assets skipped for " + key + ": " + String(error));
            if (cached?.image && existsSync("public" + cached.image)) manifest[key] = cached;
          } finally {
            await page.close();
          }
        }),
      );
    }
  } finally {
    await browser.close();
  }
  await writeFile(manifestPath, JSON.stringify(manifest));
  await writeFile(
    "public/downloads/gochar/manifest.json",
    JSON.stringify({
      version: 1,
      editions: editions.map(({ year, revision }) => ({ year, revision })),
      complete: count === jobs.length && Object.values(manifest).filter(entry => entry.pdf).length === jobs.length - 2,
    }),
  );
  console.log(
    `Gochar assets ready: ${count}/${jobs.length} scope/language combinations, ${Object.values(manifest).filter((entry) => entry.pdf).length} PDFs.`,
  );
}

await build();
