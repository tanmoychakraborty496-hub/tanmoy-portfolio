"use client";

import { MEDIA_ORIGIN } from "./media";

/**
 * next/image loader: media in R2 is resized by Cloudflare right at the media
 * domain (/cdn-cgi/image/...), with no detour through the Worker.
 * format=auto serves AVIF/WebP to browsers that support them.
 * Needs "Image Transformations" enabled on the tanmoyportfolio.in zone.
 */
export default function r2ImageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (!src.startsWith(`${MEDIA_ORIGIN}/`)) return src;
  const path = encodeURI(src.slice(MEDIA_ORIGIN.length));
  return `${MEDIA_ORIGIN}/cdn-cgi/image/width=${width},quality=${quality ?? 75},format=auto${path}`;
}
