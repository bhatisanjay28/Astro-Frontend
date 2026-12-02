import { createHash } from "node:crypto";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import type { BlogImageVariants } from "../src/lib/blog-images";

const site = "https://vyotish.com";
const api = process.env.PUBLIC_API_BASE_URL ?? "https://astro-backend.vyotish.workers.dev";
const output = "public/images/blog/optimized";
const maxBytes = 8 * 1024 * 1024;
const manifest: Record<string, BlogImageVariants> = {};

async function publishedImages() {
  const images = new Set<string>();
  for (let page = 1; ; page++) {
    const response = await fetch(`${api}/api/v1/blog/posts?per_page=50&page=${page}`, {
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error("Blog listing unavailable");
    const listing = await response.json() as {
      data: { posts: { featured_image_url: string | null }[] };
      meta: { total: number };
    };
    for (const post of listing.data.posts) {
      if (post.featured_image_url) images.add(post.featured_image_url);
    }
    if (!listing.data.posts.length || listing.meta.total <= page * 50) return images;
  }
}

async function imageBytes(source: string): Promise<Uint8Array | null> {
  const url = new URL(source, site);
  const local = url.origin === site && /^\/images\/blog\/[\w.-]+$/.test(url.pathname);
  if (local) {
    const file = Bun.file(`public${url.pathname}`);
    if (await file.exists()) return file.size <= maxBytes ? file.bytes() : null;
  }
  const storage = url.protocol === "https:" && !url.port &&
    /^[a-z0-9]+\.supabase\.co$/.test(url.hostname) &&
    url.pathname.startsWith("/storage/v1/object/public/media/");
  if ((!local && !storage) || url.username || url.password) return null;
  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(15_000) });
  if (!response.ok || !response.body || Number(response.headers.get("content-length")) > maxBytes) {
    await response.body?.cancel();
    return null;
  }
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > maxBytes) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

await mkdir(output, { recursive: true });
await mkdir("src/generated", { recursive: true });
const sources = new Set((await readdir("public/images/blog", { withFileTypes: true }))
  .filter((file) => file.isFile())
  .map((file) => `${site}/images/blog/${file.name}`));
try {
  for (const image of await publishedImages()) sources.add(image);
} catch {
  console.warn("Published blog images are unavailable. Optimizing local originals.");
}
for (const source of sources) {
  try {
    const bytes = await imageBytes(source);
    if (!bytes) continue;
    const image = sharp(bytes, { limitInputPixels: 24_000_000 }).autoOrient();
    const { autoOrient, pages } = await image.metadata();
    if (!autoOrient.width || !autoOrient.height || (pages ?? 1) > 1) continue;
    const sizes = [...new Set([480, 800, 1200].map((width) => Math.min(width, autoOrient.width)))];
    const variants = { width: autoOrient.width, height: autoOrient.height, avif: "", webp: "" };
    for (const format of ["avif", "webp"] as const) {
      const entries = [];
      for (const width of sizes) {
        const data = await image.clone().resize({ width }).toFormat(format).toBuffer();
        const hash = createHash("sha256").update(data).digest("hex").slice(0, 20);
        const file = `${hash}.${format}`;
        await writeFile(`${output}/${file}`, data);
        const path = `/images/blog/optimized/${file}`;
        entries.push(`${path} ${width}w`);
      }
      variants[format] = entries.join(", ");
    }
    manifest[new URL(source, site).href] = variants;
  } catch {
    console.warn("A blog image could not be optimized. Its original URL stays available.");
  }
}
await writeFile("src/generated/blog-images.json", JSON.stringify(manifest));
console.log(`Optimized ${Object.keys(manifest).length} blog images.`);
