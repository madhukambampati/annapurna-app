# Engineering curriculum tracker

Work from techvisual/fresher-roadmaps. Production remains frozen pending owner review. The original learning graph and completion schema stay available.

1. Live parity and inventory captured. Baseline Vitest running. Domain audit and path-by-path review in progress.
2–6. Extend original lessons alongside shared local workbenches in src/studio. The Experiment contract separates replayable state snapshots from the timeline player and knowledge checks. Guard each failure with a reproducible repair.
7–8. Use additive specializations, evidence-first cases and projects. Keep progress export and restore compatible with version 2.
9. Before preview, verify graph integrity, controls, assessment grading, responsive layouts, build, offline size and references. Record real results in TEST_RESULTS.md.

## Preview candidate · 22 December

- Phase 1. 895 live checks against the original candidate. See CURRICULUM_AUDIT.md and CAREER_PATH_AUDIT.md.
- Phases 2–6. Updated 32 existing lesson files. Added 50 interactive modules in five lazy-loaded subject packs. The 40 numbered modes are indexed in src/studio/types.ts. Rebuild the manifest with npm run docs:studio. Run npm run docs:catalogue for changes to the original lesson library.
- Phases 7–8. Connected 30 existing paths with ten specialization extensions. Added 12 workplace investigations, 50 knowledge checks and teach-back prompts, ten projects and starter fixtures. Original IDs and checklist sizes are preserved.
- Phase 9. Corrected the evaluation of lowercase project answers, accessible event names, search keys and sitemap expectations. Full regression results and Cloudflare checks belong in TEST_RESULTS.md. Do not deploy to production.
