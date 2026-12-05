// The public origin used for canonical, hreflang, OG and sitemap URLs.
// Set SITE_URL at build time (e.g. in Cloudflare Pages build settings).
export const DEFAULT_SITE_URL = 'https://techvisual.pages.dev';

export function siteUrl(env = process.env) {
  const url = (env.SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '');
  if (!/^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(url)) throw new Error(`SITE_URL must be an https origin, got "${url}"`);
  return url;
}
