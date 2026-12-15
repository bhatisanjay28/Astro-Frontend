/**
 * Blog listing aggregation (bilingual redesign) — one build-time pass per
 * edition (en | hi): pages through the public API, counts published posts
 * per category (via category id → edition slug) and picks the featured
 * article. Fail-soft like every other content helper.
 */
import {
  type BlogCategory,
  type BlogPostSummary,
  categoryForLang,
  fetchAllBlogPosts,
  fetchBlogCategories,
  fetchBlogPosts,
  fetchBlogTags,
} from "./content";
import { navPath, publicPath } from "./public-path";

let publishedSlugs: Promise<{ en: Set<string>; hi: Set<string> }> | undefined;

export async function articleLinkResolver(lang: "en" | "hi") {
  publishedSlugs ??= Promise.all([fetchAllBlogPosts("en"), fetchAllBlogPosts("hi")]).then(
    ([en, hi]) => ({
      en: new Set(en?.posts.map((post) => post.slug)),
      hi: new Set(hi?.posts.map((post) => post.slug)),
    }),
  );
  const slugs = await publishedSlugs;
  return (href: string) => {
    const match =
      /^(?:(?:https:\/\/vyotish\.com)?\/?(?:hi\/)?blog\/(?:hi\/)?|(?:\.\/)?(?:hi\/)?)([^/?#]+)\/?([?#].*)?$/.exec(
        href,
      );
    if (match?.[1]) {
      let slug: string;
      try {
        slug = decodeURIComponent(match[1]);
      } catch {
        return href;
      }
      const other = lang === "en" ? "hi" : "en";
      const target = slugs[lang].has(slug) ? lang : slugs[other].has(slug) ? other : null;
      if (target)
        return `${target === "hi" ? "/hi" : ""}/blog/${encodeURIComponent(slug)}/${match[2] ?? ""}`;
    }
    const tool =
      /^\.?\/?(hi\/(?:kundli|matching|muhurat|panchang|calculators)(?:\/[a-z0-9-]+)*\/?)([?#].*)?$/i.exec(
        href,
      );
    return tool?.[1] ? publicPath(`/${tool[1]}`) + (tool[2] ?? "") : navPath(href);
  };
}

export const MIN_INDEXED_POSTS = 3;

export function isBlogTagSlug(slug: string): boolean {
  return /^[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:-[\p{L}\p{N}][\p{L}\p{M}\p{N}]*)*$/u.test(slug);
}

export async function fetchPublishedBlogTags(perPage = 1) {
  const tags = (await fetchBlogTags()) ?? [];
  const archives = await Promise.all(
    tags
      .filter(({ slug }) => isBlogTagSlug(slug))
      .map(async (tag) => ({
        tag,
        listing: await fetchBlogPosts({ tag: tag.slug, perPage }),
      })),
  );
  return archives.flatMap(({ tag, listing }) =>
    listing?.posts.length ? [{ tag, ...listing }] : [],
  );
}

export interface BlogEdition {
  lang: "en" | "hi";
  categories: BlogCategory[];
  posts: BlogPostSummary[];
  total: number;
  /** published-post count keyed by the EDITION's own category slug */
  counts: Record<string, number>;
  featured: BlogPostSummary | null;
  /** category id → edition category name (for client-side card labels) */
  catNames: Record<string, string>;
}

export async function fetchBlogEdition(lang: "en" | "hi"): Promise<BlogEdition | null> {
  const categories = (await fetchBlogCategories()) ?? [];
  // page through the full published set for this edition
  const posts: BlogPostSummary[] = [];
  let total = 0;
  for (let page = 1; page <= 20; page += 1) {
    const res = await fetchBlogPosts({ page, perPage: 50, lang });
    if (!res) {
      if (page === 1) return null; // API down — honest empty state upstream
      break;
    }
    total = res.total;
    posts.push(...res.posts);
    if (posts.length >= res.total || res.posts.length === 0) break;
  }

  const counts: Record<string, number> = {};
  const catNames: Record<string, string> = {};
  for (const cat of categories) {
    catNames[cat.id ?? cat.slug] = categoryForLang(cat, lang).name;
  }
  for (const p of posts) {
    const cat =
      categories.find((c) => c.id && c.id === p.category_id) ??
      categories.find((c) => c.slug === p.category_id);
    if (cat)
      counts[categoryForLang(cat, lang).slug] = (counts[categoryForLang(cat, lang).slug] ?? 0) + 1;
  }

  const featured = posts.find((p) => p.is_featured) ?? null;
  return { lang, categories, posts, total, counts, featured, catNames };
}

/** Category filter applied in-memory (getStaticPaths passes edition slices
 * as props — no per-page API calls). Categories without an id (API
 * degradation) cannot be matched — their pages render the honest empty
 * state rather than a fabricated list. */
export function postsOfCategory(edition: BlogEdition, categoryId?: string): BlogPostSummary[] {
  if (!categoryId) return [];
  return edition.posts.filter((p) => p.category_id === categoryId);
}

/** JSON for an inline <script type="application/json"> block: `<` is escaped
 * as \u003c so a string containing "</script>" (admin-authored category
 * names are untrusted per D13) cannot terminate the element early —
 * review [R-P2-7]. JSON.parse reverses the escape transparently. */
export function jsonForScript(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\u003c");
}
