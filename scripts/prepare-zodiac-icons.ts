/**
 * prepare-zodiac-icons.ts — regenerates the zodiac icon list from the Tabler Icons
 * source files (docs/plan/zodiac-icons.md).
 *
 * Checks the twelve Tabler zodiac SVGs of one upstream tag and, only if every file
 * is clean, writes the icon list (src/lib/zodiac-icons.ts) and the licence notice
 * (src/lib/LICENSE-tabler-icons.txt). The path data is copied by the program, so
 * nothing is typed by hand; the tag and its commit are given on the command line,
 * so the two files never name a version nobody chose. The list goes through the
 * repo's formatter (`bun x biome format`) by its standard input and only the
 * formatted text is written, so the file comes out as the committed one does — and
 * a formatter that cannot run leaves both files untouched.
 * Not part of the build: run it by hand when the icon set is to be updated, then
 * compare the two written files with the committed ones — `bun test scripts` pins
 * the path data of v3.59.0 and fails on a new tag.
 *
 * Run from the frontend folder:
 *   bun scripts/prepare-zodiac-icons.ts <folder> <tag> <commit of that tag>
 * <folder> holds the zodiac-*.svg files and LICENSE of one tag of
 * https://github.com/tabler/tabler-icons, as downloaded (flat). Example:
 *   bun scripts/prepare-zodiac-icons.ts ../upstream v3.59.0 c703485ba549bed90bbaae32d87b74f794f97f9f
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

// The tag the unit test pins: scripts/zodiac-icons.test.ts holds a digest per sign.
const PINNED = { tag: "v3.59.0", commit: "c703485ba549bed90bbaae32d87b74f794f97f9f" };

const FOLDER = process.argv[2] ?? "";
const TAG = process.argv[3] ?? "";
const COMMIT = process.argv[4] ?? "";
if (!FOLDER || !/^v\d+\.\d+\.\d+$/.test(TAG) || !/^[0-9a-f]{40}$/.test(COMMIT)) {
  console.error("usage: bun scripts/prepare-zodiac-icons.ts <folder> <tag> <commit of that tag>");
  console.error("  <folder>: the downloaded zodiac-*.svg files and LICENSE of that tag");
  console.error(
    `  example: bun scripts/prepare-zodiac-icons.ts ../upstream ${PINNED.tag} ${PINNED.commit}`,
  );
  process.exit(2);
}
const UPSTREAM = resolve(FOLDER);
const FRONTEND = resolve(import.meta.dir, "..");

// Wheel order. Sanskrit names as the owner's brief spells them.
const SIGNS: [slug: string, sa: string, en: string][] = [
  ["aries", "Mesh", "Aries"],
  ["taurus", "Vrishabha", "Taurus"],
  ["gemini", "Mithun", "Gemini"],
  ["cancer", "Karka", "Cancer"],
  ["leo", "Simha", "Leo"],
  ["virgo", "Kanya", "Virgo"],
  ["libra", "Tula", "Libra"],
  ["scorpio", "Vrishchika", "Scorpio"],
  ["sagittarius", "Dhanu", "Sagittarius"],
  ["capricorn", "Makar", "Capricorn"],
  ["aquarius", "Kumbha", "Aquarius"],
  ["pisces", "Meen", "Pisces"],
];

// The only wrapper the component reproduces.
const WRAPPER: Record<string, string> = {
  xmlns: "http://www.w3.org/2000/svg",
  width: "24",
  height: "24",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": "2",
  "stroke-linecap": "round",
  "stroke-linejoin": "round",
};

type Icon = { slug: string; sa: string; en: string; tabler: string; paths: string[] };

/** Return the path list of one upstream file, or throw with the reason. */
function readIcon(slug: string): string[] {
  const name = `zodiac-${slug}.svg`;
  let text: string;
  try {
    text = readFileSync(join(UPSTREAM, name), "utf8");
  } catch {
    throw new Error(`${name}: cannot read`);
  }
  // The upstream files start with a <!-- tags / category / version --> comment.
  const body = text.replace(/^\s*<!--[\s\S]*?-->\s*/, "");
  const open = body.match(/^\s*<svg\s+([^>]*?)>([\s\S]*)<\/svg>\s*$/);
  if (!open) throw new Error(`${name}: no single <svg> element`);

  // 1. The wrapper carries exactly the expected attributes.
  const attrs: Record<string, string> = {};
  for (const m of open[1].matchAll(/([a-zA-Z-]+)="([^"]*)"/g)) attrs[m[1]] = m[2];
  const keys = Object.keys(attrs).sort();
  const want = Object.keys(WRAPPER).sort();
  if (keys.join() !== want.join()) throw new Error(`${name}: wrapper keys ${keys.join()}`);
  for (const key of want) {
    if (attrs[key] !== WRAPPER[key]) throw new Error(`${name}: ${key}="${attrs[key]}"`);
  }

  // 2. Inside the wrapper: <path d="…" /> elements and nothing else.
  const PATH = /<path\s+d="([^"]*)"\s*\/>/g;
  const inner = open[2];
  const paths = [...inner.matchAll(PATH)].map((m) => m[1]);
  const leftovers = inner.replace(PATH, "").trim();
  if (leftovers !== "") throw new Error(`${name}: other content "${leftovers.slice(0, 60)}"`);
  if (paths.length === 0) throw new Error(`${name}: no paths`);
  for (const d of paths) {
    if (!/^[\x20-\x7e]+$/.test(d)) throw new Error(`${name}: odd character in a path`);
  }
  return paths;
}

