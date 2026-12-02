export interface BlogImageVariants {
  width: number;
  height: number;
  avif: string;
  webp: string;
}

const generated = import.meta.glob("../generated/blog-images.json", {
  eager: true,
  import: "default",
});
const images = generated["../generated/blog-images.json"] as
  | Record<string, BlogImageVariants>
  | undefined;

export function blogImage(source: string | null): BlogImageVariants | undefined {
  if (!source) return undefined;
  try {
    return images?.[new URL(source, "https://vyotish.com").href];
  } catch {
    return undefined;
  }
}
