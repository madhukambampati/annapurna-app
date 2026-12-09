# TechVisual — Security

TechVisual is a static site with no backend, accounts or database, which
removes most attack surface. The remaining risks are in the browser.

## Controls

- **Content-Security-Policy** (generated into `dist/_headers` by
  `scripts/prerender.mjs` from `contentSecurityPolicy` in `src/seo/pages.ts`):
  `default-src 'self'`; scripts only from self and Cloudflare Web Analytics;
  styles only from self plus SHA-256 hashes of the inlined stylesheet;
  `object-src 'none'`, `base-uri 'self'`, `form-action 'none'`,
  `frame-ancestors 'none'`. An e2e suite (`e2e/security-headers.spec.ts`)
  loads key pages under this exact CSP and fails on any violation.
- **Other headers:** `X-Frame-Options: DENY`, `X-Content-Type-Options:
  nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, a restrictive
  `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, HSTS.
- **No HTML injection:** React escapes all text. There is no
  `dangerouslySetInnerHTML` in app code. Prerendered fallback HTML is built
  with `escapeHtml` (`src/seo/sitePages.ts`), and JSON-LD escapes `<`.
- **Simulated terminal:** `parseCommandLine` refuses `| ; & > < \` $`, limits
  line length (300) and history; commands are matched against fixed data or a
  pure simulator. Nothing is executed.
- **Untrusted imports:** progress import is size-limited, parsed defensively
  and confirmed before replacing data (PRIVACY.md).
- **External links:** `rel="noopener noreferrer"` on every external link
  (`ExternalLink`).
- **Learning Help:** Only the worker asset permits Wasm evaluation, blob workers
  and the approved model hosts. The worker accepts a fixed command set, caps
  question, context and token counts, and has no callable tools. Replies are
  rendered as text. Prompts are kept out of URLs, logs, and model downloads.
- **No secrets in the repository.** No API keys are needed. Cloudflare tokens
  must never be committed or placed in frontend code.
- **Dependencies:** core runtime dependencies are React, React DOM and React Router.
  The optional tutor uses pinned Wllama in a worker. CI runs `npm ci`, lint, typecheck, unit and e2e tests.

## Reporting

Report a vulnerability privately to the repository owner (GitHub security
advisories on the repository). Do not open a public issue for it.

## Content safety

Labs teach troubleshooting on simulated systems. Security-related material
must stay defensive and must not include working exploit instructions against
systems the learner does not own.
