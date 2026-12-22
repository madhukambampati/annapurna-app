# Deploying TechVisual to Cloudflare Pages

Use the existing `techvisual` project. Preview testing and a public
production release require separate approval. Keep preview work off
`main`. Leave project settings, analytics and the free plan unchanged.

## Build and verify a preview

Run from `techvisual/` with Node 22. For the `techvisual/fresher-roadmaps`
branch, build against its stable alias so canonical links, share cards and
sitemap entries work across unique deployments.

```sh
npm ci && npm run lint && npm run typecheck && npm test
SITE_URL=https://techvisual-fresher-roadmaps.techvisual.pages.dev npm run build
```

Run the Playwright suite before release. It normally builds its own
local site, so keep the same `SITE_URL` for that build. Confirm every
check passed and verify the project, branch and current commit before
uploading. An authorized direct preview uses Wrangler with
`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` provided privately
in the environment. Never place credentials in the client or repository.

```sh
npx wrangler pages deploy dist --project-name techvisual --branch techvisual/fresher-roadmaps --commit-dirty=true
```

If the API is unreachable or credentials are missing or rejected, stop the
upload. Record both URLs returned by Wrangler and the tested commit SHA.
Verify the unique deployment and the alias.

- Open `/`, `/learn/kubernetes/self-healing`, `/paths` and `/sitemap.xml`.
  The short link should redirect to `/career-paths`.
- Check Cloudflare's `X-Robots-Tag: noindex` response header on a preview
  page and a single matching `noindex` meta tag in both the original
  HTML and the live head after clicking an internal link.
- Confirm the sitemap contains 471 public URLs on the preview origin.
  Do not submit a preview sitemap to a search service.

## How the indexing decision works

`scripts/site-url.mjs` supplies both Vite and the prerenderer. Direct
Wrangler uploads and local builds default to `noindex`. Cloudflare Pages
branch previews use their own `CF_PAGES_URL` for links even when a shared
`SITE_URL` is configured. Cloudflare supplies the preview header. The app
keeps the HTML directive consistent without modifying that header.

The production policy requires **all** of these conditions at build time.

- Cloudflare Pages supplies `CF_PAGES=1` and `CF_PAGES_BRANCH=main`.
  `PRODUCTION_BRANCH` must be absent or set to `main`.
- `CF_PAGES_URL` identifies `https://techvisual.pages.dev` or one of
  its HTTPS deployment subdomains.
- The canonical origin from `SITE_URL`, or its default when omitted, is
  `https://techvisual.pages.dev`. A deployment hash does not replace the
  production canonical origin.

Only public pages in this build receive `index,follow`. The runtime checks
the actual origin too. Private, developer and missing pages always retain
`noindex`. Keep these checks in place if the branch or domain changes.
Do not promote a preview artifact to production. Rebuild using the approved
Pages production workflow after the owner's explicit release decision.

## Build output and security

The Pages build uses the `techvisual` root, `npm ci && npm run build` and
the static `dist` directory. Run Wrangler from that root so it also packages
`functions/api/visitors.ts`. The visitor counter is the only dynamic endpoint.
Verify the production-only `VISITOR_DB` binding and follow [the counter checks](VISITORS.md).

| File | Purpose |
|---|---|
| `index.html` and route-specific `.html` files | Prerendered pages with readable fallbacks |
| `404.html`, `_redirects` | Unknown routes, short links and legacy URLs |
| `assets/*`, `og/*.jpg` | Hashed scripts, styles, local fonts, content and social images |
| `techvisual-offline.js` | Opt-in offline cache with the same app shell |
| `sitemap.xml`, `robots.txt` | Public route inventory and crawl policy |
| `_headers` | Content security, browser protections and caching |
| `_routes.json` | Routes only the visitor counter to Pages Functions |

Serve the generated `_headers` with its corresponding assets. Hashed assets
are cached for a year. The offline worker is revalidated. The main CSP
allows only same-origin scripts and connections while analytics is off. The optional local tutor
worker has its own restricted download policy. Neither policy activates
analytics or triggers a model download. See [Security](SECURITY.md) and
[Analytics setup](ANALYTICS_SETUP.md).

## Launch checklist

- [ ] Obtain explicit approval for a public release and verify CI on the
      selected commit. Preserve the existing production branch settings.
- [ ] Confirm the build logs show the production origin and public pages
      eligible for indexing.
- [ ] On the production hostname, verify public pages have no conflicting
      `X-Robots-Tag` and one `index,follow` meta tag before and after
      browser navigation. Confirm the canonical URL uses the production host.
- [ ] Check `/search`, `/help`, `/my-learning`, `/engine-preview` and an
      unknown path retain `noindex` and remain outside the sitemap.
- [ ] Verify `/robots.txt`, the production sitemap, redirects, sharing,
      accessibility, offline use and privacy. Confirm previews remain
      excluded from indexing.
