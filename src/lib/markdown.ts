/**
 * Build-time markdown pipeline for blog articles (Epic 6.3).
 *
 * Stored markdown is admin-authored but still untrusted input by policy —
 * D13 pins sanitisation at RENDER time, so every render goes through
 * rehype-sanitize (default GitHub schema + ids preserved for the TOC)
 * before anything reaches HTML. rehype-slug assigns heading ids AFTER
 * sanitisation; a tiny collector then reads those ids so the table of
 * contents can never desync from the rendered anchors.
 */

import type { Element, Root } from "hast";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { editorialImageAlt } from "./image-alt";

export interface TocEntry {
  id: string;
  text: string;
  level: 2 | 3;
}

/** ids survive sanitisation (rehype-slug relies on them for anchors).
 * img gains `title` — the admin editor uses it as the figure caption. */
const schema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    h1: ["id"],
    h2: ["id"],
    h3: ["id"],
    h4: ["id"],
    h5: ["id"],
    h6: ["id"],
    img: [...(defaultSchema.attributes?.img ?? []), "title"],
  },
};

/** Standalone images become figures: `<p><img title="caption"></p>` wraps
 * into `<figure><img><figcaption>caption</figcaption></figure>` so article
 * images can carry a visible caption (bilingual redesign RTE). Images with
 * surrounding inline text stay inline. */
function wrapFigures(node: Element | Root): void {
  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i];
    if (child.type !== "element") continue;
    const first = child.children[0];
    if (
      child.tagName === "p" &&
      child.children.length === 1 &&
      first?.type === "element" &&
      first.tagName === "img"
    ) {
      const fig: Element = {
        type: "element",
        tagName: "figure",
        properties: {},
        children: [first],
      };
      const title = first.properties?.title;
      if (typeof title === "string" && title.trim()) {
        fig.children.push({
          type: "element",
          tagName: "figcaption",
          properties: {},
          children: [{ type: "text", value: title.trim() }],
        });
      }
      node.children[i] = fig;
      continue;
    }
    wrapFigures(child);
  }
}

/** Walk the hast tree collecting h2/h3 text + anchor ids (already slugged). */
function collectToc(tree: Root): TocEntry[] {
  const toc: TocEntry[] = [];
  const walk = (node: Element | Root): void => {
    for (const child of node.children) {
      if (child.type === "element") {
        if (
          (child.tagName === "h2" || child.tagName === "h3") &&
          typeof child.properties?.id === "string"
        ) {
          const text = flattenText(child);
          if (text) {
            toc.push({
              id: child.properties.id,
              text,
              level: child.tagName === "h2" ? 2 : 3,
            });
          }
        }
        walk(child);
      }
    }
  };
  walk(tree);
  return toc;
}

function flattenText(node: Element | Root): string {
  let out = "";
  for (const child of node.children) {
    if (child.type === "text") out += child.value;
    else if (child.type === "element") out += flattenText(child);
  }
  return out.trim();
}

export interface RenderedArticle {
  html: string;
  toc: TocEntry[];
}

interface ArticleMedia {
  hero?: string | null;
  resolveLink?: (href: string) => string;
}

function prepareArticle(node: Element | Root, media: ArticleMedia): void {
  node.children = node.children.filter((child) => {
    if (child.type !== "element") return true;
    if (child.tagName === "img") {
      const src = child.properties.src;
      if (media.hero && typeof src === "string") {
        const site = "https://vyotish.com";
        try {
          if (new URL(src, site).href === new URL(media.hero, site).href) return false;
        } catch {
          // Keep media that does not match the hero.
        }
      }
      const alt = child.properties.alt;
      if (typeof alt === "string") child.properties.alt = editorialImageAlt(alt);
      child.properties.loading = "lazy";
    }
    if (child.tagName === "a" && typeof child.properties.href === "string") {
      child.properties.href = media.resolveLink?.(child.properties.href) ?? child.properties.href;
    }
    const hadContent = child.children.length > 0;
    prepareArticle(child, media);
    return !hadContent || child.children.length > 0 || child.tagName !== "p";
  });
}

/** Render untrusted markdown to sanitised HTML + heading TOC. */
export async function renderArticle(
  md: string,
  media: ArticleMedia = {},
): Promise<RenderedArticle> {
  let toc: TocEntry[] = [];
  const html = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: false })
    .use(rehypeSanitize, schema)
    .use(() => (tree: Root) => {
      prepareArticle(tree, media);
      wrapFigures(tree);
    })
    .use(rehypeSlug)
    .use(() => (tree: Root) => {
      toc = collectToc(tree);
    })
    .use(rehypeStringify)
    .process(md);
  return { html: String(html), toc };
}
