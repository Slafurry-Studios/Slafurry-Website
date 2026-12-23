/**
 * Canonical public origin, without a trailing slash. Used for absolute URLs
 * (OG images, RSS, sitemap). www 308-redirects to the apex domain, so the apex
 * is canonical; set NEXT_PUBLIC_APP_URL to it in production too.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || "https://slafurrystudios.com").replace(/\/+$/, "");
