/**
 * Unit tests for the link helpers (Epic 15 — S33 AC6).
 *   bun test scripts/nav-path.test.ts
 */
import { describe, expect, test } from "bun:test";
import { withLang } from "../src/lib/i18n";
import { slashInternalLinks } from "../src/lib/legal-content";
import { isFileHref, navPath } from "../src/lib/public-path";

describe("navPath", () => {
  test("bare route gets a trailing slash", () => {
    expect(navPath("/consultations")).toBe("/consultations/");
    expect(navPath("/calculators/sade-sati")).toBe("/calculators/sade-sati/");
  });

  test("already slashed route is unchanged", () => {
    expect(navPath("/blog/")).toBe("/blog/");
    expect(navPath("/horoscope/aries/daily/")).toBe("/horoscope/aries/daily/");
  });

  test("file paths are untouched", () => {
    expect(navPath("/blog/rss.xml")).toBe("/blog/rss.xml");
    expect(navPath("/manifest.webmanifest")).toBe("/manifest.webmanifest");
    expect(navPath("/images/og/default-en.png")).toBe("/images/og/default-en.png");
  });

  test("hash and query are kept after the slash", () => {
    expect(navPath("/consultations#book")).toBe("/consultations/#book");
    expect(navPath("/poojan#book")).toBe("/poojan/#book");
    expect(navPath("/blog?page=2")).toBe("/blog/?page=2");
    expect(navPath("/blog/?page=2#x")).toBe("/blog/?page=2#x");
  });

  test("bare root, external, mailto, tel and pure anchors are untouched", () => {
    expect(navPath("/")).toBe("/");
    expect(navPath("https://example.com/a")).toBe("https://example.com/a");
    expect(navPath("//cdn.example.com/x")).toBe("//cdn.example.com/x");
    expect(navPath("mailto:x@example.com")).toBe("mailto:x@example.com");
    expect(navPath("tel:+91")).toBe("tel:+91");
    expect(navPath("#top")).toBe("#top");
  });

  test("a dot inside a directory segment is not a file", () => {
    expect(navPath("/blog/some.post-title")).toBe("/blog/some.post-title/");
  });
});

describe("isFileHref", () => {
  test("recognises files with a 2–5 letter extension", () => {
    expect(isFileHref("/blog/rss.xml")).toBe(true);
    expect(isFileHref("/favicon.ico")).toBe(true);
    expect(isFileHref("/manifest.webmanifest")).toBe(true);
    expect(isFileHref("/blog/rss.xml?v=2")).toBe(true);
  });

  test("routes, external and non-root hrefs are not files", () => {
    expect(isFileHref("/blog/")).toBe(false);
    expect(isFileHref("/calculators/numerology")).toBe(false);
    expect(isFileHref("https://example.com/a.xml")).toBe(false);
    expect(isFileHref("#top")).toBe(false);
    expect(isFileHref("/blog/some.post-title")).toBe(false);
  });
});

describe("withLang", () => {
  test("English pages get the slash normalisation", () => {
    expect(withLang("/consultations", "/")).toBe("/consultations/");
    expect(withLang("/blog", "/kundli/")).toBe("/blog/");
  });

  test("Hindi pages get the twin and the slash", () => {
    expect(withLang("/consultations", "/hi/")).toBe("/hi/consultations/");
    expect(withLang("/calculators/sade-sati#x", "/hi/kundli/")).toBe(
      "/hi/calculators/sade-sati/#x",
    );
  });

  test("files are never translated", () => {
    expect(withLang("/blog/rss.xml", "/hi/")).toBe("/blog/rss.xml");
  });

  test("routes without a twin stay English", () => {
    expect(withLang("/blog/some-post", "/hi/")).toBe("/blog/some-post/");
    expect(withLang("/coming-soon", "/hi/")).toBe("/coming-soon/");
  });

  test("external, mailto and pure anchors pass through", () => {
    expect(withLang("https://example.com", "/hi/")).toBe("https://example.com");
    expect(withLang("mailto:x@example.com", "/hi/")).toBe("mailto:x@example.com");
    expect(withLang("#top", "/hi/")).toBe("#top");
  });
});

describe("slashInternalLinks (authored HTML in legal documents)", () => {
  test("bare route links get a slash, files and anchors are kept", () => {
    expect(
      slashInternalLinks(
        'see <a href="/refund">refund</a> and <a href="/terms#grievance">terms</a>',
      ),
    ).toBe('see <a href="/refund/">refund</a> and <a href="/terms/#grievance">terms</a>');
    expect(
      slashInternalLinks(
        '<a href="/hi/blog/rss.xml">feed</a> <a href="/">home</a> <a href="/privacy/#children">x</a>',
      ),
    ).toBe(
      '<a href="/hi/blog/rss.xml">feed</a> <a href="/">home</a> <a href="/privacy/#children">x</a>',
    );
  });

  test("external and relative links are untouched", () => {
    const html =
      '<a href="https://vyotish.com/refund">x</a> <a href="mailto:a@b.c">m</a> <a href="#top">t</a> <a href="/blog/post-title">p</a>';
    expect(slashInternalLinks(html)).toBe(
      '<a href="https://vyotish.com/refund">x</a> <a href="mailto:a@b.c">m</a> <a href="#top">t</a> <a href="/blog/post-title/">p</a>',
    );
  });
});
