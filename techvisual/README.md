# TechVisual

**Learn. Visualize. Practice. Get Job Ready.**

A free, browser-only site with interactive visual lessons, with optional voice narration.
Served in English for now; Telugu content is kept in the repository for later.
The visual lessons include configurable experiments and failure simulations.

The first QA Automation / SDET module links three existing lessons to a checkout
incident, release decision, and a checkout API contract project. Progress, recent visits, and the selected path
are stored in the browser. My Learning can export or restore a JSON backup.

```bash
cd techvisual
npm ci
npm run dev        # http://localhost:5173/en
```

See [AGENTS.md](AGENTS.md) for commands and rules, and the other docs:
[PRODUCT_VISION](PRODUCT_VISION.md) · [REQUIREMENTS](REQUIREMENTS.md) ·
[ARCHITECTURE](ARCHITECTURE.md) · [ROADMAP](ROADMAP.md) · [CONTENT_STANDARDS](CONTENT_STANDARDS.md) · [PROGRESS](PROGRESS.md)

## Deployment

Configured for Cloudflare Pages but **not deployed**. See [DEPLOYMENT.md](./DEPLOYMENT.md).
