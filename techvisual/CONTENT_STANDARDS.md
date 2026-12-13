# TechVisual — Content standards

How to write lessons, labs, incidents, projects, workplace tickets, interview
sets and comparisons. The lesson structure itself is defined in
[LESSON_SCHEMA.md](LESSON_SCHEMA.md); this file is about quality and process.

## 0. Rules for all content

- **Accuracy first.** Use official documentation as the source; every lesson
  lists its references. Every content file records a last-reviewed date.
- **Never fabricate**: no invented statistics, benchmarks, salaries, market
  shares, quotes, testimonials, company names presented as real, or claims of
  expert review the owner has not confirmed.
- **Explain why, how, when and what breaks.** Each topic says why the
  technology exists, how it works, when to use it (and when not), and what
  failure looks like.
- **Separate simplified from real.** Simulations are labelled as simulations;
  lessons list their simplifications.
- **Original.** Never copy text, layouts, diagrams or exercises from other
  platforms (Edufly.dev and others are research references only).
- **Unfinished means "Planned".** Planned items are listed as planned, not
  linked as content, not indexed, not counted toward career-path completion.
- **Incidents** (`src/data/scenarios/`) have realistic evidence for every
  command a learner can type, exactly one correct root cause and fix with
  explanations for every wrong choice, and a prevention section. Every command
  must be typeable in the simulated terminal (`scenarioProblems` checks this).
- **Projects and workplace tickets** describe deliverables and acceptance
  criteria a reviewer could check. Workplace tickets are labelled practice,
  not real employment.
- **Interview answers** are model answers plus a rubric of what a strong answer
  covers; they are never presented as the only correct answer.

## Lessons (detail)

Start with the meaning and purpose of one idea. Assume the learner has
never seen a line of code. Introduce a useful term before asking the learner
to interpret a symbol, inspect a diagram or run anything. Give a concrete
example with an observable result, then let the learner explain a second
case and check the reasoning. Keep that answer hidden until requested.

For example, define a variable as a name a program uses to remember a
value. Track open support tickets, then ask what happens to a pending order
count. Prefer workplace examples, realistic interfaces and technical
diagrams. Avoid cartoon objects, mascots and classroom clip art. The first
example should give the learner enough information to answer without
looking anything up.

Apply the same order to the topic summary, the Learn text on each career
milestone and the introduction to each lab. Preserve prerequisites and
clearly identify simplified or simulated behaviour. Allow new learners
to try the existing eight workshop steps at their own pace.

> Telugu is paused for now (owner decision, 2026-12-05). New lessons need only
> `en.json`; `lessonContentSuite` checks Telugu parity whenever a `te.json` exists.

> New lessons follow the topic plan in `src/data/topics.ts` (CURRICULUM.md).
> Prioritise skills on the focus career paths (D-010).

### 1. Files for a lesson

```
content/<lesson-id>/en.json        # English text
content/<lesson-id>/te.json        # Telugu text (same keys)
src/lessons/<lesson-id>/diagram.ts # DiagramConfig (layout + timeline steps)
src/lessons/<lesson-id>/sim.ts     # experiment + failure logic (pure, deterministic)
src/lessons/<lesson-id>/sim.test.ts
src/lessons/<lesson-id>/content.test.ts
src/lessons/<lesson-id>/Lesson.tsx # composes lesson-kit components
e2e/<lesson-id>.spec.ts
```

Also add the lesson's title and summary to `src/i18n/ui/en.json` and `te.json`
(`lessons.<id>.title`, `lessons.<id>.summary`) and set its status to
`published` in the registry when it is ready.

### 2. Content file format

