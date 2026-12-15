# TechVisual Round 8 verification

Scope is the 14 December 2026 correction list, based on commit `4231ce8`. The requested inventory is fixed at 29 paths, 133 distinct lessons, 45 labs and 20 technologies. The sitemap has 372 entries. The three Computer Science courses keep their URLs, roadmap order, progress keys and projects.

## A · Technical corrections

| ID | Status | What changed |
|---|---|---|
| A1 | Done | Python assignment binds a name to a value. The ticket example keeps the definition first. |
| A2 | Done | Types belong to values. A name can change what it refers to. Python integers grow with available memory. Fixed-width wrapping is labelled as a model. |
| A3 | Done | Python creates an instance by calling its class, for example `Account()`. |
| A4 | Done | Each account has its own instance fields. Class attributes can be shared. |
| A5 | Done | Nonpositive withdrawals are rejected before subtraction. A negative amount can no longer increase the balance. The exercise includes the missing guard as a reproducible defect, with a repair and regression cases. |
| A6 | Done | Queue and stack costs depend on implementation. The lesson explains shifts on front removal, amortized array growth and a linked queue's tail pointer. |
| A7 | Done | Singly linked deletion generally needs a predecessor. Finding it can take linear time. |
| A8 | Done | Chaining stays in a bucket. Open addressing may probe other slots. |
| A9 | Done | Skipping required cleanup can leak resources on some error paths. |
| A10 | Done | The Git quiz and rehearsal include the edited app.py and the previous README.md. Grading, the experiment and a real Git index were checked. |
| A11 | Done | A normal commit takes a snapshot of the index. Unstaged edits remain in the working directory. |
| A12 | Done | The conflict lesson explains which side is ours and theirs during a rebase. |
| A13 | Done | For a merge revert, `-m` names the mainline parent. Check the parent order before choosing 1. |
| A14 | Done | Automated checks on pull request updates depend on configured triggers. |
| A15 | Done | Web and mobile apps commonly use HTTP. Examples also cover WebSockets, MQTT and offline use. |
| A16 | Done | 401 requires valid credentials. A 403 signals refusal regardless of authentication. Some requests can succeed after waiting on a 408 or 429. Diagram text and related quizzes agree. |
| A17 | Done | Retrying a temporary failure requires an idempotent request or a server-supported idempotency key. |
| A18 | Done | The CORS explanation separates a blocked response read from a failed preflight. The server might already have acted. |
| A19 | Done | The Lighthouse exercise measures TBT as a lab proxy. INP is reported from field data when available. |
| A20 | Done | Paint records drawing commands, rasterization fills pixels and compositing combines layers. |
| A21 | Done | Grouping reads avoids repeated forced layouts. Later writes may require further layout. |
| A22 | Done | An image packages the application and dependencies. A Linux container shares the host kernel. |
| A23 | Done | Containers from the same image start with the same files. Configuration, data and network access affect results. |
| A24 | Done | A join can match values independently of any foreign key constraint. |
| A25 | Done | Containers in a pod share its network namespace, IP and port space. They can share mounted volumes. |
| A26 | Done | Readiness normally controls eligibility for new Service traffic. A failing probe does not shut down the process or prevent every connection. |

## B · Learner experience

| ID | Status | What changed |
|---|---|---|
| B1 | Done | Grow Your Career appears in branding, home metadata, Open Graph, Twitter, footer and share images. Regenerated 134 JPEGs, including 16 previously missing files. |
| B2 | Done | All lesson headers identify the review as internal and show external review as pending. |
| B3 | Done | Local spelling suggestions with a two-edit ceiling respect filters. Both `variabels` and `pythn` lead to Variables, types and memory. |
| B4 | Done | Help gives three links under Closest matches, uses the selected lesson as context, and labels starter links if no words are understood. The coverage copy uses catalogue counts. |
| B5 | Done | The lesson and diagram explain how to proceed without a device voice. A previously saved preference waits for an explicit playback action. |
| B6 | Done | Definitions precede the relevant predictions for Git filenames and staging, HTTP methods and status codes, Docker layers and Kubernetes nodes, namespaces and ReplicaSets. |
| B7 | Done | Every lesson and project has browser practice and optional setup, with commands, expected results and recovery. A small local model is labelled where a full service would be impractical. |
| B8 | Done | The first explanation is present in the HTML. One content-hashed stylesheet replaces the repeated inline block. Native lazy loading covers the stack illustration and career art. |
| B9 | Done | The three subject paths show the skills coverage badge. Explore explains the three cross-listed lessons. Guided runs wait for animation completion and reset cancels credit. Compact links, form fields and controls received bigger tap areas. |

