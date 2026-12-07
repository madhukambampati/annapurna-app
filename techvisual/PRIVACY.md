# TechVisual — Privacy

The learner-facing version is `/privacy` (`src/data/site.ts`). This document
is the engineering rule set behind it.

## Principles

1. **No accounts.** No sign-up, login, email collection or password.
2. **Local only.** Progress, bookmarks, preferences, quiz and assessment
   results live in `localStorage` under the keys in `STORAGE_KEYS`
   (`src/lib/storage.ts`). They are never sent to a server.
3. **Nothing typed leaves the browser.** Terminal commands, interview drafts,
   workplace deliverables and quiz answers are processed in memory. Drafts are
   not saved at all.
4. **No third-party trackers or adverts.** The CSP blocks every third-party
   script except Cloudflare Web Analytics (see ANALYTICS_SETUP.md), which is
   off until the owner enables it.
5. **Learner control.** `/my-learning` exports progress as JSON, imports it
   (validated, size-limited, confirmed before replacing) and deletes all
   TechVisual keys.
6. **Honest statements.** The privacy page reads `ANALYTICS.enabled`, so it
   cannot claim analytics is off when it is on, or the reverse.

## Data inventory

| Key | Contents | Written by |
|---|---|---|
| `techvisual.progress.v2` | lesson sections, quiz best scores, lab tasks, solved incidents, checklists, assessment attempts, bookmarks, recent items, activity days, followed path | `src/platform/progress/store.ts` |
| `techvisual.progress.v1` | old format; migrated to v2 and removed | — |
| `techvisual.theme` | light/dark/system | `src/lib/theme.ts` |
| `techvisual.narration` | no longer written; an old narration setting is deleted on every visit | removed by `src/lib/legacyAudio.ts` |
| `techvisual.lang` | language preference | i18n |

## Import safety

`importProgress` rejects files over 512 KB, invalid JSON and wrong formats,
then rebuilds the state with the defensive parser (`parseProgress`): unknown
fields are dropped, ids must match `^[a-z0-9][a-z0-9-]*$`, counts are bounded.

## Narration

Voice narration is disabled (DECISIONS.md D-017). The site does not use the
Web Speech API; it cancels any speech left from earlier versions and deletes the
old narration setting.
