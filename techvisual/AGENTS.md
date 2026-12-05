# AGENTS.md — working on TechVisual

Instructions for AI agents and human contributors.

## Read first
- `REQUIREMENTS.md` — scope and rules (source of truth)
- `ARCHITECTURE.md` — code layout and layering rules
- `CONTENT_GUIDE.md` — how to write lessons in English and Telugu
- `ROADMAP.md` — phases and acceptance criteria
- `DEPLOYMENT.md` — Cloudflare Pages settings and go-live checklist (never deploy without owner approval)

## Commands (run from `techvisual/`)

```bash
npm ci                 # install
npm run dev            # dev server
npm run lint           # ESLint (incl. jsx-a11y, react-hooks)
npm run typecheck      # tsc
npm test               # Vitest unit/component tests
npm run test:e2e       # Playwright E2E + axe (builds and serves on :4173)
npm run build          # static build + prerendered routes into dist/ (set SITE_URL)
npm run og-images      # regenerate public/og/*.jpg after title/summary changes
```

All four checks (lint, typecheck, test, test:e2e) must pass before a change is done.

## Hard rules
- **Scope:** only the 12 lessons in `REQUIREMENTS.md`. Do not add lessons, categories with pages,
  or features outside `REQUIREMENTS.md` without owner approval.
- **Phases:** finish one phase, summarise (what was built, test results, open
  questions), then wait for owner approval. Never deploy without approval.
- **No spending:** no domains, subscriptions, paid APIs or infrastructure.
- **No ads, sponsor logos, affiliate links, cookies or third-party scripts.**
- **No hard-coded user-facing text** in components: use `t('key')` (UI) or the
  lesson's content file. Add keys to both `en.json` and `te.json`.
- **Telugu files** stay `"machine-drafted, needs owner review"` until the owner
  approves them. Never mark Telugu as approved yourself.
- **Accuracy:** no invented statistics or vendor claims; label simulations as
  simplified models.
- **Simulations** are pure TypeScript in `sim.ts`, deterministic, unit-tested,
  and never import React.
- **Storage:** only via `src/lib/storage.ts` (never throws). Don't add new keys
  without updating `STORAGE_KEYS` and ARCHITECTURE.md.

## Conventions
- TypeScript strict; prefer small pure functions; no `any`.
- Accessibility: native elements first (`button`, `details`, `input type=range`),
  visible focus, 44px touch targets, text alternatives for every animation step,
  honour `prefers-reduced-motion`.
- Mobile-first CSS in `src/styles/global.css`; test at 375px.
- E2E selectors: `data-testid` for controls, roles/labels where stable.