const icons: Icon[] = SIGNS.map(([slug, sa, en]) => ({
  slug,
  sa,
  en,
  tabler: `zodiac-${slug}`,
  paths: readIcon(slug),
}));

const q = JSON.stringify;
const rows = icons
  .map(
    (i) =>
      `  {\n    slug: ${q(i.slug)},\n    sa: ${q(i.sa)},\n    en: ${q(i.en)},\n    tabler: ${q(i.tabler)},\n    paths: [${i.paths.map((d) => q(d)).join(", ")}],\n  },`,
  )
  .join("\n");

const listFile = `/**
 * The twelve zodiac signs and their icons — the one list \`ZodiacIcon\` draws from.
 * Wheel order, the same as ZODIAC_SIGNS (zodiac-signs.ts) and HOROSCOPE_SIGNS
 * (horoscope-routes.ts).
 *
 * \`paths\` holds the \`d\` attribute of every \`<path>\` of the Tabler Icons "zodiac"
 * outline set, copied unchanged: https://github.com/tabler/tabler-icons, tag
 * ${TAG}, MIT licence. The licence notice is in LICENSE-tabler-icons.txt beside
 * this file.
 *
 * \`sa\` is the Sanskrit name in Latin letters as the site writes it (Mesh,
 * Vrishabha…), \`en\` the Western name (Aries, Taurus…), \`slug\` the key the
 * routes use.
 */
export interface ZodiacIconMeta {
  slug: string;
  /** Sanskrit name, Latin letters. */
  sa: string;
  /** Western name. */
  en: string;
  /** Name of the upstream icon, for reference. */
  tabler: string;
  /** \`d\` attribute of every \`<path>\` in the upstream SVG, in order. */
  paths: string[];
}

export const ZODIAC_ICONS: ZodiacIconMeta[] = [
${rows}
];

// Every name a caller may use for a sign: slug, Sanskrit and Western.
const BY_NAME = new Map<string, ZodiacIconMeta>();
for (const icon of ZODIAC_ICONS) {
  for (const name of [icon.slug, icon.sa, icon.en]) {
    BY_NAME.set(name.toLowerCase(), icon);
  }
}

/**
 * The icon for a sign, given its slug (\`aries\`), Sanskrit name (\`Mesh\`) or
 * Western name (\`Aries\`) in any letter case. Returns undefined for anything else.
 */
export function zodiacIcon(sign: unknown): ZodiacIconMeta | undefined {
  if (typeof sign !== "string") return undefined;
  return BY_NAME.get(sign.trim().toLowerCase());
}
`;

const license = readFileSync(join(UPSTREAM, "LICENSE"), "utf8").replace(/\s+$/, "");
if (!license.startsWith("MIT License") || !license.includes("Paweł Kuna")) {
  throw new Error("LICENSE: unexpected text");
}
const licenseFile = `Tabler Icons — licence notice

Source:   https://github.com/tabler/tabler-icons
Version:  ${TAG} (commit ${COMMIT})
Used for: the twelve zodiac icons in src/lib/zodiac-icons.ts
          (icons/outline/zodiac-*.svg at that tag; path data copied unchanged)

The upstream LICENSE file follows, unchanged.

${license}
`;

/**
 * The list as the repo's formatter shapes it. The text goes in through the
 * formatter's standard input under the path the file will have, so the project's
 * formatter settings apply and nothing is written here. The formatter is the one
 * installed in the frontend folder; the script refuses rather than let `bun x`
 * fetch one.
 */
function format(source: string): string {
  const bin = join(FRONTEND, "node_modules", ".bin");
  if (!["biome", "biome.exe", "biome.bunx"].some((name) => existsSync(join(bin, name)))) {
    throw new Error(
      "the formatter (biome) is not installed — run `bun install` in the frontend folder first; nothing was written",
    );
  }
  const run = Bun.spawnSync(
    [process.execPath, "x", "biome", "format", "--stdin-file-path=src/lib/zodiac-icons.ts"],
    {
      cwd: FRONTEND,
      stdin: Buffer.from(source, "utf8"),
    },
  );
  if (run.exitCode !== 0) {
    throw new Error(
      `the formatter did not accept the list (exit ${run.exitCode}): ${run.stderr.toString().trim().slice(0, 200)}`,
    );
  }
  return run.stdout.toString();
}

// Everything is checked and formatted before the first byte is written.
const formattedList = format(listFile);
mkdirSync(join(FRONTEND, "src", "lib"), { recursive: true });
writeFileSync(join(FRONTEND, "src", "lib", "zodiac-icons.ts"), formattedList);
writeFileSync(join(FRONTEND, "src", "lib", "LICENSE-tabler-icons.txt"), licenseFile);

for (const i of icons) console.log(`${i.tabler}: ${i.paths.length} path(s)`);
console.log(
  `wrote src/lib/zodiac-icons.ts (formatted) and src/lib/LICENSE-tabler-icons.txt for ${TAG}`,
);
if (TAG !== PINNED.tag || COMMIT !== PINNED.commit) {
  console.log(
    `Reminder: the unit test pins ${PINNED.tag}. Compare the old and the new list sign by sign, then update the DIGESTS table in scripts/zodiac-icons.test.ts and the Tabler row of THIRD_PARTY_LICENSES.md.`,
  );
}
