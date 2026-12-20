# TechVisual — Analytics setup

The production footer has a [first-party visitor counter](VISITORS.md).
It estimates browsers active in the last 30 days and 5 minutes. It collects
no page names, campaign data or learning history.

**Cloudflare Web Analytics remains off.** Enabling this separate service
requires the owner's approval (AGENTS.md).

## What is already done in code

- The Content-Security-Policy (`src/seo/pages.ts`, `contentSecurityPolicy`)
  allows only same-origin scripts and connections while Web Analytics is off.
  The same flag as the privacy page controls the two optional allowances
  for `static.cloudflareinsights.com` and `cloudflareinsights.com`.
- `src/data/site.ts` has `ANALYTICS.enabled = false`. The privacy page
  (`/privacy`) reads this flag and separately explains the visitor counter,
  exclusions and opt-out choices. An e2e test checks the disclosure.
- No analytics token is stored in the repository. None is needed for the
  Pages integration below.

## Owner steps to enable (Cloudflare dashboard)

1. After approval set `ANALYTICS.enabled` to `true` in `src/data/site.ts`,
   update the CSP and privacy test expectations and deploy the matching
   headers and disclosure together.
2. In Workers & Pages open TechVisual → Metrics → Web Analytics → **Enable**.
3. Verify one `static.cloudflareinsights.com/beacon.min.js` request, no CSP
   violations, and aggregate page views in the dashboard. If verification
   fails, disable injection and restore the flag and matching headers.

Alternative (manual snippet): if automatic injection is not used, the owner
can add the snippet from the dashboard. Its token is public by design, but it
must come from the owner's account; never invent one.

## Cloudflare Web Analytics if approved

Page views, referrers, countries and Core Web Vitals in aggregate. No cookies,
no local storage, no fingerprinting, no per-user tracking. Learning progress
never leaves the browser and is not reported.

## Questions analytics should answer

- Which lessons, labs and incidents receive page views? Page views cannot
  demonstrate learning completion or abandonment.
- Which career paths are most viewed (to prioritise content)?
- Are Core Web Vitals good on mobile?
