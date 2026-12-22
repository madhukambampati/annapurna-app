# TechVisual — Privacy

The learner-facing version is `/privacy` (`src/data/site.ts`). This document
is the engineering rule set behind it.

## Principles

1. **No accounts.** No sign-up, login, email collection or password.
2. **Local only.** Progress, bookmarks, preferences, quiz and assessment
   results live in `localStorage` under the keys in `STORAGE_KEYS`
   (`src/lib/storage.ts`). They are never sent to a server.
3. **Local inputs.** Terminal commands, interview drafts, workplace
   deliverables and quiz answers are processed locally. All 15 full terminal labs keep a limited
   command history on this device. New practice modes keep entered commands in memory
   only while the lab page stays open. Only completed mode names enter progress backups. Catalogue search text stays in the tab.
   Programming editor code, typed repairs, interview practice and unsubmitted
   answers remain in memory. Progress exports contain completed activity IDs,
   project checkmarks and assessment scores. The unit parameter in a shared
   link identifies public course material only.
4. **No third-party trackers or adverts.** The page CSP allows only
   same-origin scripts and connections. Cloudflare Web Analytics is disabled.
5. **Learner control.** `/my-learning` exports progress as JSON, imports it
   (validated, size-limited, confirmed before replacing) and deletes all
   TechVisual localStorage keys. Offline lessons and optional model files have separate removal controls.
6. **Honest statements.** Disclose the first-party counter separately from
   Cloudflare Web Analytics (`ANALYTICS.enabled`) at `/privacy#visitor-count`.

## Visitor estimates

The [production counter](VISITORS.md) counts browser IDs. Shared browsers,
multiple devices, opt-outs and cleared storage affect these estimates.
Do Not Track and Global Privacy Control suppress activity reports. Reading
the totals does not report an ID or extend the five-minute active window.

Only a random ID and idle time are sent to `/api/visitors` for counting.
Requests omit cookies and referrers. Cloudflare processes network metadata
to serve requests. The counter saves only a SHA-256 digest of the ID and
the last activity time in D1. Records drop out of the rolling count at
30 days and later activity reports prune them in batches. The next eligible visit
after 30 days of inactivity replaces the local ID. Deleting local data
removes the browser entry. Existing D1 records expire independently.

## Optional support

The homepage and Sponsors page use plain external links to the creator's
Buy Me a Coffee and X profiles. Links suppress the referrer. No payment
form, external widget, automatic contact, analytics event or local storage
key is involved. Copying the public enquiry text writes only to the system
clipboard on request. The external services handle any information visitors
choose to share with them, including payments and messages.

## Data inventory

| Key | Contents | Written by |
|---|---|---|
| `techvisual.visitor.v1` | random browser ID and last activity timestamp, shared across tabs and excluded from progress backups | `src/lib/visitors.ts` |
| `techvisual.python-drafts.v1` | up to 16 optional Python shop drafts, each up to 2,200 characters. Save draft writes one to this browser profile. Remove saved draft deletes that copy. A successful progress import or deletion clears them. |
| `techvisual.lesson-drafts.v1` | up to 24 recent lesson drafts, including workshop steps, predictions, example code and its visible output, simulation settings and sample inputs, diagram position and unsubmitted lesson quiz selections | `src/lib/lessonDrafts.ts` |
| `techvisual.search.v1` (sessionStorage) | most recent query and random entry ID within the tab | `src/lib/searchSession.ts` |
| `techvisual.progress.more.v1` | Python checkout practice: check counts, hint use and first pass times. Progress added by later releases. Included in backups and deleted with other progress | `src/platform/progress/store.ts` |
| `techvisual.progress.damaged.v2` | most recent damaged progress value before repair, never included in ordinary exports | `src/platform/progress/store.ts` |
| `techvisual.progress.v2` | lesson sections, programming activity checkpoints, successful workshop checks, selected study topic and active roadmap, quiz best scores, lab tasks, finished command exercise modes, solved incidents, checklists, 100 recent attempts and at most one earlier best per assessment, bookmarks, recent items, activity days, followed path | `src/platform/progress/store.ts` |
| `techvisual.progress.v1` | old format; migrated to v2 and removed | — |
| `techvisual.git.v1` | simulated repository, branches, staged files, conflicts, task events and recent terminal history | `src/sims/git/snapshot.ts` |
| `techvisual.docker.v1` | simulated images, containers, ports, volumes, environment settings, events and recent terminal history | `src/sims/docker/session.ts` |
| `techvisual.linux.v1` | simulated disk, services, processes, events and recent terminal history | `src/sims/linux/session.ts` |
| `techvisual.database.v1` | simulated indexes, last query and plan, events and recent terminal history | `src/sims/database/session.ts` |
| `techvisual.kubernetes.v1` | simulated cluster, clock, events, task evidence and recent terminal history | `src/sims/kubernetes/snapshot.ts` |
| `techvisual.terraform.v1` | simulated resources, configuration, plan, events and recent history | Terraform lab |
| `techvisual.networking.v1` | simulated hosts, network settings, events and recent history | Networking lab |
| `techvisual.kafka.v1` | simulated partitions, consumers, clock, events and recent history | Kafka lab |
| `techvisual.api.v1` | simulated orders, last exchange, assertions and recent history | API lab |
| `techvisual.inference.v1` | simulation settings, serial baseline, latest measurement, events and recent history | Inference serving lab |
| `techvisual.evaluation.v1` | synthetic evaluation settings, grades, events and recent history | AI evaluation lab |
| `techvisual.security.v1` | simulated patches, key rotation, events and recent history | Web security lab |
| `techvisual.incident.v1` | simulated clock, status posts, incident state, events and recent history | Incident response lab |
| `techvisual.ui-tests.v1` | simulated selectors, test settings, events and recent history | UI automation lab |
| `techvisual.ml.v1` | simulated model, training settings, events and recent history | Machine learning lab |
| `techvisual.theme` | light/dark/system | `src/lib/theme.ts` |
| `techvisual.readAloud` | `on` when the learner turned on Read aloud; absent otherwise | `src/lib/speech.ts` |
| `techvisual.narration` | no longer written; an old narration setting is deleted on every visit | removed by `src/lib/legacyAudio.ts` |
| `techvisual.lang` | optional homepage choice (English or Telugu) | local display preference |
| Cache Storage `techvisual-offline-*` | copies of the site's own public files (app shell, scripts, styles, starter files); only after the learner presses "Download offline lessons"; removed by "Remove offline download" | `/techvisual-offline.js` (service worker) |

