# TechVisual — Release checklist

A public deployment needs the owner's approval. Before asking for it:

## Code and tests
- [ ] `npm ci && npm run lint && npm run typecheck && npm test` pass.
- [ ] `npm run test:e2e` passes (desktop + mobile, axe clean).
- [ ] `npm run docs:catalogue` produces no diff (catalogue docs in sync).
- [ ] `npm run build` with `SITE_URL` set to the real origin; check the page
      count and that the main JS chunk has not grown unexpectedly.

## Content honesty
- [ ] No placeholder text; planned items shown as "Planned" and not indexed.
- [ ] No invented sponsors, statistics, reviews or user counts.
- [ ] `ANALYTICS.enabled` matches the real Cloudflare setting (privacy page).

## Security and privacy
- [ ] `dist/_headers` contains the CSP and security headers.
- [ ] No secrets in the repository or bundle (`git grep` for tokens/keys).
- [ ] PRIVACY.md storage table matches `STORAGE_KEYS`.

## Deploy (owner approved)
- [ ] Deploy `dist/` to Cloudflare Pages (DEPLOYMENT.md).
- [ ] Smoke test the deployed URL: home, a lesson, the lab, an incident,
      My Learning export/import, search, dark theme, mobile width.
- [ ] Check the headers and rendered robots tags on both previews and production
      following [Deployment](DEPLOYMENT.md). Verify the sitemap separately.
      Keep utility pages excluded and never promote a preview build as-is.
- [ ] Update CHANGELOG.md and PROGRESS.md with the deployed commit.
