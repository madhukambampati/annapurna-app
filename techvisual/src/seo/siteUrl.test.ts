import { describe, expect, it } from 'vitest';
import { DEFAULT_SITE_URL, siteUrl } from '../../scripts/site-url.mjs';

/** QA audit TV-019: canonical, OG and sitemap URLs must point at a host that exists. */
describe('siteUrl', () => {
  it('uses SITE_URL when set, outside preview builds', () => {
    expect(siteUrl({ SITE_URL: 'https://example.org/' })).toBe('https://example.org');
    expect(siteUrl({ SITE_URL: 'https://example.org/', CF_PAGES: '1', CF_PAGES_URL: 'https://abc.p.pages.dev', CF_PAGES_BRANCH: 'main' })).toBe('https://example.org');
  });
  it('a preview build uses its own URL even when SITE_URL is set for all environments', () => {
    expect(siteUrl({ SITE_URL: 'https://example.org/', CF_PAGES: '1', CF_PAGES_URL: 'https://abc.p.pages.dev', CF_PAGES_BRANCH: 'feature' })).toBe('https://abc.p.pages.dev');
  });
  it('uses the preview deployment URL on a Cloudflare preview build', () => {
    expect(siteUrl({ CF_PAGES: '1', CF_PAGES_URL: 'https://abc123.techvisual.pages.dev', CF_PAGES_BRANCH: 'claude/x' })).toBe('https://abc123.techvisual.pages.dev');
  });
  it('uses the production origin on a production build', () => {
    expect(siteUrl({ CF_PAGES: '1', CF_PAGES_URL: 'https://abc123.techvisual.pages.dev', CF_PAGES_BRANCH: 'main' })).toBe(DEFAULT_SITE_URL);
    expect(siteUrl({})).toBe(DEFAULT_SITE_URL);
  });
  it('rejects non-https origins', () => {
    expect(() => siteUrl({ SITE_URL: 'http://example.org' })).toThrow();
  });
});
