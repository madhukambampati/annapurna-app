# TechVisual — Cost control

Target: **zero recurring cost** beyond an optional domain name.

| Area | Choice | Cost |
|---|---|---|
| Hosting | Cloudflare Pages free plan (static files) | Free |
| Visitor counter only | Cloudflare Pages Functions and dedicated D1 database | Free quotas only |
| AI | Optional local inference; deterministic study notes are immediate | Learner device and a public model download |
| Narration | Browser Web Speech API (on-device voices) | Free |
| Analytics | Cloudflare Web Analytics (when enabled) | Free |
| CI | GitHub Actions on the repository | Free tier |
| Fonts / images | System fonts, generated SVG/PNG in the repo | Free |

## Rules

- Keep all learning features independent of servers and paid APIs. The
  [visitor counter](VISITORS.md) is the only approved exception for server
  processing. Restrict Function routing to `/api/visitors`, poll only near
  the visible footer, and hide counts if quotas run out. No automatic upgrades.
- Keep pages small: the main JavaScript chunk is 338 KB (109 KB gzipped) as
  of 2026-12-06; every section is its own lazy chunk. Check `npm run build`
  output when adding data imported by the shell or home page.
- Projects that send learners to cloud providers tell them to set a budget
  alert first and to destroy resources afterwards.
