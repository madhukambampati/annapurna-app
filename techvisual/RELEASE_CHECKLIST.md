# Release checklist

- [ ] Fresh lint, typecheck, unit, production build and browser QA on the release SHA.
- [ ] Review original technical content and verify official references.
- [ ] Core flows work with keyboard navigation, screen-reader output and reduced motion.
- [ ] Verify CSP, asset limits, no private traffic, and no production backend or paid service.
- [ ] Set the production origin and verify direct route loads, sitemap and social cards.
- [ ] Verify Cloudflare production analytics and SPA path reporting.
- [ ] Confirm companion links and sponsor activation with the owner if applicable.
- [ ] Record remaining compatibility gaps and obtain owner approval for public deployment.

Block release for critical technical, security, privacy, accessibility or
workflow failures, false assessment results, misleading traffic claims or
a failed production build.
