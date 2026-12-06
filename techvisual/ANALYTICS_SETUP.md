# Cloudflare Web Analytics

Production verification is pending. The repository contains the static Pages
build configuration. Cloudflare project access is required for activation.

## Configure once

1. Follow DEPLOYMENT.md to identify the owner-approved production Pages project.
2. In Cloudflare go to **Workers & Pages → your project → Metrics** and
   select **Enable** under **Web Analytics**.
3. Set the Pages **Production** build variable
   `TECHVISUAL_PAGES_ANALYTICS=1`. Keep it unset for local and preview builds.
   The build then permits the documented official script URL in CSP.
   Automatic injection uses the same-origin `/cdn-cgi/rum` endpoint.
4. Redeploy when approved. Pages inserts its own beacon. Keep the source HTML
   and application free of a duplicate snippet.
5. Go to **Web Analytics → your site** to view traffic and **Core Web Vitals**.

See [Pages setup](https://developers.cloudflare.com/pages/how-to/web-analytics/)
and [Cloudflare CSP and beacon FAQ](https://developers.cloudflare.com/web-analytics/faq/).

## Interpret the reports

Use time ranges to review daily, weekly and monthly totals. Cloudflare
defines a **visit** by an external or direct entry page view and defines a
**page view** by a successful HTML response. Its client beacon can additionally
measure SPA route transitions. Validate route results against actual navigation.
Eligible breakdowns include Path, Country, referring host, Browser and Device
type. Core Web Vitals include LCP, INP and CLS where reported by the browser.
These are aggregate traffic and performance figures. Lesson completion is
recorded locally in TechVisual.

Use ordinary public campaign links, optionally with non-identifying values such
as `utm_source=linkedin` or `utm_campaign=qa-intro` for future compatible reporting.
Web Analytics omits query strings and does not report UTM dimensions. Referring
host availability depends on the source and browser. Use stable public
paths to compare lesson and career traffic.

[Metrics](https://developers.cloudflare.com/web-analytics/data-metrics/high-level-metrics/) ·
[Breakdowns](https://developers.cloudflare.com/web-analytics/data-metrics/dimensions/) ·
[Core Web Vitals](https://developers.cloudflare.com/web-analytics/data-metrics/core-web-vitals/) ·
[SPA behavior](https://developers.cloudflare.com/web-analytics/get-started/web-analytics-spa/)

## Validate production

- Check raw HTML and DevTools for one beacon and no CSP errors.
- Generate a direct visit, follow a career link and a lesson link, use Back,
  then leave the site. Match the actual requests to the dashboard time range
  and path filters. The beacon can send at navigation or page exit.
- Seed private answers and backup records with synthetic markers. Check all
  request payloads, URLs, titles and CSS selectors for leaks. Keep dynamic
  private data out of element IDs and class names used in performance reporting.
- Repeat with the beacon blocked and while disconnected. Verify the active
  local simulation and local progress still function. Offline reload and
  offline asset caching have a separate release gate.
- Record date, site, tests, metric definitions and dashboard evidence before
  reporting analytics as active. Verify preview and development serve no beacon.
