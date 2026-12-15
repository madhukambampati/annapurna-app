// The public origin used for canonical, hreflang, OG and sitemap URLs.
// Order: on a Cloudflare Pages *preview* build (a branch other than the
// production branch), the preview's own deployment URL (CF_PAGES_URL), so its
// links point at a host that exists even when SITE_URL is set for every
// environment (QA audit TV-019); otherwise SITE_URL if set (always set it for
// production); otherwise the default production origin.
export const DEFAULT_SITE_URL = 'https://techvisual.pages.dev';

/** Branch Cloudflare publishes as production. Override with PRODUCTION_BRANCH. */
const productionBranch = (env) => env.PRODUCTION_BRANCH || 'main';

export function siteUrl(env = process.env) {
  const preview = env.CF_PAGES === '1' && env.CF_PAGES_URL && env.CF_PAGES_BRANCH && env.CF_PAGES_BRANCH !== productionBranch(env);
  const url = ((preview ? env.CF_PAGES_URL : '') || env.SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '');
  if (!/^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(url)) throw new Error(`SITE_URL must be an https origin, got "${url}"`);
  return url;
}

// A production-mode Vite build is also used by Wrangler previews. Require
// Cloudflare's project and branch context before allowing search indexing.
export function isProductionBuild(env = process.env) {
  const deployment = (env.CF_PAGES_URL || '').replace(/\/+$/, '');
  return env.CF_PAGES === '1'
    && env.CF_PAGES_BRANCH === 'main'
    && productionBranch(env) === 'main'
    && siteUrl(env) === DEFAULT_SITE_URL
    && (deployment === DEFAULT_SITE_URL || /^https:\/\/[a-z0-9-]+\.techvisual\.pages\.dev$/.test(deployment));
}