```json
{
  "_meta": {
    "language": "te",
    "status": "machine-drafted, needs owner review",
    "lastReviewed": "2026-12-04"
  },
  "title": "…",
  "metaDescription": "120–160 characters for search results",
  "analogy": { "paragraphs": ["…"] },
  "explanation": { "paragraphs": ["…"], "points": ["optional bullet", "…"] },
  "experiment": { "intro": "…" },
  "breakIt": { "intro": "…" },
  "interview": [
    { "question": "Scenario question 1", "answer": "…" }
    // exactly 5 items
  ],
  // plus objectives, problem, config, mistakes, troubleshooting, workplace,
  // quiz, assignment, summary, simplifications, references — see LESSON_SCHEMA.md
  "strings": {
    "node.lb": "Load balancer",
    "step.send": "The browser sends a request to the load balancer."
  }
}
```

- `status`: `draft` (English not yet reviewed), `approved` (owner signed off), or
  `machine-drafted, needs owner review` — **required for every Telugu file until
  the owner approves it**. Telugu pages show a visible draft notice meanwhile.
- `lastReviewed`: date the technical content was last checked (shown on the page).
- `strings`: every label the diagram/experiment references by key. Both
  languages must have exactly the same keys (enforced by tests).

### 3. Writing rules (both languages)

**Accuracy**
- Be correct and conservative. Describe common, well-established behaviour.
- **No invented statistics, benchmarks, market shares or vendor claims.**
  Avoid naming vendors unless necessary; never claim one is "the best".
- When behaviour varies between implementations, say so ("many load balancers…",
  "by default, Kubernetes…").
- Simulations are **simplified models**: every experiment/failure panel shows
  the simulation note. Don't present simulated numbers as real measurements.

**Style**
- Short sentences. One idea per sentence. Define a term the first time it appears.
- Analogy first, in everyday language, then map it explicitly to the real system.
- Step descriptions are full sentences that make sense without seeing the
  animation — they are the accessible description of the diagram.
- Interview questions are **scenarios** ("Your service is slow after one server
  restarts. What do you check?"), with answers of 3–6 sentences.

**Telugu**
- Natural, simple, conversational Telugu — how a good teacher would explain it.
- Technical terms may stay in English: *server, request, load balancer, container,
  pod, node, API, DNS, cache*. Don't force awkward literal translations.
- Write English terms in Latin script inside Telugu sentences
  (e.g. "Load balancer requests ని servers కి పంచుతుంది.").
- Keep `{placeholders}` exactly as in English.
- Mark the file `"machine-drafted, needs owner review"` until the owner approves.

### 4. Diagram checklist

- Each step changes one thing and its description says what changed.
- Node labels are short (≤ 14 characters in English) so they fit the node box.
- Provide a `compact` layout (usually vertical) so the diagram is readable at 375px.
- Failure steps set `nodeStates` and later steps restore them (recovery).
- `validateDiagram(diagram)` returns `[]` and every `diagramContentKeys(diagram)`
  key exists in both content files (put this in `content.test.ts`).

### 5. Simulation checklist (`sim.ts`)

- Pure functions: same inputs (and seed) → same outputs. No `Math.random`, no
  timers, no DOM. Use `createRng(seed)` from the engine when randomness is needed.
- Unit-test normal behaviour, edge values of each slider, every failure mode
  and recovery.

### 6. Review workflow

1. Write English, run `npm test`.
2. Draft Telugu with the same keys; status `machine-drafted, needs owner review`.
3. Run `npm run lint && npm run typecheck && npm test && npm run test:e2e`.
4. Owner reviews technical accuracy (English) and language (Telugu), then
   changes `status` to `approved` and updates `lastReviewed`.

## Beginner workshop review

- Start with an everyday situation and the objects the learner can see.
- Ask a prediction before exposing the result. Let the learner change one
  input, see the evidence and explain what changed in plain language.
- Include one safe failure, an actionable repair and a separate validation
  check. Keep deeper commands and terms available from the same lesson.
- Verify the full activity by keyboard and at phone width. Ask a new learner
  to explain the outcome in their own words before claiming the lesson has
  passed a beginner comprehension review.
