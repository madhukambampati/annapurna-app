# TechVisual — Known limitations

Honest list of what TechVisual does not do yet, or does only in simplified
form. Updated 2026-12-07.

## Content coverage
- **44 published lessons; 52 planned** (QA TV-006). Linux, Git and SQL now
  each have two lessons (filesystem and paths, users, groups and permissions;
  commits and history, branches and merging; tables, keys and joins, indexes
  and query plans); their later lessons are still planned. The two beginner on-ramps the
  round 2 audit asked for (QA TV-026, TV-027) now exist: "Pods, Deployments and
  ReplicaSets" and "Variables, types and memory"; control flow, functions and
  the rest of the programming basics are still planned. Topic pages list planned lessons as
  "Planned" without links. See CURRICULUM.md. The 20 newer lessons use
  declarative models for their panels: their experiments compute outcomes
  from simple formulas and fixed rates, described in each lesson's
  "Simplified vs real" section.
- **Only 5 of 22 career paths are focus paths** (QA Automation, DevOps, Cloud,
  AI Engineer, Agentic AI) with interview sets and assessments. The other 17
  are drafts: roadmaps exist, many skills point to planned lessons, and they are
  marked draft and not indexed. No path is "complete": a focus path still
  includes planned skills.
- **6 labs published** (Kubernetes cluster, networking, Kafka, database, API
  testing, AI evaluation). Their worlds are small, fixed models: for example a
  20,000-row seeded table, six Kafka partitions, eight evaluation cases.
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
- **XP and badges are local**; they prove nothing to an employer. Checklists
  (projects, workplace, interview rubrics) are self-reported and earn no XP.
  "Mark section done" on lessons is also self-reported and still earns a
  small amount.
- **Full screen** is offered only where the browser supports the Fullscreen API
  (not on iPhone Safari); zoom and speed work everywhere.
- **No offline mode** (no service worker). Opening a page offline that was not
  loaded yet shows "This page could not load" with a Try again button.
- **Search** is a local keyword index over published items, not full text of
  every lesson section.
- **Read aloud uses the browser's voice** (D-020). Quality varies by device and
  some technical terms are mispronounced; it is off by default and hidden when
  the browser has no English voice.
- **Simple views are English-only** (D-018) and their analogies have not yet
  been reviewed by the owner.
- **In-browser execution** is real only where it is safe and free: the API
  testing request builder sends real requests to an in-page mock API. Other
  panels are deterministic simulations and say so. Lab terminals reject flags
  they do not model and list the ones they support.
- **Analytics is off** until the owner enables Cloudflare Web Analytics.
- **Not deployed to production.** Only a preview deployment exists.

## Testing
- No manual screen-reader pass yet (automated axe checks pass on every page
  visited by e2e).
- Lighthouse scores were measured for the original lesson pages, not yet for
  every new platform page.
- Cross-browser e2e runs only in Chromium (desktop and 375px mobile emulation).
