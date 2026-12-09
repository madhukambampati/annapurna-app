# TechVisual — Cost control

Target: **zero recurring cost** beyond an optional domain name.

| Area | Choice | Cost |
|---|---|---|
| Hosting | Cloudflare Pages free plan (static files) | Free |
| Backend / database | None | — |
| AI | Optional local inference; deterministic study notes are immediate | Learner device and a public model download |
| Narration | Browser Web Speech API (on-device voices) | Free |
| Analytics | Cloudflare Web Analytics (when enabled) | Free |
| CI | GitHub Actions on the repository | Free tier |
| Fonts / images | System fonts, generated SVG/PNG in the repo | Free |

## Rules

- No feature may need a server, paid API or per-user resource. Proposals that
  would need one require owner approval first (AGENTS.md).
- Keep pages small: the main JavaScript chunk is 338 KB (109 KB gzipped) as
  of 2026-12-06; every section is its own lazy chunk. Check `npm run build`
  output when adding data imported by the shell or home page.
- Projects that send learners to cloud providers tell them to set a budget
  alert first and to destroy resources afterwards.
