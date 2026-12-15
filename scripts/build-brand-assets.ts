/**
 * build-brand-assets.ts — dev-only generator for story S36 (Epic 15, SEO
 * overhaul). Run BY HAND from the frontend directory:
 *
 *   bun scripts/build-brand-assets.ts
 *
 * Nothing here is wired into package.json scripts, so nothing runs during
 * `astro build`; every output is committed to public/:
 *
 *   public/favicon.ico                   16 + 32 + 48 px PNG entries
 *   public/apple-touch-icon.png          180 px, opaque
 *   public/icons/icon-192.png            manifest icon (any)
 *   public/icons/icon-512.png            manifest icon (any)
 *   public/icons/icon-maskable-512.png   manifest icon (maskable)
 *   public/images/og/default-en.png      1200x630 share card
 *   public/images/og/default-hi.png      1200x630 share card
 *
 * The artwork source of truth is public/favicon.svg — it is read, never
 * edited or redesigned. Colours are the D11 design tokens from the @theme
 * block of src/styles/tailwind.css (tokens.css aliases the site header onto
 * these same values). Share-card copy is the existing home hero strapline,
 * imported verbatim from src/lib/i18n/home.ts — no invented claims.
 */
import { existsSync } from "node:fs";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import sharp from "sharp";
import { HOME } from "../src/lib/i18n/home";

const runChrome = promisify(execFile);

/* Colours — verbatim design tokens (tailwind.css @theme; the header reads the
 * same values through tokens.css aliases). The site header's dark scheme uses
 * the night-sky surface, so every brand surface here does too. */
const COLORS = {
  surface: "#141312", // --color-dark-surface (header, dark scheme)
  brand: "#e7e2dd", // --color-dark-on-surface
  muted: "#cec4bb", // --color-dark-on-surface-variant
  gold: "#ffb594", // --color-dark-primary (header tagline)
  rule: "#c0841d", // --color-accent (the gold hairline the header panels use)
};

/* The brand's own Hindi name, already used across the site chrome (it becomes
 * the Organization alternateName in S37). Kept here because i18n exports no
 * standalone constant for it. */
const BRAND: Record<"en" | "hi", string> = { en: "Vyotish", hi: "व्योतिष" };

/* Font files straight from public/fonts (the faces the site self-hosts). */
const FONTS = {
  cinzel600: "cinzel-600-latin.woff2",
  poppins400: "poppins-400-latin.woff2",
  poppins500: "poppins-500-latin.woff2",
  noto400: "noto-sans-devanagari-400-devanagari.woff2",
  noto600: "noto-sans-devanagari-600-devanagari.woff2",
};

const faviconSvg = await readFile("public/favicon.svg");

/* The SVG's 2-unit ring stroke is only 0.5 px at 16 px and it disappears
 * (16/32 px renders checked by eye). The two smallest favicon entries are
 * rasterized from this in-script variant with the stroke doubled and made
 * opaque; favicon.svg itself is never modified. */
const smallFaviconSvg = Buffer.from(
  faviconSvg
    .toString("utf8")
    .replace('stroke-width="2"', 'stroke-width="4"')
    .replace('opacity="0.6"', 'opacity="1"'),
);

/* Rasterize the 64-unit SVG emblem to a PNG of the exact pixel size. Rendering
 * at 4x density first gives clean antialiasing when sharp downsizes. */
async function emblemPng(sizePx: number, source: Buffer = faviconSvg): Promise<Buffer> {
  return sharp(source, { density: (72 * sizePx * 4) / 64 })
    .resize(sizePx, sizePx)
    .png()
    .toBuffer();
}

/* App-badge icon: emblem centred on an opaque night-sky surface. */
async function badgeIcon(sizePx: number, emblemRatio: number): Promise<Buffer> {
  const emblem = await emblemPng(Math.round(sizePx * emblemRatio));
  return sharp({
    create: { width: sizePx, height: sizePx, channels: 4, background: COLORS.surface },
  })
    .composite([{ input: emblem, gravity: "centre" }])
    .png()
    .toBuffer();
}

/* sharp cannot write ICO, so the file is assembled by hand: a 6-byte ICONDIR
 * + one 16-byte ICONDIRENTRY per image + the raw PNG bytes (little-endian).
 * PNG-compressed entries are valid in the modern ICO format (Vista+). */
