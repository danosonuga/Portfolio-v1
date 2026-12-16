import { getImageProps } from "next/image";

// Resized/compressed URLs from Next's image optimizer, for places that can't
// use <Image> (plain <img>, video posters, JS preloads). Pass the same `sizes`
// the matching <Image> uses so the browser picks the same cached file.
export function optimizedImage(src: string, sizes: string) {
  const { props } = getImageProps({ src, alt: "", fill: true, sizes });
  return { src: props.src, srcSet: props.srcSet, sizes: props.sizes };
}

// A single optimized URL at least `width` pixels wide (e.g. a video poster).
export function optimizedImageUrl(src: string, width: number) {
  const { srcSet, src: largest } = optimizedImage(src, "100vw");
  const candidates = (srcSet ?? "").split(", ").map((entry) => {
    const [url, w] = entry.split(" ");
    return { url, w: parseInt(w, 10) };
  });
  return candidates.find((c) => c.w >= width)?.url ?? largest;
}

// Warm the browser cache with the optimized version an <Image> will request.
export function preloadImage(src: string, sizes: string) {
  const { src: fallback, srcSet, sizes: s } = optimizedImage(src, sizes);
  const img = new window.Image();
  if (s) img.sizes = s;
  if (srcSet) img.srcset = srcSet;
  img.src = fallback;
}
