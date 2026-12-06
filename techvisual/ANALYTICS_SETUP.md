# TechVisual — Analytics setup

TechVisual uses **Cloudflare Web Analytics** only: free, cookieless, no
personal profiles. It is **not active yet**. Turning it on is a change to the
owner's Cloudflare account, so it needs the owner's approval (AGENTS.md).

## What is already done in code

- The Content-Security-Policy (`src/seo/pages.ts`, `contentSecurityPolicy`)
  allows exactly `https://static.cloudflareinsights.com` (script) and
  `https://cloudflareinsights.com` (beacon). Nothing else third-party.
- `src/data/site.ts` has `ANALYTICS.enabled = false`. The privacy page
  (`/privacy`) reads this flag and says "TechVisual does not currently run any
  analytics" until it is true. An e2e test checks the statement.
- No analytics token is stored in the repository. None is needed for the
  Pages integration below.

## Owner steps to enable (Cloudflare dashboard)

1. Workers & Pages → the TechVisual Pages project → **Metrics** → Web Analytics
   → **Enable**. Cloudflare then injects its beacon into pages it serves.
2. Deploy once, open the site and confirm in the browser's network tab that
   `static.cloudflareinsights.com/beacon.min.js` loads with no CSP error.
3. In the repository set `ANALYTICS.enabled` to `true` in `src/data/site.ts`,
   update the privacy e2e expectation, and deploy, so the privacy page tells
   learners the truth.

Alternative (manual snippet): if automatic injection is not used, the owner
can add the snippet from the dashboard. Its token is public by design, but it
must come from the owner's account; never invent one.

## What is measured

Page views, referrers, countries and Core Web Vitals in aggregate. No cookies,
no local storage, no fingerprinting, no per-user tracking. Learning progress
never leaves the browser and is not reported.

## Questions analytics should answer

- Which lessons, labs and incidents are used, and which are abandoned?
- Which career paths are most viewed (to prioritise content)?
- Are Core Web Vitals good on mobile?
