/**
 * Generates the catalogue documents (CURRICULUM.md, CAREER_PATHS.md,
 * PROJECT_CATALOGUE.md, TROUBLESHOOTING_SCENARIOS.md, VIRTUAL_WORKPLACE.md,
 * TECHNICAL_REFERENCES.md) from the site data, so the docs always describe
 * what is actually published. Run `npm run docs:catalogue`; a unit test fails
 * when the committed files are out of date.
 */
import { tracks } from '../programming/courses/all';
import { trackKeys } from '../programming/courses/engine';
import { codingList, examId, examSize } from '../programming/progression';
import { CHECKPOINTS, LANGUAGE_COURSES, listFor } from '../programming/catalogue';
import { ASSESSMENTS } from '../data/assessments';
import { assessmentPool } from '../data/assessmentBank';
import { guidedRoadmap, roadmapListId } from '../data/guidedRoadmaps';
import { CATALOG } from '../data/catalog';
import type { LessonContent } from '../content/schema';
import { CAREER_PATHS, FEATURED_PATH_IDS, pathSkills } from '../data/careers';
import { COMPARISONS } from '../data/comparisons';
import { INTERVIEW_SETS, interviewListId, interviewRubricId, rubricPointId } from '../data/interviews';
import { LABS, PLANNED_LABS, labPath } from '../data/labs';
import { PROJECTS, projectListId } from '../data/projects';
import { SCENARIOS } from '../data/scenarios';
import { findSkill } from '../data/skills';
import { DOMAINS, TOPICS } from '../data/topics';
import { TICKETS, ticketListId } from '../data/workplace';
import { orderedTopicLessons } from '../data/sequence';
import { LESSONS, lessonPath } from '../lessons/registry';

const content = import.meta.glob<LessonContent>('../../content/*/en.json', { eager: true, import: 'default' });
const lessonContent = (id: string) => content[`../../content/${id}/en.json`];

// Help needs the question index only. Keep the full lesson in its own lazy chunk.
export function lessonQuestions() {
  return JSON.stringify(Object.fromEntries(LESSONS.map(({ id }) =>
    [id, lessonContent(id)!.introduction.question],
  )), null, 2) + '\n';
}

const HEADER = (title: string, what: string) =>
  `# TechVisual — ${title}\n\n> Generated from the site data by \`npm run docs:catalogue\`. Do not edit by hand: ${what}\n`;
const topicName = (id: string) => TOPICS.find((t) => t.id === id)?.name ?? id;
const cell = (s: string) => s.replace(/\|/g, '\\|').replace(/\n/g, ' ');

function curriculum(): string {
  const out = [HEADER('Curriculum', 'change `src/data/topics.ts`, `src/lessons/registry.ts` or `src/data/labs.ts`.')];
  const planned = TOPICS.reduce((n, t) => n + t.planned.length, 0);
  out.push(`Published lessons: **${LESSONS.length}**. Planned lessons (not built, shown as "Planned" on the site): **${planned}**. Labs: **${LABS.length}** published, **${PLANNED_LABS.length}** planned.\n`);
  out.push('## Programming courses\n');
  out.push('Each language has five foundation modules. Python begins with four guided workshops before those modules. Topic workshops, four coding tasks, the portfolio project, optional practice projects and an eight-question assessment are separate from the lesson and lab counts above.\n');
  out.push('Java starts with six guided workshops before the five original modules. Its four optional practice projects follow the invoice project.\n');
  out.push('JavaScript starts with six guided workshops before the original cart module. Five optional practice projects follow the dispatch queue project.\n');
  out.push('TypeScript starts with six workshops on writing, checking and running a program. Four optional projects follow the original intake project. Compile each starter with its own checks.ts file.');
  out.push('Rust starts with six workshops on writing, compiling and running a program. Five optional projects follow the original manifest project. Each includes separate Cargo tests.');
  for (const c of LANGUAGE_COURSES) {
    const track = tracks[c.id];
    const path = '/programming/' + c.id;
    out.push('### [' + c.name + '](' + path + ')\n');
    for (const t of track.topics) out.push('- ' + t.level + ' · [' + t.title + '](' + path + '?unit=' + t.id + ') — ' + t.concepts.join(', ') + ' · [Reference](' + t.source + ')');
    out.push('- [Project · ' + track.project.title + '](' + path + '?unit=project)\n');
    for (const project of track.projects ?? []) out.push('- [Practice · ' + project.title + '](' + path + '?unit=project-' + project.id + ')\n');
  }
  for (const d of DOMAINS) {
    out.push(`## ${d.name}\n`);
    for (const t of TOPICS.filter((x) => x.domain === d.id)) {
      out.push(`### ${t.name} (\`/learn/${t.id}\`)\n\n${t.summary}\n`);
      const ls = t.id === 'data-structures' ? orderedTopicLessons(t.id) : LESSONS.filter((l) => l.topic === t.id);
      if (ls.length) {
        out.push('Published:\n');
        for (const l of ls) out.push(`- [${l.title}](${lessonPath(l)}) — ${l.level}, ${l.minutes} min`);
        out.push('');
      }
      if (t.planned.length) out.push(`Planned: ${t.planned.map((p) => `${p.title} (${p.level})`).join('; ')}.\n`);
    }
  }
  out.push('## Labs\n');
  for (const l of LABS) out.push(`- **${l.title}** (\`/labs/${l.id}\`, ${topicName(l.topic)}): ${l.tasks.length} tasks.${l.guide ? ` [${l.guide.reference}](${l.guide.source})` : ''}`);
  for (const l of PLANNED_LABS) out.push(`- Planned: **${l.title}** (${topicName(l.topic)}) — ${l.summary}`);
  return out.join('\n') + '\n';
}

