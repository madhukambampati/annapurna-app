# TechVisual — Lesson schema

Every published lesson has the same 20-part structure, rendered by
`src/lesson-kit/StandardLesson.tsx`. Words live in
`content/<lesson-id>/en.json` (type `LessonContent`, `src/content/schema.ts`);
behaviour lives in code (`src/lessons/<lesson-id>/`). `validateLessonContent`
(`src/content/validate.ts`) enforces the rules below in every lesson's
`content.test.ts`, so a lesson with a missing part cannot pass CI.

## The opening of every English lesson

`introduction` belongs to the lesson JSON. The page, direct workshop link,
English help prompt and static fallback use the same text. Place it under
the title and before any exercise. It adds no progress requirement.

Alongside the introduction, `vocabulary` is an object containing two to six
terms with plain English meanings up to 180 characters each. Expand acronyms,
explain setup assumptions and use the lesson’s own meaning of a term. A
network partition and a partition in a stream are different concepts. Terms
are visible immediately before either workshop and in the static fallback.
Their read-aloud control is separate from the introduction.

For optional first-run guides, add an entry keyed by lesson ID in
`src/data/exampleSetup.ts`. The first item in `steps` gives a no-install
browser exercise. A later step can contain a single newline before a
copyable command. Include the complete local example, the expected result,
a recovery tip and an official source. Verify commands without personal data
or paid infrastructure. `#setup` opens this guide directly.

| Field | Purpose | Maximum characters |
|---|---|---|
| `question` | Name the idea in a learner's question ending in a question mark | 85 |
| `meaning` | Define it without assuming familiarity with tools or code | 211 |
| `purpose` | Say what the learner can do with it or what problem it solves | 175 |
| `example` | Work through a familiar situation, including the outcome | 240 |
| `check` | Ask about a different situation using the same idea | 175 |
| `answer` | Explain how to reach the answer, revealed on request | 195 |

All fields are required, plain text and distinct. The first four are available
to the opt-in local reader. Reading or revealing an answer earns no credit.
Run `npm run docs:catalogue` to refresh `src/data/lessonQuestions.json`
when a heading changes. Use a unique question per lesson. The Help tests
check that each heading finds its own lesson even without punctuation.
Check the English content, prerender and browser tests after changes.

## The 20 lesson parts

| # | Part | Source | Rule enforced |
|---|---|---|---|
| 1 | Title and summary | `title`, i18n `lessons.<id>.summary` | non-empty |
| 2 | Last reviewed and status | `_meta.lastReviewed`, `_meta.status` | `YYYY-MM-DD`; known status |
| 3 | Learning objectives | `objectives[]` | ≥ 3 |
| 4 | Prerequisites | registry `prerequisites` | ids must resolve (`registry.test.ts`) |
| 5 | Real-world problem | `problem.paragraphs` | ≥ 1 |
| 6 | Analogy | `analogy.paragraphs` | ≥ 1 |
| 7 | Technical explanation | `explanation.paragraphs`, `points?` | ≥ 1 |
| 8 | Animated diagram | `src/lessons/<id>/diagram.ts` + `strings` | `validateDiagram` = []; every key present |
| 9 | Experiment | `experiment.intro` + `Experiment.tsx`/`sim.ts` | non-empty; sim unit-tested |
| 10 | Configuration / code | `config.intro`, `config.examples[]` | ≥ 1 complete example |
| 11 | Common mistakes | `mistakes[]` | ≥ 3, each with a fix |
| 12 | Break it (failure mode) | `breakIt.intro` + `BreakIt.tsx` | non-empty; failure and recovery tested |
| 13 | Troubleshooting | `troubleshooting[]` | ≥ 2 (symptom, cause, check, fix) |
| 14 | In the workplace | `workplace.paragraphs` | ≥ 1 |
| 15 | Interview questions | `interview[]` | exactly 5 scenario questions with answers |
| 16 | Quiz | `quiz[]` | ≥ 5; `questionProblems` = [] (valid options, correct indices, explanation) |
| 17 | Assignment | `assignment.task/steps/doneWhen` | steps ≥ 2, doneWhen ≥ 1 |
| 18 | Summary | `summary[]` | ≥ 3 |
| 19 | Simplified vs real | `simplifications[]` | ≥ 1 |
| 20 | References | `references[]` | ≥ 2, all `https://` |

Followed by "Next lesson" when the registry defines an order.

Also enforced: `metaDescription` ≤ 200 characters, and no placeholder words
(TODO, TBD, lorem ipsum, placeholder, FIXME, coming soon) anywhere in the file.

## Progress sections

Seven interactive parts count toward section completion (`SECTION_IDS` in
`src/platform/progress/model.ts`): analogy, explanation, diagram, experiment,
breakIt, interview and quiz. A part is marked when the learner scrolls it into
view or uses it. The quiz part is marked when the learner scores at least 80%.
The lesson shows the saved best score and attempt count. The assignment has a
separate, self-reported checklist stored in the same local progress record.

## Registry entry

`src/lessons/registry.ts` (`LESSONS`) lists every published lesson with `id`,
`topic`, `slug` (URL `/learn/<topic>/<slug>`), `title`, `summary`, `level`,
an honest `minutes` estimate, `prerequisites` and search `tags`. Only lessons
in this registry are routed, indexed, searchable and counted in career paths;
topics and skills that have no lesson yet are shown as "Planned".
`modules.ts` maps the id to its lazily loaded `Lesson.tsx`.

## Files for a lesson

```
content/<id>/en.json
src/lessons/<id>/diagram.ts      # DiagramConfig
src/lessons/<id>/sim.ts          # pure, deterministic model
src/lessons/<id>/sim.test.ts
src/lessons/<id>/content.test.ts # lessonContentSuite(...)
src/lessons/<id>/Lesson.tsx      # StandardLesson + Experiment + BreakIt
e2e/<id>.spec.ts (or a shared lesson spec)
```

### Guided practice in every published lesson

The ten featured activities provide individually authored workshops. The remaining
lessons expose a guided route at the lesson URL with `#guided-practice`.
The complete reference lesson and all of its section links remain accessible.
For declarative simulations the workshop selects contrasting outcomes from the
lesson's own bounded control values. Learners first trace the diagram, make a
prediction, manipulate the experiment and then reproduce a target outcome.
The repair must be verified in the same simulation in which the fault was
demonstrated. Lessons with custom simulations provide explicit failure and
recovery predicates. The final check asks the learner to select a repair for a
different incident from the lesson's troubleshooting cases. The scored quiz
continues to use its own questions.
