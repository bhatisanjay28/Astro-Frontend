/**
 * check-zodiac-icons.ts — zodiac icon gate on the source tree and the built output
 * (docs/plan/zodiac-icons.md).
 *
 *   bun scripts/check-zodiac-icons.ts        (after `bun run build`)
 *
 * 1. Source: no zodiac glyph (U+2648 to U+2653) in any tracked text file. The signs
 *    are drawn by the ZodiacIcon component only. A file that is not text — a NUL
 *    byte in its first 8 KB, or bytes that are not UTF-8 — is skipped: a font or an
 *    image can hold the same byte pairs by coincidence.
 * 2. Build: every public HTML file under dist/ that draws a sign. Each icon must
 *    be as the component draws it — decorative (`aria-hidden`, no fill, the
 *    currentColor stroke of width 2 with round caps and joins, the 24 x 24 viewBox),
 *    square and the size its page family draws, self-contained (nothing inside it
 *    but its paths: no href, use, image, script or url()) and exactly one sign's
 *    path data from the list. A compatibility pair page draws the two signs of its
 *    address, in that order (one icon for a pair of the same sign) and fails when
 *    it draws nothing; each hub draws all twelve signs once.
 *
 * Like check-seo-dist.ts, it is deliberately NOT wired into `build`: a gate bug must
 * never block a deploy — the pre-push checklist calls it. Worker-rendered pages (the
 * home page, the horoscope reading pages) are not in dist/; the release probes cover
 * those.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { ZODIAC_ICONS } from "../src/lib/zodiac-icons";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const DIST = join(ROOT, "dist");
const GLYPH = /[\u2648-\u2653]/u;
const UTF8 = new TextDecoder("utf-8", { fatal: true });

const failures: string[] = [];
const fail = (msg: string) => {
  if (failures.length < 40) failures.push(msg);
  else if (failures.length === 40) failures.push("(further failures not listed)");
};

// ── 1. source ────────────────────────────────────────────────────────────────
const listed = Bun.spawnSync(["git", "ls-files", "-z"], { cwd: ROOT });
if (listed.exitCode !== 0) {
  console.log("Zodiac icon gate: FAILED — git ls-files did not run");
  process.exit(1);
}
const tracked = listed.stdout.toString().split("\0").filter(Boolean);
let textFiles = 0;
let sourceGlyphs = 0;
for (const file of tracked) {
  let bytes: Uint8Array;
  try {
    bytes = readFileSync(join(ROOT, file));
  } catch {
    continue; // deleted or moved in the working tree
  }
  // text is what the bytes say, not what the name ends in: a font or an image has a
  // NUL byte early on, or bytes that are not UTF-8
  if (bytes.subarray(0, 8000).includes(0)) continue;
  let text: string;
  try {
    text = UTF8.decode(bytes);
  } catch {
    continue;
  }
  textFiles += 1;
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    if (GLYPH.test(lines[i])) {
      sourceGlyphs += 1;
      fail(`source ${file}:${i + 1} holds a zodiac glyph`);
    }
  }
}

// ── 2. build ─────────────────────────────────────────────────────────────────
const byPaths = new Map(ZODIAC_ICONS.map((i) => [i.paths.join("\n"), i.slug]));
const WHEEL = ZODIAC_ICONS.map((i) => i.slug).join(",");
// the size the render sites give their icons (`size` at each call site of the component):
// the horoscope hubs 20 px, the compatibility hubs and the pair pages 22 px. A page
// outside these families may draw its icons at any square size. Change a value here
// when the design changes it.
const HUB_SIZE: Record<string, number> = {
  "horoscope/": 20,
  "hi/horoscope/": 20,
  "compatibility/": 22,
  "hi/compatibility/": 22,
};
const HUBS = new Set(Object.keys(HUB_SIZE));
const PAIR = /^(?:hi\/)?compatibility\/(?<a>[a-z]+)\/(?<b>[a-z]+)\/$/;
const PAIR_SIZE = 22;
const hubsSeen = new Set<string>();

const files: string[] = [];
const walk = (dir: string) => {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full);
    else if (name.endsWith(".html")) files.push(full);
  }
};
try {
  walk(DIST);
} catch {
  fail("dist/ is missing or unreadable — run `bun run build` first");
}

// the element's attributes, whichever order Astro emitted them. A name may hold digits
// (`data-astro-cid-pfkjl4rb`): a name read only up to its first digit would let the tail of
// such a name pass for a shorter attribute. Every attribute begins after a space, a tab or a
// line break, and a name never begins with a digit — so the tail of a name is never read as
// one on its own
const attrs = (open: string) =>
  new Map([...open.matchAll(/\s([a-zA-Z_][-\w:.]*)="([^"]*)"/g)].map((a) => [a[1], a[2]]));
// a reference to another file or element, wherever it is in the icon (the icons are
// inline, and a page makes no request for them)
const EXTERNAL = /\bhref\s*=|url\(/i;
// one path element that holds nothing — the shape the component writes
const PATH = /<path\b[^>]*><\/path>|<path\b[^>]*\/>/g;
// what an icon holds besides its paths: "" when nothing, else the first other
// element's tag, or "text"
const extraOf = (inner: string) => {
  const rest = inner.replace(PATH, "").trim();
  if (!rest) return "";
  const tag = /^<([\w:-]+)/.exec(rest);
  return tag ? `<${tag[1]}>` : "text";
};
function* icons(html: string) {
  for (const m of html.matchAll(/<svg\b[^>]*>/g)) {
    const a = attrs(m[0]);
    if (!a.get("class")?.split(/\s+/).includes("zodiac-icon")) continue;
    const start = (m.index ?? 0) + m[0].length;
    const end = html.indexOf("</svg>", start);
    const inner = html.slice(start, end);
    yield {
      open: a,
      external: EXTERNAL.test(`${m[0].slice(0, -1)}${inner}`),
      extra: extraOf(inner),
      paths: [...inner.matchAll(/<path d="([^"]*)"/g)].map((p) => p[1]),
    };
  }
}

// what the component writes on every icon
const MARKUP: [string, string][] = [
  ["aria-hidden", "true"],
  ["fill", "none"],
  ["stroke", "currentColor"],
  ["stroke-width", "2"],
  ["stroke-linecap", "round"],
  ["stroke-linejoin", "round"],
  ["viewBox", "0 0 24 24"],
];

let htmlFiles = 0;
let pagesWithIcons = 0;
let iconCount = 0;
for (const file of files) {
  // the page's address — its folder, closing slash kept (`compatibility/aries/taurus/`);
  // a file that merely ends in "index.html" (`…-myindex.html`) is left as it is
  const route = relative(DIST, file)
    .replace(/\\/g, "/")
    .replace(/(?<=\/)index\.html$/, "");
  if (route.startsWith("admin/") || route.startsWith("access/")) continue;
  htmlFiles += 1;
  const html = readFileSync(file, "utf8");
  // a compatibility pair page draws the signs of its address, in that order (one
  // icon for a pair of the same sign) — and a pair page that draws nothing is a
  // broken page, not a page without icons
  const pair = PAIR.exec(route);
  const size = pair ? PAIR_SIZE : HUB_SIZE[route];
  const drawn: string[] = [];
  for (const icon of icons(html)) {
    iconCount += 1;
    for (const [name, value] of MARKUP) {
      if (icon.open.get(name) !== value)
        fail(`${route}: an icon has ${name}="${icon.open.get(name) ?? ""}"`);
    }
    if (icon.external) fail(`${route}: an icon carries a reference to another file or element`);
    if (icon.extra) fail(`${route}: an icon holds ${icon.extra}, not only its paths`);
    const w = Number(icon.open.get("width"));
    const h = Number(icon.open.get("height"));
    if (!(w > 0 && w === h))
      fail(`${route}: an icon is ${icon.open.get("width")} x ${icon.open.get("height")}`);
    else if (size !== undefined && w !== size)
      fail(`${route}: an icon is ${w} x ${h}, expected ${size} x ${size}`);
    const slug = byPaths.get(icon.paths.join("\n"));
    if (!slug) {
      fail(`${route}: an icon's path data matches no sign in the list`);
      continue;
    }
    drawn.push(slug);
  }

  // the two signs of the pair page's address (both are there on every page PAIR matches)
  const a = pair?.groups?.a;
  const b = pair?.groups?.b;
  const want = a === undefined || b === undefined ? [] : a === b ? [a] : [a, b];
  if (drawn.length === 0) {
    if (pair) fail(`${route}: draws nothing, expected ${want.join(",")}`);
    continue;
  }
  pagesWithIcons += 1;

  if (pair && drawn.join(",") !== want.join(",")) {
    fail(`${route}: draws ${drawn.join(",")}, expected ${want.join(",")}`);
  }
  // a hub draws every sign once
  if (HUBS.has(route)) {
    hubsSeen.add(route);
    if ([...drawn].sort().join(",") !== [...ZODIAC_ICONS.map((i) => i.slug)].sort().join(",")) {
      fail(`${route}: hub draws ${drawn.join(",") || "nothing"}, expected all twelve signs once`);
    }
  }
}
for (const hub of HUBS)
  if (!hubsSeen.has(hub)) fail(`${hub} is not in dist/ or draws no sign (stale build?)`);

console.log(
  `Source: ${textFiles} tracked text file(s), ${sourceGlyphs} glyph(s)`,
  `| Build: ${htmlFiles} public HTML page(s), ${pagesWithIcons} with icons, ${iconCount} icon(s), hubs ${hubsSeen.size}/4 | wheel ${WHEEL}`,
);
if (failures.length) {
  console.log(`Failures (${failures.length}${failures.length >= 40 ? "+" : ""}):`);
  for (const f of failures) console.log(`  ${f}`);
  console.log("\nZodiac icon gate: FAILED");
} else {
  console.log("Zodiac icon gate: passed");
}
process.exit(failures.length ? 1 : 0);