function careerPaths(): string {
  const out = [HEADER('Career paths', 'change `src/data/careers.ts` or `src/data/skills.ts`.')];
  const focus = CAREER_PATHS.filter((p) => p.focus);
  out.push(`${CAREER_PATHS.filter(p => !p.course).length} career paths and ${CAREER_PATHS.filter(p => p.course).length} subject courses. **${focus.length}** have guided roadmaps, interview sets and assessments${focus.length < CAREER_PATHS.length ? '; the others are early drafts, marked as such on the site and excluded from the sitemap' : ''}. Featured on the home page: ${FEATURED_PATH_IDS.join(', ')}.\n`);
  out.push('| Path | Status | Skills | Interview questions |\n|---|---|---|---|');
  for (const p of CAREER_PATHS) {
    const iv = INTERVIEW_SETS.find((s) => s.pathId === p.id);
    out.push(`| [${p.title}](/career-paths/${p.id}) | ${p.focus ? 'Guided' : 'Draft'} | ${pathSkills(p).length} | ${iv ? iv.questions.length : '—'} |`);
  }
  out.push('');
  for (const p of focus) {
    out.push(`## ${p.title}\n\n${p.summary}\n`);
    const stages: [string, string[]][] = [['Foundations', p.foundations], ['Beginner', p.beginner], ['Intermediate', p.intermediate], ['Advanced', p.advanced]];
    for (const [name, ids] of stages) out.push(`- **${name}:** ${ids.map((s) => findSkill(s)?.name ?? s).join(', ')}`);
    out.push(`- **Industry examples (some require external training)** ${p.tools.join(', ')}\n`);
  }
  return out.join('\n') + '\n';
}

function projects(): string {
  const out = [HEADER('Project catalogue', 'change `src/data/projects.ts`.')];
  out.push(`${PROJECTS.length} portfolio projects. Learners build them with free tools; TechVisual stores only their checklist, locally.\n`);
  out.push('| Project | Level | Effort | Paths |\n|---|---|---|---|');
  for (const p of PROJECTS) out.push(`| [${p.title}](/projects/${p.id}) | ${p.level} | ${p.hours} | ${p.paths.join(', ')} |`);
  out.push('');
  for (const p of PROJECTS) out.push(`## ${p.title}\n\n${p.summary}\n\nRequirements:\n\n${p.requirements.map((r) => `- ${r}`).join('\n')}\n`);
  return out.join('\n') + '\n';
}

function scenarios(): string {
  const out = [HEADER('Troubleshooting scenarios', 'change the files in `src/data/scenarios/`.')];
  out.push(`${SCENARIOS.length} incident scenarios. Each has an alert, evidence commands with fixed simulated output, a root-cause question, a fix question, three progressive hints, an explanation and prevention points. Every definition is checked by \`scenarioProblems\` in unit tests. Companies, hosts and numbers are fictional.\n`);
  out.push('| Scenario | Topic | Level | Evidence commands |\n|---|---|---|---|');
  for (const s of SCENARIOS) out.push(`| [${cell(s.title)}](/troubleshooting/${s.id}) | ${topicName(s.topic)} | ${s.level} | ${s.evidence.length} |`);
  out.push('\n## Root causes (spoilers)\n');
  for (const s of SCENARIOS) out.push(`- **${s.title}:** ${s.rootCause.find((c) => c.correct)!.text}`);
  return out.join('\n') + '\n';
}

function workplace(): string {
  const out = [HEADER('Virtual workplace', 'change `src/data/workplace.ts`.')];
  out.push(`${TICKETS.length} work tickets. The learner reads the ticket and attachments, writes a deliverable (never saved or sent), ticks acceptance criteria honestly, then compares with a reference approach. People and companies are fictional roles, not real individuals.\n`);
  out.push('| Ticket | Role | Level | Criteria |\n|---|---|---|---|');
  for (const t of TICKETS) out.push(`| [${t.key}: ${cell(t.title)}](/workplace/${t.id}) | ${t.role} | ${t.level} | ${t.acceptance.length} |`);
  return out.join('\n') + '\n';
}