function assembleIco(entries: { size: number; png: Buffer }[]): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(entries.length, 4); // image count
  const directory = Buffer.alloc(16 * entries.length);
  let offset = header.length + directory.length;
  entries.forEach((entry, i) => {
    const at = i * 16;
    directory.writeUInt8(entry.size % 256, at); // width (0 would mean 256)
    directory.writeUInt8(entry.size % 256, at + 1); // height
    directory.writeUInt8(0, at + 2); // palette entries (0 for PNG)
    directory.writeUInt8(0, at + 3); // reserved
    directory.writeUInt16LE(1, at + 4); // colour planes
    directory.writeUInt16LE(32, at + 6); // bits per pixel
    directory.writeUInt32LE(entry.png.length, at + 8);
    directory.writeUInt32LE(offset, at + 12);
    offset += entry.png.length;
  });
  return Buffer.concat([header, directory, ...entries.map((e) => e.png)]);
}

/* ---- Share cards -------------------------------------------------------
 * 1200x630 PNGs rendered by headless Chrome from a generated HTML template.
 * Fonts are inlined as base64 data URLs because Chrome blocks file:// font
 * fetches over CORS; data URLs also make the card identical on any machine.
 * The brand name uses the site's display stack ("Cinzel" then a Devanagari
 * face), mirroring --font-display in tailwind.css — Cinzel has no Devanagari
 * glyphs, so the Hindi card falls through to Noto Sans Devanagari exactly
 * like the live site does. */

const CHROME_PATHS = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  join(process.env.LOCALAPPDATA ?? "", "Google", "Chrome", "Application", "chrome.exe"),
];

function findChrome(): string | null {
  for (const path of CHROME_PATHS) {
    if (path && existsSync(path)) return path;
  }
  return null;
}

async function fontDataUrl(file: string): Promise<string> {
  const bytes = await readFile(join("public/fonts", file));
  return `data:font/woff2;base64,${bytes.toString("base64")}`;
}

