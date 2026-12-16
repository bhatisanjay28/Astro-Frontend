/**
 * The twelve zodiac signs and their icons — the one list `ZodiacIcon` draws from.
 * Wheel order, the same as ZODIAC_SIGNS (zodiac-signs.ts) and HOROSCOPE_SIGNS
 * (horoscope-routes.ts).
 *
 * `paths` holds the `d` attribute of every `<path>` of the Tabler Icons "zodiac"
 * outline set, copied unchanged: https://github.com/tabler/tabler-icons, tag
 * v3.59.0, MIT licence. The licence notice is in LICENSE-tabler-icons.txt beside
 * this file.
 *
 * `sa` is the Sanskrit name in Latin letters as the site writes it (Mesh,
 * Vrishabha…), `en` the Western name (Aries, Taurus…), `slug` the key the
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
  /** `d` attribute of every `<path>` in the upstream SVG, in order. */
  paths: string[];
}

export const ZODIAC_ICONS: ZodiacIconMeta[] = [
  {
    slug: "aries",
    sa: "Mesh",
    en: "Aries",
    tabler: "zodiac-aries",
    paths: ["M12 5a5 5 0 1 0 -4 8", "M16 13a5 5 0 1 0 -4 -8", "M12 21l0 -16"],
  },
  {
    slug: "taurus",
    sa: "Vrishabha",
    en: "Taurus",
    tabler: "zodiac-taurus",
    paths: ["M6 3a6 6 0 0 0 12 0", "M6 15a6 6 0 1 0 12 0a6 6 0 1 0 -12 0"],
  },
  {
    slug: "gemini",
    sa: "Mithun",
    en: "Gemini",
    tabler: "zodiac-gemini",
    paths: ["M3 3a21 21 0 0 0 18 0", "M3 21a21 21 0 0 1 18 0", "M7 4.5l0 15", "M17 4.5l0 15"],
  },
  {
    slug: "cancer",
    sa: "Karka",
    en: "Cancer",
    tabler: "zodiac-cancer",
    paths: [
      "M3 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",
      "M15 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",
      "M3 12a10 6.5 0 0 1 14 -6.5",
      "M21 12a10 6.5 0 0 1 -14 6.5",
    ],
  },
  {
    slug: "leo",
    sa: "Simha",
    en: "Leo",
    tabler: "zodiac-leo",
    paths: [
      "M13 17a4 4 0 1 0 8 0",
      "M3 16a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",
      "M7 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0",
      "M7 7c0 3 2 5 2 9",
      "M15 7c0 4 -2 6 -2 10",
    ],
  },
  {
    slug: "virgo",
    sa: "Kanya",
    en: "Virgo",
    tabler: "zodiac-virgo",
    paths: [
      "M3 4a2 2 0 0 1 2 2v9",
      "M5 6a2 2 0 0 1 4 0v9",
      "M9 6a2 2 0 0 1 4 0v10a7 5 0 0 0 7 5",
      "M12 21a7 5 0 0 0 7 -5v-2a3 3 0 0 0 -6 0",
    ],
  },
  {
    slug: "libra",
    sa: "Tula",
    en: "Libra",
    tabler: "zodiac-libra",
    paths: ["M5 20l14 0", "M5 17h5v-.3a7 7 0 1 1 4 0v.3h5"],
  },
  {
    slug: "scorpio",
    sa: "Vrishchika",
    en: "Scorpio",
    tabler: "zodiac-scorpio",
    paths: [
      "M3 4a2 2 0 0 1 2 2v9",
      "M5 6a2 2 0 0 1 4 0v9",
      "M9 6a2 2 0 0 1 4 0v10a3 3 0 0 0 3 3h5l-3 -3m0 6l3 -3",
    ],
  },
  {
    slug: "sagittarius",
    sa: "Dhanu",
    en: "Sagittarius",
    tabler: "zodiac-sagittarius",
    paths: ["M4 20l16 -16", "M13 4h7v7", "M6.5 12.5l5 5"],
  },
  {
    slug: "capricorn",
    sa: "Makar",
    en: "Capricorn",
    tabler: "zodiac-capricorn",
    paths: [
      "M4 4a3 3 0 0 1 3 3v9",
      "M7 7a3 3 0 0 1 6 0v11a3 3 0 0 1 -3 3",
      "M13 17a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",
    ],
  },
  {
    slug: "aquarius",
    sa: "Kumbha",
    en: "Aquarius",
    tabler: "zodiac-aquarius",
    paths: ["M3 10l3 -3l3 3l3 -3l3 3l3 -3l3 3", "M3 17l3 -3l3 3l3 -3l3 3l3 -3l3 3"],
  },
  {
    slug: "pisces",
    sa: "Meen",
    en: "Pisces",
    tabler: "zodiac-pisces",
    paths: ["M5 3a21 21 0 0 1 0 18", "M19 3a21 21 0 0 0 0 18", "M5 12l14 0"],
  },
];

// Every name a caller may use for a sign: slug, Sanskrit and Western.
const BY_NAME = new Map<string, ZodiacIconMeta>();
for (const icon of ZODIAC_ICONS) {
  for (const name of [icon.slug, icon.sa, icon.en]) {
    BY_NAME.set(name.toLowerCase(), icon);
  }
}

/**
 * The icon for a sign, given its slug (`aries`), Sanskrit name (`Mesh`) or
 * Western name (`Aries`) in any letter case. Returns undefined for anything else.
 */
export function zodiacIcon(sign: unknown): ZodiacIconMeta | undefined {
  if (typeof sign !== "string") return undefined;
  return BY_NAME.get(sign.trim().toLowerCase());
}