## Search privacy

Catalogue searches run locally. Only validated type, level and technology
filters are shareable. History state holds an opaque ID. The active text
(up to 100 characters) can survive a refresh in sessionStorage, with up to
eight recent entries in tab memory for navigation. Deleting learning data
clears these in the current tab. An old link with `q` may still disclose
its text in the original HTTP request before the browser replaces the URL.
Search text stays out of titles, progress exports and app-generated URLs.

## Local recovery

Before automatic repair the browser keeps the latest damaged v2 value
verbatim. My Learning can download it locally as a private text file. A
new damaged record can replace that copy. When storage cannot preserve
it, the original remains in place. Usable entries or legacy progress
are recovered where possible. Otherwise a fresh record starts empty.
Download the raw file before confirming deletion if you need it. Import
only validated JSON progress backups.

## Import safety

`importProgress` rejects files over 512 KB, invalid JSON and wrong formats,
and files missing any section of an export (for example quiz scores), so an
edited or partial file cannot silently erase progress (QA TV-021). It
rebuilds the candidate with the defensive parser and compares it to the
original. Invalid activity keys, impossible scores, inconsistent topic
totals and invalid dates cause rejection before any replacement. This
checks consistency. A local file cannot certify who earned a valid score.
A failed restore preserves existing progress, lesson drafts and both lab snapshots.

Drafts are restricted to this site and browser profile. Treat a shared profile
as shared access. Use fictional data only. Start practice over removes one
lesson draft after confirmation and leaves earned progress in place. The
backup contains no draft fields. Successful replacement or deletion of
progress also clears drafts. Recently edited drafts take priority if the
count or storage budget is reached. Restoring a draft never starts code,
audio, playback or a quiz submission. Timed assessments remain session-only.

## Narration

Workshop captions can be read with an installed local voice after the learner
starts them. The workshop preference is kept for the page session only.
The Python workspace interprets a small supported language subset inside the
browser. The site never uploads Python code. In checkout practice, only the
Save draft button stores code between visits. People sharing a browser profile
can see those drafts. The progress backup includes full check counts, help
use and time of first pass for each shop exercise. It excludes code, output
and written explanations. Downloadable scripts use invented data on the
learner’s machine. TechVisual does not receive their test results.

Read aloud is off by default (DECISIONS.md D-020). When a learner turns it on,
diagram captions are spoken by the browser's built-in speech engine
(Web Speech API). Depending on the browser and voice, the operating system or
browser vendor may process that text; TechVisual sends nothing itself. Speech
stops on every page change, and the old narration setting is deleted.

## Learning Help

Manual roadmap checks and interview rubric ticks use the same local
progress and backup format as project checklists. The followed path and
the last roadmap used to open a resource are separate preferences. Interview
drafts are excluded. Clearing progress clears rubric ticks too. The Learning Help question, selected answer language,
and replies stay in tab memory. Closing the page clears the conversation.

Study notes need no external request. An explicitly confirmed optional AI
download requests public Qwen model weights from Hugging Face and its model
CDN. Those hosts receive ordinary download metadata, such as the IP address
and browser headers. They receive no question, reply, account, or learning
progress. The model can remain in browser origin-private storage so it does
not need to be downloaded each time. Use **Remove downloaded model** on
Learning Help to clear it. It is separate from progress export and reset.

All 15 full terminal labs keep bounded snapshots
with recent simulated input and output as inert text. They do not replay
commands from storage. Anyone with access to this browser profile may see
them. Only enter sample values. Never type real secrets. Reset removes the
saved workspace for that lab. Undo history is limited to this visit.
Progress exports exclude all 15 workspaces. A successful import clears them. Deletion checks all TechVisual localStorage keys. A failure
notice explains how to clear remaining data through browser settings.