## C · Owner decisions

| ID | Status | Current behavior |
|---|---|---|
| C1 | Done | Owner approved Deep Navy, Teal and Amber. Applied to shared styles, career navigation, lab surfaces, logo and all 134 share cards. The diagram legend retains distinct technical meanings. |
| C2 | Done | Owner approved preview exclusion and public search at launch. Preview HTML and client navigation use `noindex`. Cloudflare keeps its preview header. Only eligible public pages on the official production build can opt into indexing. |

The implementation does not publish to production. See [Deployment](DEPLOYMENT.md) for the separate launch checks.

## Performance evidence

Synthetic cold Chromium navigation at 360 × 640, 6× CPU slowdown, 150 ms latency and 1.6 Mbps down. The same gzip server and route set were used for both builds. The test checks for the interactive heading after the page loads. Times are largest contentful paint in milliseconds, rounded to the nearest millisecond.

| Route | Previous | Round 8 |
|---|---:|---:|
| Home | 2376 | 2356 |
| Variables | 3964 | 1192 |
| RAG | 4060 | 1272 |
| Docker lab | 3272 | 1148 |
| CrashLoopBackOff | 2728 | 1112 |
| DevOps roadmap | 2968 | 1128 |

Run `node scripts/phone-budget.mjs dist` after the build on an idle machine. All six routes met 2500 ms in the measured run. This is a local lab measurement. Real user timings and physical phone performance remain unmeasured. The Variables HTML decreased from 112,387 to 10,175 bytes before compression. The shared stylesheet is a separate first-load request and is reusable on later visits.

## Verification record

- Installed from the lock file with the local npm cache. Regenerated the catalogue and social cards, ran lint, TypeScript and Vitest. All 2,538 tests in 337 files passed. After the header adjustment, the focused lint and 19 SEO and setup tests passed again.
- Built 376 route documents plus the 404 page. Checked all 377 HTML files for a stylesheet link, absence of inline style blocks and absence of the analytics beacon. There were 935 static files. The largest was 10,838,652 bytes. The optional offline download was 5.5 MiB.
- Checked all 133 lesson pages and 17 projects with setup expanded at 375 px. Confirmed the lesson opening, vocabulary order, review labels, practice instructions, single main heading and no horizontal overflow. The session recorded zero third-party requests, non-GET requests, cookies or page errors.
- Ran the actual Python and Java account examples and 74 new Python practice samples. The protected withdrawal exercise rejected negative and zero amounts without increasing the balance. The browser Git quiz accepted the edited app.py and prior README.md. No cloud infrastructure was provisioned. Optional installation guides have not been run against every tool and operating system.
- Paused the guided lab trace mid-animation and confirmed no early credit. Reset cancelled that run. Completion persisted after reload. Repeated with reduced motion. The offline browser test retained project progress after download, disconnection, reload and removal.
- The first desktop pass had 267 passes and 12 failures. Eleven checks encountered two header elements during handoff. The initial banner now has a separate identity. A moving network label briefly dropped to 3.86:1 contrast. It now moves without fading. All 170 tests in the desktop recheck passed, including every earlier failure and a new first-frame accessibility test. The counts overlap.
- All 61 selected mobile Chromium cases passed on the final build. A 375 px WebKit smoke test used the built files and passed typo correction, the review label, the Variables guide and the three Computer Science course-to-lab flows. The Firefox runner stalled before creating a page and logged sandbox initialization errors. Firefox remains unverified. These checks do not establish physical Safari or Android compatibility.
- The original 15 small targets were not individually identified. The regression measures card and study links at 375 px on the path directory, technology directory and Data Structures roadmap. Control and prerequisite styles are shared across routes.
