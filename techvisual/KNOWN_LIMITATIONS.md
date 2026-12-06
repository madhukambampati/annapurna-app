# TechVisual — Known limitations

Honest list of what TechVisual does not do yet, or does only in simplified
form. Updated 2026-12-06.

## Content coverage
- **12 published lessons; 84 planned.** Topic pages list planned lessons as
  "Planned" without links. See CURRICULUM.md.
- **Only 5 of 22 career paths are focus paths** (QA Automation, DevOps, Cloud,
  AI Engineer, Agentic AI) with interview sets and assessments. The other 17
  are drafts: roadmaps exist, many skills point to planned lessons, and they are
  marked draft and not indexed. No path is "complete": a focus path still
  includes planned skills.
- **1 lab published** (Kubernetes cluster). Networking, Kafka, database, API
  testing and AI evaluation labs are planned.
- **No technical expert review yet.** Content is written from official
  documentation and checked automatically for structure; accuracy review by a
  person is pending (status `draft` in content files).
- **English only.** Telugu drafts are kept in the repository but not served.

## Simulation fidelity
- Terminals accept only the commands each lab or incident implements; no real
  shell, no pipes or redirects. Output is modelled, not captured from real
  clusters, and simplified (for example fewer columns and fixed names).
- Incidents have one intended root cause and fix; real incidents often have
  several contributing causes.
- Lesson simulations are simplified models (listed per lesson in
  "Simplified vs real").

## Platform
- **Progress lives in one browser.** Clearing site data, private windows or
  another device lose it; export/import is the only transfer method. There is
  no sync and no account, by design.
- **XP and badges are local and self-reported** for checklists (projects,
  workplace, interview rubrics); they prove nothing to an employer.
- **Visualization engine** lacks speed control, zoom/pan and fullscreen.
- **No offline mode** (no service worker).
- **Search** is a local keyword index over published items, not full text of
  every lesson section.
- **Narration** depends on the voices installed in the browser/OS; quality
  and availability vary.
- **Analytics is off** until the owner enables Cloudflare Web Analytics.
- **Not deployed to production.** Only a preview deployment exists.

## Testing
- No manual screen-reader pass yet (automated axe checks pass on every page
  visited by e2e).
- Lighthouse scores were measured for the original lesson pages, not yet for
  every new platform page.
- Cross-browser e2e runs only in Chromium (desktop and 375px mobile emulation).
