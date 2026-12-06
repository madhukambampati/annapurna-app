# TechVisual — Decisions

Architecture decision log. Newest last. Each entry: context, decision,
consequences. Reverse a decision only with a new entry.

## D-001 Keep React 19 + TypeScript + Vite (2026-12-06)
The existing stack meets every requirement in the platform brief.
**Decision:** keep it; no framework migration.

## D-002 Keep hand-written CSS with design tokens instead of Tailwind (2026-12-06)
The brief recommends Tailwind but also says "do not replace existing
frameworks unnecessarily". The site already has a token-based stylesheet
(`--bg`, `--surface`, `--accent`, …) that passes WCAG AA.
**Decision:** extend the token system (light and dark themes via
`[data-theme]`) and split styles into files per area. No Tailwind.
**Consequence:** no new build dependency; CSS stays small (inlined into
prerendered pages).

## D-003 Language-free URLs (2026-12-06)
The brief asks for URLs such as `/learn/kubernetes/self-healing` and
`/career-paths/devops`. English is the only published language.
**Decision:** all pages live at language-free paths. Old `/en/...` and
`/te/...` links redirect with 301 (Cloudflare `_redirects`) and on the
client. The i18n layer stays (UI strings in `en.json`); Telugu files are kept
but dormant. If more languages are published later, they get a prefix
(`/te/...`) and hreflang, without changing English URLs.

## D-004 Progress in localStorage, schema v2 (2026-12-06)
The brief recommends IndexedDB. Progress data (lesson sections, quiz scores,
labs, scenarios, project checklists, bookmarks, recent items, streak days) is
small (well under 100 KB) and needs synchronous reads for first render.
**Decision:** store one versioned JSON document (`techvisual.progress.v2`) via
`SafeStorage`, migrate v1 automatically, and provide export/import/reset.
Move to IndexedDB when large data (private notes, project files) is added.
XP, levels and achievements are *derived* from progress, never stored, so they
cannot drift or be edited into inconsistency.

## D-005 Platform content as typed TypeScript data (2026-12-06)
Career paths, topics, troubleshooting scenarios, comparisons, projects, quiz
banks and workplace assignments are structured data with cross references.
**Decision:** store them as typed modules under `src/data/`, validated by unit
tests (every reference resolves, no placeholders, required fields present).
Long lesson prose stays in `content/<lesson>/en.json`.

## D-006 2D SVG first, 3D later (2026-12-06)
The brief allows Three.js "where it improves learning" with 2D alternatives.
**Decision:** no Three.js yet. The existing SVG diagram engine gains zoom,
fullscreen and speed control. A 3D view will be added only for a lesson where
depth carries meaning, lazily loaded, with the 2D diagram as the default.

## D-007 Simulated terminal only (2026-12-06)
**Decision:** a pure-TS terminal engine parses commands and dispatches to
handlers registered by a simulation (Kubernetes cluster, scenario). Unknown
commands fail with "command not found"; invalid flags fail like the real tool
would. Output is clearly labelled as simulated. Nothing runs on a server or
the host.

## D-008 Cloudflare Web Analytics via Pages integration (2026-12-06)
**Decision:** prefer the Cloudflare Pages Web Analytics toggle (Cloudflare
injects its beacon at the edge), so no token lives in the repository. The CSP
allows `https://static.cloudflareinsights.com` (script) and
`https://cloudflareinsights.com` (beacon). Enabling it is an external account
change and needs owner approval; see `ANALYTICS_SETUP.md`.

## D-009 On-device AI deferred (2026-12-06)
Local models are tens to hundreds of MB and need WebGPU for usable speed.
**Decision:** no model ships with the site. Phase 14 evaluates WebLLM /
Transformers.js behind an explicit opt-in with size display. Core learning
never depends on it.

## D-010 Scope rule superseded (2026-12-06)
The earlier rule "only the 12 lessons in REQUIREMENTS.md" is replaced by the
owner's platform brief of 2026-12-06. New content is added phase by phase;
unfinished items are visible as "Planned" and not indexed.
