/**
 * Site-wide language core (S24 / S27). The site is bilingual under a mechanical
 * prefix scheme: every public EN route has a Hindi twin at the same path
 * under /hi (e.g. /kundli/ ↔ /hi/kundli/, /astrology/learn/<slug>/ ↔
 * /hi/astrology/learn/<slug>/). One source of truth decides:
 *  - which language a path IS (langFromPath),
 *  - where its counterpart lives (hiPathOf / enPathOf),
 *  - which hrefs stay untranslated (hasHiTwin) — deep blog routes use explicit
 *    translation slugs via Base's langSwitch prop; /blog itself has a twin.
 * withLang() is the one helper every component uses to keep a visitor's
 * language sticky across navigation.
 *
 * Admin/coming-soon are chrome-less or internal — never translated.
 */

import { isFileHref, navPath } from "./public-path";

export type Lang = "en" | "hi";

/** Path prefixes whose deep routes have NO mechanical /hi twin (blog articles
 * pass explicit langSwitch because slugs can differ; /blog itself — the
 * listing hub — DOES have one). Admin is internal chrome. Learn articles DO
 * share slugs under /hi/astrology/learn/<slug>/ (S27) and also pass explicit
 * langSwitch from the API translations array. */
const NO_TWIN_EXACT = new Set(["/coming-soon"]);
const NO_TWIN_PREFIXES = ["/blog/", "/admin"];

/** "/hi/…" (with or without trailing slash) → "hi"; everything else → "en". */
export function langFromPath(path: string): Lang {
  return path === "/hi" || path === "/hi/" || path.startsWith("/hi/") ? "hi" : "en";
}

/** EN counterpart of a path (strips the /hi prefix); EN paths pass through. */
export function enPathOf(path: string): string {
  if (path === "/hi" || path === "/hi/") return "/";
  if (path.startsWith("/hi/")) return path.slice(3) || "/";
  return path;
}

/** Hindi twin of an EN path ("/" → "/hi/", "/kundli" → "/hi/kundli"). */
export function hiPathOf(enPath: string): string {
  if (enPath === "/" || enPath === "") return "/hi/";
  return `/hi${enPath}`;
}

/** Does this EN path have a prerendered Hindi twin? (blog deep routes resolve
 * via explicit langSwitch; hubs and learn articles twin mechanically.) Astro
 * page paths carry a trailing slash ("/blog/"), so it is normalized before
 * matching. */
export function hasHiTwin(enPath: string): boolean {
  const stripped = enPath.split("#")[0].split("?")[0].replace(/\/+$/, "");
  const clean = stripped === "" ? "/" : stripped;
  if (clean === "/" || clean === "/blog") return true;
  if (NO_TWIN_EXACT.has(clean)) return false;
  return !NO_TWIN_PREFIXES.some((p) => clean.startsWith(p));
}

/** Split "#fragment" off an href (query strings are not used on public pages). */
function splitHash(href: string): [string, string] {
  const i = href.indexOf("#");
  return i === -1 ? [href, ""] : [href.slice(0, i), href.slice(i + 1)];
}

/**
 * Keep the visitor's language: on a Hindi page, internal hrefs to routes with
 * twins are rewritten to their /hi twin. Blog articles, admin and
 * external/anchor/mailto links are returned unchanged — never a dead link,
 * never a fabricated URL. On English pages hrefs used to pass through
 * untouched; they are now trailing-slash normalised first (S33, navPath), so
 * the ~40 bare hrefs every page shipped no longer cost a 301 each.
 */
export function withLang(href: string, currentPath: string): string {
  const slashed = navPath(href);
  if (langFromPath(currentPath) !== "hi" || isFileHref(slashed)) return slashed;
  const [path, frag] = splitHash(slashed);
  if (!path.startsWith("/")) return slashed; // external / mailto / tel / pure anchor
  if (!hasHiTwin(path)) return slashed; // blog article etc. — stays EN by policy
  return hiPathOf(path) + (frag ? `#${frag}` : "");
}

/** The language switcher targets for the CURRENT page (Base.astro). */
export function switcherHrefs(currentPath: string): { en: string; hi: string } {
  const lang = langFromPath(currentPath);
  const en = enPathOf(currentPath);
  if (lang === "hi") return { en, hi: currentPath };
  // EN side: blog deep routes without explicit langSwitch fall back to their
  // Hindi hub (never /hi/ home for a page whose twin lives elsewhere).
  const hi = hasHiTwin(en) ? hiPathOf(en) : "/hi/blog/";
  return { en: currentPath, hi };
}
