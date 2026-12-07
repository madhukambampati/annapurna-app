// The public origin used for canonical, hreflang, OG and sitemap URLs.
// Order: on a Cloudflare Pages *preview* build (a branch other than the
// production branch), the preview's own deployment URL (CF_PAGES_URL), so its
// links point at a host that exists even when SITE_URL is set for every
// environment (QA audit TV-019); otherwise SITE_URL if set (always set it for
// production); otherwise the production placeholder.
export const DEFAULT_SITE_URL = 'https://techvisual.pages.dev';

/** Branch Cloudflare publishes as production. Override with PRODUCTION_BRANCH. */
const productionBranch = (env) => env.PRODUCTION_BRANCH || 'main';

export function siteUrl(env = process.env) {
  const preview = env.CF_PAGES === '1' && env.CF_PAGES_URL && env.CF_PAGES_BRANCH && env.CF_PAGES_BRANCH !== productionBranch(env);
  const url = ((preview ? env.CF_PAGES_URL : '') || env.SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '');
  if (!/^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(url)) throw new Error(`SITE_URL must be an https origin, got "${url}"`);
  return url;
}