function references(): string {
  const out = [HEADER('Technical references', 'change the `references` in lesson content or `src/data/comparisons.ts`.')];
  out.push('Official or primary sources cited on the site. Each lesson also shows its "last reviewed" date.\n');
  out.push('## Lessons\n');
  for (const l of LESSONS) {
    const c = lessonContent(l.id);
    if (!c) continue;
    out.push(`### ${l.title} (reviewed ${c._meta.lastReviewed})\n`);
    for (const r of c.references ?? []) out.push(`- [${r.title}](${r.url})`);
    out.push('');
  }
  out.push('## Comparisons\n');
  for (const c of COMPARISONS) {
    out.push(`### ${c.title}\n`);
    for (const r of c.references) out.push(`- [${r.title}](${r.url})`);
    out.push('');
  }
  return out.join('\n');
}

// Lesson and career routes need links, duration, prerequisites and task IDs, not task scripts or hints.
export function labIndex() {
  const rows = LABS.map(({ id, title, topic, minutes, prerequisites, guide, tasks }) =>
    JSON.stringify({ id, title, topic, url: labPath(id), minutes, prerequisites, guided: Boolean(guide), taskIds: tasks.map(task => task.id) }),
  );
  return '[\n  ' + rows.join(',\n  ') + '\n]\n';
}

// The progress store starts on every route. Do not ship the question bank,
// lesson content or project instructions just to validate a saved record.
export function progressIndex() {
  const ids = (items: readonly { id: string }[]) => items.map(item => item.id);
  return JSON.stringify({
    lessons: Object.fromEntries(LESSONS.map(({ id }) => {
      const lesson = lessonContent(id)!;
      return [id, { questions: lesson.quiz.length, criteria: lesson.assignment.doneWhen.length }];
    })),
    labs: Object.fromEntries(LABS.map(l => [l.id, ids(l.tasks)])),
    scenarios: Object.fromEntries(SCENARIOS.map(s => [s.id, s.hints.length])),
    topics: ids(TOPICS),
    comparisons: ids(COMPARISONS),
    checklists: Object.fromEntries([
      ...LANGUAGE_COURSES.map(c => [listFor(c.id), CHECKPOINTS]),
      ...LANGUAGE_COURSES.map(c => [codingList(c.id), trackKeys(tracks[c.id])]),
      ...PROJECTS.map(p => [projectListId(p.id), ids(p.steps)]),
      ...TICKETS.map(t => [ticketListId(t.id), ids(t.acceptance)]),
      ...INTERVIEW_SETS.map(s => [interviewListId(s.pathId), ids(s.questions)]),
      ...INTERVIEW_SETS.flatMap(s => s.questions.map(q => [
        interviewRubricId(s.pathId, q.id), q.rubric.map((_, i) => rubricPointId(i)),
      ])),
      ...CAREER_PATHS.map(p => [roadmapListId(p.id), ids(guidedRoadmap(p.id)!.steps)]),
      ['lesson-canary-releases-rollout', ['hold', 'promote']],
    ]),
    assessments: Object.fromEntries([
      ...LANGUAGE_COURSES.map(c => [examId(c.id), { total: examSize, topics: { programming: examSize } }]),
      ...ASSESSMENTS.map(a => {
        const pool = assessmentPool(a);
        const topics: Record<string, number> = {};
        for (const q of pool) topics[q.topic] = (topics[q.topic] ?? 0) + 1;
        return [a.id, { total: Math.min(a.count, pool.length), topics }];
      }),
    ]),
  }, null, 2) + '\n';
}

/** Roadmaps need resource links and checklist sizes, never the entire interview,
 * project, comparison and incident libraries. Generate a compact index at authoring time. */
export function studyLinks() {
  const sizes = new Map<string, number>([
    ...PROJECTS.map(p => ['project:' + p.id, p.steps.length] as const),
    ...TICKETS.map(t => ['workplace:' + t.id, t.acceptance.length] as const),
    ...INTERVIEW_SETS.map(s => ['interview:' + s.pathId, s.questions.length] as const),
  ]);
  const rows = CATALOG.map(d => JSON.stringify([d.key, d.title, d.url, sizes.get(d.key) ?? 0]));
  return '[\n  ' + rows.join(',\n  ') + '\n]\n';
}

export const CATALOGUE_DOCS: Record<string, () => string> = {
  'CURRICULUM.md': curriculum,
  'CAREER_PATHS.md': careerPaths,
  'PROJECT_CATALOGUE.md': projects,
  'TROUBLESHOOTING_SCENARIOS.md': scenarios,
  'VIRTUAL_WORKPLACE.md': workplace,
  'TECHNICAL_REFERENCES.md': references,
};
