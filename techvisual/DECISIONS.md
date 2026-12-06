# Decisions

- Keep TechVisual in `techvisual/` on the discovered branch of
  `madhukambampati/annapurna-app`. Treat the root ordering product as a separate
  app. Inherit Git history and the existing path-filtered CI.
- Keep React, Vite, TypeScript, CSS, content JSON and current diagram/simulation
  engines. A framework migration would not accelerate the first QA module.
- Preserve existing English lesson URLs and the Telugu redirects. Publish
  English career paths at stable root-relative URLs.
- Reuse the existing orders suite as the source of checkout incident behavior.
  Gate release on evidence, the corrective action and suite validation.
- Continue using versioned localStorage for small existing and new progress
  records. Consider IndexedDB for larger workspaces, without invalidating
  existing lesson progress or backups.
- Support automatic Cloudflare injection with a production build flag for
  the exact script path. Confirm behavior on the owner-controlled deployment.
- Keep optional inference outside the release build until a pinned model can
  pass download, capability, licensing and offline privacy checks. See
  LOCAL_AI_EVALUATION.md.
- Ship the offline snapshot as a build artifact with an explicit download
  control. Serve only allowlisted public paths from Cache Storage.
