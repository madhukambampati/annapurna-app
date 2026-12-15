# TechVisual — Privacy

The learner-facing version is `/privacy` (`src/data/site.ts`). This document
is the engineering rule set behind it.

## Principles

1. **No accounts.** No sign-up, login, email collection or password.
2. **Local only.** Progress, bookmarks, preferences, quiz and assessment
   results live in `localStorage` under the keys in `STORAGE_KEYS`
   (`src/lib/storage.ts`). They are never sent to a server.
3. **Local inputs.** Search terms, terminal commands, interview drafts,
   workplace deliverables and quiz answers are processed in memory. Drafts are
   not saved at all.
4. **No third-party trackers or adverts.** The CSP blocks every third-party
   script except Cloudflare Web Analytics (see ANALYTICS_SETUP.md), which is
   off until the owner enables it.
5. **Learner control.** `/my-learning` exports progress as JSON, imports it
   (validated, size-limited, confirmed before replacing) and deletes all
   TechVisual localStorage keys. Offline lessons and optional model files have separate removal controls.
6. **Honest statements.** The privacy page reads `ANALYTICS.enabled`, so it
   cannot claim analytics is off when it is on, or the reverse.

## Data inventory

| Key | Contents | Written by |
|---|---|---|
| `techvisual.progress.v2` | lesson sections, successful workshop checks, selected study topic, quiz best scores, lab tasks, solved incidents, checklists, 100 recent attempts and at most one earlier best per assessment, bookmarks, recent items, activity days, followed path | `src/platform/progress/store.ts` |
| `techvisual.progress.v1` | old format; migrated to v2 and removed | — |
| `techvisual.theme` | light/dark/system | `src/lib/theme.ts` |
| `techvisual.readAloud` | `on` when the learner turned on Read aloud; absent otherwise | `src/lib/speech.ts` |
| `techvisual.narration` | no longer written; an old narration setting is deleted on every visit | removed by `src/lib/legacyAudio.ts` |
| `techvisual.lang` | optional homepage choice (English or Telugu) | local display preference |
| Cache Storage `techvisual-offline-*` | copies of the site's own public files (app shell, scripts, styles, starter files); only after the learner presses "Download offline lessons"; removed by "Remove offline download" | `/techvisual-offline.js` (service worker) |

## Search privacy

Typing or submitting a query leaves the text in tab memory. Search URLs can
include public filters. Opening an existing link that contains a legacy
`?q=` value sends that URL to the host before the page can replace it.
Avoid putting private information in any URL. The referrer policy limits
subsequent referrers to the origin.

## Import safety

`importProgress` rejects files over 512 KB, invalid JSON and wrong formats,
and files missing any section of an export (for example quiz scores), so an
edited or partial file cannot silently erase progress (QA TV-021). It
rebuilds the candidate with the defensive parser and compares it to the
original. Invalid activity keys, impossible scores, inconsistent topic
totals and invalid dates cause rejection before any replacement. This
checks consistency. A local file cannot certify who earned a valid score.
A failed write preserves existing progress and the Terraform snapshot.

## Narration

Workshop captions can be read with an installed local voice after the learner
starts them. The workshop preference is kept for the page session only.
The Python workspace interprets a small supported language subset inside the
browser. Code entered in that workspace is neither uploaded nor saved.

Read aloud is off by default (DECISIONS.md D-020). When a learner turns it on,
diagram captions are spoken by the browser's built-in speech engine
(Web Speech API). Depending on the browser and voice, the operating system or
browser vendor may process that text; TechVisual sends nothing itself. Speech
stops on every page change, and the old narration setting is deleted.

## Learning Help

The roadmap checklist uses the same local progress and backup format as
project checklists. The Learning Help question, selected answer language,
and replies stay in tab memory. Closing the page clears the conversation.

Study notes need no external request. An explicitly confirmed optional AI
download requests public Qwen model weights from Hugging Face and its model
CDN. Those hosts receive ordinary download metadata, such as the IP address
and browser headers. They receive no question, reply, account, or learning
progress. The model can remain in browser origin-private storage so it does
not need to be downloaded each time. Use **Remove downloaded model** on
Learning Help to clear it. It is separate from progress export and reset.

The Terraform lab keeps a bounded snapshot under `techvisual.terraform.v1`.
It contains simulated configuration, resource state, the saved plan and a
fixed vocabulary of task events. Command history and free-text rehearsal notes
are kept in component memory. Successful import clears the previous
simulation snapshot. Deletion checks all localStorage keys. A failure
notice explains how to clear remaining data through browser settings.