async function cardTemplate(lang: "en" | "hi"): Promise<string> {
  const [cinzel, poppins400, poppins500, noto400, noto600] = await Promise.all([
    fontDataUrl(FONTS.cinzel600),
    fontDataUrl(FONTS.poppins400),
    fontDataUrl(FONTS.poppins500),
    fontDataUrl(FONTS.noto400),
    fontDataUrl(FONTS.noto600),
  ]);
  // Devanagari matras climb higher than Latin caps, so the Hindi brand line
  // runs slightly smaller with a taller line box to avoid crowding.
  const brandSize = lang === "en" ? "84px" : "76px";
  const brandLine = lang === "en" ? "1.15" : "1.35";
  // The emblem is inlined straight from favicon.svg (title stripped — it is
  // decorative here); inline SVG needs no fetch and cannot hit CORS.
  const emblem = faviconSvg.toString("utf8").replace(/<title>[\s\S]*?<\/title>/, "");
  const strapline = HOME[lang].heroSub;
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<style>
@font-face { font-family: "Cinzel"; font-weight: 600; src: url(${cinzel}) format("woff2"); }
@font-face { font-family: "Poppins"; font-weight: 400; src: url(${poppins400}) format("woff2"); }
@font-face { font-family: "Poppins"; font-weight: 500; src: url(${poppins500}) format("woff2"); }
@font-face { font-family: "Noto Sans Devanagari"; font-weight: 400; src: url(${noto400}) format("woff2"); }
@font-face { font-family: "Noto Sans Devanagari"; font-weight: 600; src: url(${noto600}) format("woff2"); }
* { margin: 0; padding: 0; }
html, body { width: 1200px; height: 630px; }
body {
  display: flex; align-items: center; justify-content: center;
  background: ${COLORS.surface}; color: ${COLORS.brand};
  font-family: "Poppins", sans-serif;
  -webkit-font-smoothing: antialiased;
}
/* 960px column keeps all text inside large margins so link previews that
   crop the outer edges never cut a glyph. */
.card {
  display: flex; flex-direction: column; align-items: center; text-align: center;
  width: 960px;
}
.emblem { width: 96px; height: 96px; margin-bottom: 36px; }
.emblem svg { width: 100%; height: 100%; display: block; }
.brand {
  font-family: "Cinzel", "Noto Sans Devanagari", sans-serif;
  font-weight: 600; font-size: ${brandSize}; line-height: ${brandLine};
}
.rule { width: 76px; height: 2px; background: ${COLORS.rule}; margin: 30px 0; }
.sub { font-size: 28px; line-height: 1.55; color: ${COLORS.muted}; }
.domain {
  margin-top: 36px; font-size: 23px; font-weight: 500;
  letter-spacing: 0.14em; color: ${COLORS.gold};
}
</style>
</head>
<body>
<div class="card">
  <div class="emblem">${emblem}</div>
  <h1 class="brand">${BRAND[lang]}</h1>
  <div class="rule"></div>
  <p class="sub">${strapline}</p>
  <div class="domain">vyotish.com</div>
</div>
</body>
</html>
`;
}

async function renderCard(lang: "en" | "hi", outPath: string, chrome: string): Promise<void> {
  const templatePath = join(tmpdir(), `vyotish-og-${lang}.html`);
  await writeFile(templatePath, await cardTemplate(lang), "utf8");
  try {
    await runChrome(
      chrome,
      [
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--force-device-scale-factor=1",
        "--window-size=1200,630",
        // Virtual time lets the inlined fonts apply before the shot is taken.
        "--virtual-time-budget=10000",
        // Chrome resolves --screenshot against its own cwd, so it must be absolute.
        `--screenshot=${resolve(outPath)}`,
        pathToFileURL(templatePath).href,
      ],
      { timeout: 60_000, windowsHide: true },
    );
    const meta = await sharp(outPath).metadata();
    if (meta.width !== 1200 || meta.height !== 630) {
      throw new Error(`unexpected screenshot size ${meta.width}x${meta.height}`);
    }
  } finally {
    await unlink(templatePath).catch(() => {});
  }
}

/* Last resort so a missing/broken Chrome never fails a checkout: the card is
 * still a valid 1200x630 image, just without the text. */
async function emblemOnlyCard(outPath: string): Promise<void> {
  console.warn(
    `WARNING: headless Chrome did not render a share card for ${outPath}; ` +
      "writing an emblem-only fallback (no text). Re-run on a machine with Chrome.",
  );
  const emblem = await emblemPng(320);
  await sharp({
    create: { width: 1200, height: 630, channels: 4, background: COLORS.surface },
  })
    .composite([{ input: emblem, gravity: "centre" }])
    .png()
    .toFile(outPath);
}

/* ---- Run ---------------------------------------------------------------- */

await mkdir("public/icons", { recursive: true });
await mkdir("public/images/og", { recursive: true });

// Favicons keep the SVG's own transparent corners (cream disc + rust star);
// app badges sit on the opaque night-sky header surface.
const icoEntries = [
  { size: 16, png: await emblemPng(16, smallFaviconSvg) },
  { size: 32, png: await emblemPng(32, smallFaviconSvg) },
  { size: 48, png: await emblemPng(48) },
];
await writeFile("public/favicon.ico", assembleIco(icoEntries));

// Apple puts black behind any transparency, so the touch icon is flattened to
// drop the alpha channel entirely (badgeIcon keeps one, though fully opaque).
await writeFile(
  "public/apple-touch-icon.png",
  await sharp(await badgeIcon(180, 0.72))
    .flatten({ background: COLORS.surface })
    .png()
    .toBuffer(),
);
await writeFile("public/icons/icon-192.png", await badgeIcon(192, 0.72));
await writeFile("public/icons/icon-512.png", await badgeIcon(512, 0.72));
// Maskable: full-bleed surface with the emblem inside the ~80% safe zone
// (the disc ends up at radius ~0.39 vs the 0.4 safe radius).
await writeFile("public/icons/icon-maskable-512.png", await badgeIcon(512, 0.78));

const chrome = findChrome();
for (const lang of ["en", "hi"] as const) {
  const outPath = `public/images/og/default-${lang}.png`;
  try {
    if (!chrome) throw new Error("Chrome not found");
    await renderCard(lang, outPath, chrome);
  } catch (error) {
    console.warn(`Chrome render failed for ${lang}: ${error instanceof Error ? error.message : error}`);
    await emblemOnlyCard(outPath);
  }
}

console.log(
  "Brand assets written: favicon.ico (16/32/48), " +
    "apple-touch-icon.png, icons 192/512/maskable-512, og cards en+hi.",
);
