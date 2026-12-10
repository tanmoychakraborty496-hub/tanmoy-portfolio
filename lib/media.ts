/**
 * All images and videos are served from Cloudflare R2, not from the site itself.
 * Content paths stay "/assets/..." and "/images/..."; this prefix points them at
 * the R2 bucket's public address. Upload new media with `npm run media:upload`.
 */
export const MEDIA_ORIGIN = (process.env.NEXT_PUBLIC_MEDIA_ORIGIN ?? "https://media.tanmoyportfolio.in").replace(/\/$/, "");
