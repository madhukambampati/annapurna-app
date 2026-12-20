# TechVisual visitor counter

The learning app remains static. Only `/api/visitors` is routed to a Pages Function by `public/_routes.json`. It is enabled only on https://techvisual.pages.dev. A missing binding, invalid response, network error or quota failure hides the card and leaves learning available. Cloudflare Web Analytics is separate and remains off.

## What the numbers mean

- **Monthly visitors** counts distinct browser IDs with a last action strictly newer than 30 × 24 hours ago. **Here now** uses the same rule with five minutes. There is no calendar-month reset or historical seed.
- A visible visit creates a random UUID in first-party local storage. Web Locks coordinate first visits in concurrent tabs. Reloading reuses the ID. No durable storage, Do Not Track, Global Privacy Control and automated browser sessions use read-only mode. The ID is replaced when next used after 30 days of inactivity. Clearing storage or using different browsers can increase counts. Shared browsers can undercount people. Automated traffic cannot be perfectly identified.
- Taps, scrolling and keystrokes can refresh the last action. The counter never reads what was typed. Reports are grouped over a minute, with the time since the last action included. A hidden tab can flush its last pending action. Five minutes after the reported activity, that browser drops out of the live total. A visible footer within 120 px of the viewport reads totals every 30 seconds. Reads alone cannot extend the timeout.
- Only a random browser ID and elapsed milliseconds go in the two custom request headers. Never log those headers. There is no request body, query, cookie, referring path or cross-site script. Hosting infrastructure handles network traffic as described in [Privacy](PRIVACY.md). The Function never reads the IP address. D1 stores only the SHA-256 digest and last activity time per browser, plus a total maintained by triggers. A single atomic batch updates the row and returns aggregate counts. A maximum of 256 expired records are removed per write. Expired rows are excluded even while cleanup is outstanding. A period without traffic can delay physical deletion.

## Production setup

1. Use the existing Free account and existing `techvisual` Pages project. The deployer's scoped token needs Account → Cloudflare Pages → Edit and Account → D1 → Edit. Keep credentials outside the repository, frontend and build logs. No account upgrade or new paid service is needed.
2. From `techvisual/`, create the dedicated database once with `npx wrangler d1 create techvisual-visitors`. Verify the account and name first. Never reuse a Toolkit or AppDoctor database.
3. Apply `migrations/0001_visitors.sql` to **that database only**, e.g. `npx wrangler d1 execute techvisual-visitors --remote --file=migrations/0001_visitors.sql`. It is safe to rerun. Check the two tables, index and two triggers before binding.
4. In Workers & Pages → techvisual → Settings → Bindings → Production, add a D1 database binding named `VISITOR_DB` pointing to `techvisual-visitors`. Leave preview unbound. No API tokens in Pages variables.
5. Wait for all GitHub CI jobs to pass. Build for the canonical site using the existing production release procedure. Deploy from `techvisual/` with the adjacent `functions/` directory and generated `dist/_routes.json` present. A static-only upload cannot serve the counter. Check the Cloudflare deployment's commit, status, and active binding. Keep the prior successful deployment available for rollback.
6. Verify the production response is JSON with nonnegative integers `monthly >= live`, no cookies, no caching and no third-party requests. In one normal browser, visit, reload and open a second tab. Confirm the same single row is refreshed. Stop interacting, check that reads leave the timestamp unchanged, and verify expiry after 300 seconds plus up to one refresh interval. Never inject invented traffic or change other visitors' records to test.

## Tests and limits

Run `npm test -- src/lib/visitors src/components/AppShell.test.tsx` on Node 22.13+ for built-in SQLite support. The SQL tests use a disposable database and controlled clocks. Check the dark and mobile layouts and `/privacy#visitor-count`. For a local runtime check, compile via `npx wrangler pages functions build` and use local D1 with the canonical request URL in an isolated harness. Preview deployments must never increment production.

Check the account's shared [Pages Functions limits](https://developers.cloudflare.com/pages/functions/pricing/) and [D1 limits](https://developers.cloudflare.com/d1/platform/limits/) before release. Indexed writes and trigger updates consume capacity too. Review the dashboard for saturation. If the Free quota runs out, allow the counter to disappear until reset. Do not enable an automatic upgrade or use cached, estimated-from-traffic, or hard-coded fallback totals.
