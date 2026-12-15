/**
 * Blog listing island — bilingual redesign (replaces blog-search.ts).
 * Drives the four client behaviours of the redesigned listing:
 *   1. mobile sidebar toggle (data-blog-side-toggle → aside[data-blog-sidebar])
 *   2. load-more pagination (data-blog-more → API page=N, appends cards)
 *   3. search (form[data-blog-search] → API q=, replaces the grid)
 *   4. clear search (data-blog-clear → back to the server-rendered state)
 * All state comes from data attributes set by the page (api base, edition
 * language, category, per-page) — the script never hardcodes categories,
 * slugs or chrome strings; dicts come from lib/i18n/hubs. Card markup
 * mirrors components/blog/PostCard.astro (is:global styles) — keep in sync.
 */
import { BLOG_CARD, BLOG_SEARCH, BLOG_UI } from "../lib/i18n/hubs";

interface SearchPost {
  slug: string;
  title: string;
  excerpt: string | null;
  featured_image_url: string | null;
  alt_text: string | null;
  publish_at: string | null;
  reading_minutes: number | null;
  category_id?: string | null;
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function initListing(root: HTMLElement): void {
  const lang = document.documentElement.lang === "hi" ? "hi" : "en";
  const tCard = BLOG_CARD[lang];
  const tUI = BLOG_UI[lang];
  const tSearch = BLOG_SEARCH[lang];
  const baseHref = lang === "hi" ? "/hi/blog" : "/blog";

  // ---- 1. mobile sidebar toggle ----
  const toggle = root.querySelector<HTMLButtonElement>("[data-blog-side-toggle]");
  const sidebar = root.querySelector<HTMLElement>("[data-blog-sidebar]");
  if (toggle && sidebar) {
    toggle.addEventListener("click", () => {
      const open = sidebar.hasAttribute("data-open");
      if (open) sidebar.removeAttribute("data-open");
      else sidebar.setAttribute("data-open", "");
      toggle.setAttribute("aria-expanded", String(!open));
    });
  }

  // ---- card renderer (mirror of PostCard.astro markup) ----
  const dateFmt = new Intl.DateTimeFormat(tCard.locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  let catNames: Record<string, string> = {};
  const catEl = root.querySelector<HTMLElement>("[data-blog-cat-names]");
  if (catEl) {
    try {
      catNames = JSON.parse(catEl.textContent ?? "{}") as Record<string, string>;
    } catch {
      catNames = {};
    }
  }

  function cardHtml(p: SearchPost): string {
    const cat = p.category_id ? catNames[p.category_id] : undefined;
    const img = p.featured_image_url
      ? `<img src="${esc(p.featured_image_url)}" alt="" loading="lazy" width="640" height="360" onerror="this.style.display='none'" />`
      : `<span class="b-card-media-fallback material-symbols-outlined" aria-hidden="true">auto_stories</span>`;
    const date = p.publish_at ? dateFmt.format(new Date(p.publish_at)) : "";
    const minutes = p.reading_minutes ?? null;
    const meta = [
      date ? `<time datetime="${esc(p.publish_at ?? "")}">${esc(date)}</time>` : "",
      minutes !== null ? `<span>${minutes} ${esc(tCard.readSuf)}</span>` : "",
    ]
      .filter(Boolean)
      .join("");
    return [
      `<a class="b-card" href="${baseHref}/${esc(p.slug)}/">`,
      `<span class="b-card-media">${img}</span>`,
      `<span class="b-card-body">`,
      cat ? `<span class="b-card-cat">${esc(cat)}</span>` : "",
      `<span class="b-card-title">${esc(p.title)}</span>`,
      p.excerpt ? `<span class="b-card-excerpt">${esc(p.excerpt)}</span>` : "",
      `<span class="b-card-meta">${meta}</span>`,
      `</span></a>`,
    ].join("");
  }

  // ---- shared fetch helpers ----
  const form = root.querySelector<HTMLFormElement>("[data-blog-search]");
  const grid = root.querySelector<HTMLElement>("[data-blog-grid]");
  const more = root.querySelector<HTMLButtonElement>("[data-blog-more]");
  const summary = root.querySelector<HTMLElement>("[data-blog-summary]");
  const heading = root.querySelector<HTMLElement>("[data-blog-heading]");
  const featured = root.querySelector<HTMLElement>("[data-blog-featured]");
  const clear = root.querySelector<HTMLButtonElement>("[data-blog-clear]");
  if (!form || !grid) return;

  const apiBase = form.dataset.apiBase ?? "";
  const perPage = Number(more?.dataset.perPage ?? "10") || 10;
  let nextPage = Number(more?.dataset.page ?? "2") || 2;
  const total = Number(more?.dataset.total ?? "0") || 0;
  const langQ = lang === "hi" ? "&lang=hi" : "&lang=en";
  // load-more + clear-restore continue the CATEGORY grid (edition + category
  // filter, read from the page root); search is site-wide within the edition
  // — categories never hide matches
  const catQ = root.dataset.blogCategory
    ? `&category=${encodeURIComponent(root.dataset.blogCategory)}`
    : "";

  function shownCount(): number {
    // the featured block counts as shown while visible (hidden during search)
    const featuredShown = featured && !featured.hidden ? 1 : 0;
    return featuredShown + (grid?.querySelectorAll(".b-card").length ?? 0);
  }
  function refreshSummary(): void {
    if (summary) summary.textContent = tUI.showing(shownCount(), total);
    if (more && total > 0) {
      more.toggleAttribute("hidden", shownCount() >= total);
    }
  }

  const postsUrl = (extra: string): string =>
    `${apiBase}/api/v1/blog/posts?per_page=${perPage}${langQ}${extra}`;
  const moreUrl = (page: number): string => postsUrl(`&page=${page}${catQ}`);

  // ---- 2. load-more ----
  more?.addEventListener("click", async () => {
    if (more.getAttribute("busy") === "1") return;
    more.setAttribute("busy", "1");
    try {
      const res = await fetch(moreUrl(nextPage));
      const body = (await res.json()) as { data?: { posts?: SearchPost[] } };
      const posts = body.data?.posts ?? [];
      grid.insertAdjacentHTML("beforeend", posts.map(cardHtml).join(""));
      nextPage += 1;
      refreshSummary();
    } catch {
      more.setAttribute("hidden", "");
    } finally {
      more.removeAttribute("busy");
    }
  });

  // ---- 3/4. search + clear (independent of load-more — small category
  //      pages render no load-more button but keep search) ----
  if (summary && heading && clear) {
    const heading0 = heading.textContent ?? "";
    // the featured card's slug: API page 1 includes the featured post but
    // the server-rendered grid omits it — the clear-restore refetch must
    // keep that exclusion or the featured article appears twice (review
    // [R-P2-5])
    // the card href ends with a slash (S33), so trim before reading the slug
    const featuredHref = featured?.querySelector("a[href]")?.getAttribute("href") ?? "";
    const featuredSlug = featuredHref
      ? (featuredHref.replace(/\/+$/, "").split("/").pop() ?? null)
      : null;
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const q = (form.elements.namedItem("q") as HTMLInputElement | null)?.value.trim() ?? "";
      if (!q) return;
      // textContent is entity-safe — no escaping needed here
      heading.textContent = tSearch.searching(q);
      featured?.setAttribute("hidden", "");
      more?.setAttribute("hidden", "");
      summary.setAttribute("hidden", "");
      grid.innerHTML = "";
      clear.removeAttribute("hidden");
      try {
        const res = await fetch(postsUrl(`&q=${encodeURIComponent(q)}`));
        const body = (await res.json()) as { data?: { posts?: SearchPost[] } };
        const posts = body.data?.posts ?? [];
        heading.textContent =
          posts.length > 0 ? tSearch.results(posts.length, q) : tSearch.noMatch(q);
        grid.innerHTML = posts.map(cardHtml).join("");
      } catch {
        heading.textContent = tSearch.unavailable;
      }
    });

    clear.addEventListener("click", () => {
      clear.setAttribute("hidden", "");
      (form.elements.namedItem("q") as HTMLInputElement | null)?.focus();
      // restore the server-rendered state honestly: re-fetch page 1 through
      // the same renderer instead of caching a DOM snapshot. Pagination also
      // resets — load-more resumed at page N would silently skip pages 2..N-1
      nextPage = 2;
      heading.textContent = heading0;
      grid.innerHTML = "";
      featured?.removeAttribute("hidden");
      summary.removeAttribute("hidden");
      fetch(moreUrl(1))
        .then((r) => r.json())
        .then((body: { data?: { posts?: SearchPost[] } }) => {
          const posts = (body.data?.posts ?? []).filter((p) => p.slug !== featuredSlug);
          grid.innerHTML = posts.map(cardHtml).join("");
          refreshSummary();
        })
        .catch(() => {
          grid.innerHTML = "";
        });
    });
  }

  refreshSummary();
}

for (const el of document.querySelectorAll<HTMLElement>("[data-blog-listing]")) {
  initListing(el);
}
