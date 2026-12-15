import { describe, expect, it } from 'vitest';
import { DEFAULT_SITE_URL, isProductionBuild, siteUrl } from '../../scripts/site-url.mjs';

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

describe('search indexing at launch', () => {
  const launch = { CF_PAGES: '1', CF_PAGES_BRANCH: 'main', CF_PAGES_URL: 'https://abc123.techvisual.pages.dev' };

  it('recognizes the Pages production branch on the official project', () => {
    expect(isProductionBuild(launch)).toBe(true);
    expect(isProductionBuild({ ...launch, CF_PAGES_URL: DEFAULT_SITE_URL, SITE_URL: DEFAULT_SITE_URL + '/' })).toBe(true);
  });

  it('keeps local builds, direct uploads and all preview branches out of the index', () => {
    expect(isProductionBuild({})).toBe(false);
    expect(isProductionBuild({ SITE_URL: DEFAULT_SITE_URL })).toBe(false);
    expect(isProductionBuild({ SITE_URL: 'https://techvisual-fresher-roadmaps.techvisual.pages.dev' })).toBe(false);
    expect(isProductionBuild({ ...launch, CF_PAGES_BRANCH: 'feature', SITE_URL: DEFAULT_SITE_URL })).toBe(false);
    expect(isProductionBuild({ ...launch, CF_PAGES_BRANCH: 'feature', PRODUCTION_BRANCH: 'feature' })).toBe(false);
    expect(isProductionBuild({ ...launch, PRODUCTION_BRANCH: 'feature' })).toBe(false);
  });

  it('fails closed with unverified deployment details or an unexpected origin', () => {
    expect(isProductionBuild({ ...launch, CF_PAGES: undefined })).toBe(false);
    expect(isProductionBuild({ ...launch, CF_PAGES_URL: undefined })).toBe(false);
    expect(isProductionBuild({ ...launch, CF_PAGES_URL: 'https://abc123.techvisual.pages.dev.example.org' })).toBe(false);
    expect(isProductionBuild({ ...launch, SITE_URL: 'https://other.pages.dev' })).toBe(false);
  });
});
