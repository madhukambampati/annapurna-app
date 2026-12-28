import { lazy } from '../lib/lazy';
import { Suspense, useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { PageHeader, ProgressBar } from '../components/ui';
import { codingPractice } from '../data/pathProgramming';
import { findStudyLink } from '../data/studyLinks';
import { useDocumentHead } from '../lib/useDocumentHead';
import NotFoundPage from '../pages/NotFoundPage';
import { PASS_RATIO } from '../platform/progress/gamification';
import { useProgress } from '../platform/progress/store';
import { programmingHead } from '../seo/programming';
import { LANGUAGE_COURSES, PROGRAMMING, STAGES } from './catalogue';
import { levels, type Level, type Topic, type Track } from './courses/model';
import { codingTasks, editableModules, examSize, languageStatus, phases, practiceLink, unitLink, writingTasks, type WritingTask } from './progression';
import { foundationConcept, workshopConcept } from './lessonConcepts';
import { StepTitle } from './StepTitle';
import { TopicPractice } from './TopicPractice';
import { Portfolio, CourseAssessment } from './FinishCourse';
import { Studio } from './Studio';
import type { LanguageCourse, LanguageId } from './types';
import './programming.css';

const Build = lazy(() => import('./independent/Build'));
const CodePractice = lazy(() => import('./CodePractice'));
const workshops = import.meta.glob<Track>('./courses/{python,javascript,typescript,java,rust}.ts', { import: 'default' });
const sources = {
  python: () => import('./python'),
  javascript: () => import('./javascript'),
  typescript: () => import('./typescript'),
  java: () => import('./java'),
  rust: () => import('./rust'),
};
function loadCourse(id: LanguageId) {
  return lazy(async () => {
    const [{ default: course }, track] = await Promise.all([
      sources[id](), workshops['./courses/' + id + '.ts']!(),
    ]);
    return { default: () => <Course course={course} track={track} /> };
  });
}
const pages = LANGUAGE_COURSES.map(info => ({ info, View: loadCourse(info.id) }));

const details: Record<LanguageId, { mark: string; goal: string; start: string; path: string; role: string }> = {
  python: { mark: 'Py', goal: 'Data & automation', start: 'Begin with a stock count. Follow how one pickup changes the number of units left.', path: 'data-scientist', role: 'Data Scientist' },
  javascript: { mark: 'JS', goal: 'Web development', start: 'Begin with a shopping cart. See how adding one item changes the number on screen.', path: 'frontend', role: 'Frontend Developer' },
  typescript: { mark: 'TS', goal: 'Safer web applications', start: 'Learn how a program can check the kind of data it receives before it runs.', path: 'fullstack', role: 'Full Stack Developer' },
  java: { mark: 'J', goal: 'Backend & QA automation', start: 'Begin with a support desk. Count open tickets and check whether a build is ready.', path: 'qa-automation', role: 'QA Automation Engineer' },
  rust: { mark: 'Rs', goal: 'Systems programming', start: 'Begin with a support queue. See when Rust lets you update a value or share it safely.', path: 'backend', role: 'Backend Developer' },
};

export default function ProgrammingPage() {
  const { languageId } = useParams();
  const [params] = useSearchParams();
  const entry = pages.find(row => row.info.id === languageId);
  if (!languageId) return <Directory />;
  if (!entry) return <NotFoundPage />;
  return <Suspense fallback={<p role="status">Loading {entry.info.name} practice…</p>}>{languageId === 'python' && params.get('unit') === 'build'
    ? <Build key={params.toString()} head={programmingHead(entry.info)} /> : <entry.View />}</Suspense>;
}

function Directory() {
  const p = useProgress();
  const head = programmingHead();
  useDocumentHead(head);
  return <article className="coding">
    <PageHeader title={PROGRAMMING.title} eyebrow="Start without installing anything" crumbs={head.breadcrumbs}
      intro={<p>{PROGRAMMING.intro}</p>} />
    <section aria-labelledby="language-heading">
      <h2 id="language-heading">Which language should I learn?</h2>
      <p>New to coding? Try Python first. If your goal is websites, start with JavaScript and then move to TypeScript.</p>
      <ul className="coding-cards">
        {LANGUAGE_COURSES.map(info => {
          const meta = details[info.id];
          const report = languageStatus(info.id, p);
          const status = report.foundations;
          return <li key={info.id} data-language={info.id}>
            <div className="coding-goal"><span aria-hidden="true">{meta.mark}</span>{meta.goal}</div>
            <h3><Link to={'/programming/' + info.id}>{info.name}</Link></h3>
            <p>{info.summary}</p>
            <p className="small muted">5 foundations · {report.total} workshops · Writing practice · Project &amp; assessment</p>
            <span className="coding-action">{report.complete ? 'Review course' : !report.started ? 'Start with step 1'
              : report.saved.length || status.finished ? 'Resume course' : 'Resume module ' + (status.step + 1) + ' · ' + STAGES[status.stage]} <span aria-hidden="true">→</span></span>
          </li>;
        })}
      </ul>
    </section>
    <section>
      <h2>What happens when I run code?</h2>
      <p>Code is a set of written instructions. An input is a value you give the program. The output is what it shows you. Follow the highlighted instruction and watch the values change.</p>
      <p>Guided workshops simulate specific examples. Write your own short programs in the browser using the practice interpreter. For the portfolio project, download the starter and use the free tools listed in each course.</p>
      <Link className="study-link" to="/learn/programming">Explore shared programming concepts</Link>
    </section>
  </article>;
}

interface Unit {
  id: string;
  title: string;
  label?: string;
  keywords: string;
  concepts?: string[];
  done: boolean;
}
interface Group { label: string; units: Unit[]; optional?: boolean }

const levelWriting: Record<Level, { task: WritingTask; title: string }> = {
  Beginner: { task: 'text', title: 'Measure a string' },
  Intermediate: { task: 'difference', title: 'Compare stock counts' },
  Advanced: { task: 'sum', title: 'Combine deliveries' },
  Professional: { task: 'shift', title: 'Check a shift' },
};

const earlyWriting: { task: WritingTask; title: string }[] = [
  { task: 'rate', title: 'Calculate the labels for a new order' },
  { task: 'threshold', title: 'Decide when to reorder stock' },
  { task: 'countdown', title: 'Count down a queue' },
];

function Outline({ groups, current, language }: { groups: Group[]; current: string; language: LanguageId }) {
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const aliases: Record<string, string> = {
    arrays: language === 'python' ? 'list' : 'array', strings: 'string', classes: 'class',
    oop: language === 'rust' ? 'trait' : 'class', 'object oriented programming': 'class',
    loops: 'loop', functions: 'function', exceptions: 'exception',
  };
  // A programming search can be a built-in object property, e.g. "constructor".
  const term = Object.hasOwn(aliases, query) ? aliases[query]! : query;
  function subtitle(unit: Unit) {
    const terms = unit.concepts;
    if (!term || !terms?.length) return null;
    const primary = terms.find(item => item.toLowerCase().includes(term));
    if (!primary || (unit.title + ' ' + (unit.label ?? '')).toLowerCase().includes(primary.toLowerCase())) return null;
    return <small>{primary}</small>;
  }
  const matching = groups.map(group => ({
    ...group, units: group.units.filter(u => [u.label, u.title, u.keywords].join(' ').toLowerCase().includes(term)),
  })).filter(group => group.units.length);
  const count = matching.reduce((sum, group) => sum + group.units.length, 0);
  return <nav className="course-outline" aria-label="Course outline">
    <label className="coding-label">Find a topic
      <input type="search" value={search} placeholder="Strings, arrays, loops…" maxLength={80}
        onChange={e => setSearch(e.target.value)} />
    </label>
    {term && <p role="status" className="small">{matching.length
      ? count + (count === 1 ? ' match' : ' matches')
      : 'No matching topics. Try another word.'}</p>}
    {matching.map(({ label, units, optional }) => <details key={label} open={!!term || units.some(u => u.id === current)}>
      <summary>{label} <span>{units.filter(u => u.done).length}/{units.length}</span>
        {optional && <small>Optional for beginners</small>}
      </summary>
      <ol>{units.map(u => <li key={u.id}>
        <Link aria-current={u.id === current ? 'step' : undefined} to={unitLink(language, u.id)}>
          <span aria-hidden="true">{u.done ? '✓' : '○'}</span>
          <span>{u.done && <span className="visually-hidden">Complete · </span>}
            {u.label ? <StepTitle label={u.label} title={u.title} /> : u.title}
            {subtitle(u)}
          </span>
        </Link>
      </li>)}</ol>
    </details>)}
  </nav>;
}

function Course({ course, track }: { course: LanguageCourse; track: Track }) {
  const { id, steps } = course;
  const { goal, start, path, role } = details[id];
  const info = LANGUAGE_COURSES.find(row => row.id === id)!;
  const head = programmingHead(info);
  useDocumentHead(head);
  const progress = useProgress();
  const report = languageStatus(id, progress);
  const practice = progress.studyPath ? codingPractice(progress.studyPath) : undefined;
  const roadmap = practice?.languages.includes(id) ? findStudyLink('path:' + progress.studyPath) : undefined;
  const [params, setParams] = useSearchParams();
  const [initial] = useState(report.next);
  const [show, setShow] = useState(false);
  const [editor, setEditor] = useState<HTMLTextAreaElement | null>(null);
  // Keep the five positional start-N ids and module-N checkpoints intact.
  const first = track.topics.filter(t => t.id.startsWith('first-'));
  const workshops = track.topics.filter(t => !t.id.startsWith('first-'));
  // Number only lessons, in the same order as the unfiltered outline.
  // Optional projects and the editor never interrupt the step sequence.
  let number = 0;
  const stepLabel = (concept: string) => 'Step ' + (++number) + ' · ' + concept;
  function workshop(t: Topic): Unit {
    return {
      id: t.id, title: t.title, label: stepLabel(workshopConcept(id, t)),
      concepts: t.concepts, keywords: [t.id, ...t.concepts].join(' '),
      done: phases.every(phase => report.saved.includes(phase + '-' + t.id)),
    };
  }
  const projects = track.projects ?? [];
  const groups: Group[] = [
    { label: 'Start here', units: [
      ...first.map(workshop),
      ...steps.map((step, i) => ({
        id: 'start-' + (i + 1), title: step.title, label: stepLabel(foundationConcept(id, i)),
        keywords: step.concept, done: !!report.foundations.done[i],
      })),
    ] },
    { label: 'Write from scratch', units: [
      { id: 'editor', title: 'Write code & run tests', keywords: 'editor practice interpreter', done: report.exercises === codingTasks.length },
    ] },
    ...levels.map(level => ({
      label: level, optional: level !== 'Beginner', units: workshops.filter(t => t.level === level).map(workshop),
    })),
    { label: 'Apply your skills', optional: true, units: [
      { id: 'project', title: 'Portfolio project', keywords: track.project.title, done: report.project },
      ...projects.map(p => ({
        id: 'project-' + p.id, title: p.title, keywords: p.id + ' project ' + p.brief,
        done: p.checks.every((_, i) => report.saved.includes('practice-' + p.id + '-' + (i + 1))),
      })),
      { id: 'assessment', title: 'Course assessment', keywords: 'quiz score', done: report.passed },
    ] },
  ];
  const all = groups.flatMap(group => group.units);
  const unit = all.find(u => u.id === params.get('unit'))?.id ?? initial;
  const current = all.findIndex(u => u.id === unit);
  const label = all[current]?.label;
  const suggested = all.find(u => u.id === report.next);
  const index = steps.findIndex((_, i) => unit === 'start-' + (i + 1));
  const topic = track.topics.find(t => t.id === unit);
  const beginner = groups.find(g => g.label === 'Beginner')!.units;
  const firstGoal = [...groups[0]!.units, ...beginner];
  const firstMissing = firstGoal.find(u => !u.done);
  const atGoal = !firstMissing;
  const levelGroup = topic && groups.find(g => g.label === topic.level);
  const endOfLevel = !!levelGroup && levelGroup.units.at(-1)?.id === unit;
  const writing = topic ? (endOfLevel || levelGroup?.units[0]?.id === unit ? levelWriting[topic.level] : undefined)
    : earlyWriting[index];
  const initialTask = writingTasks.find(task => task === params.get('practice'));
  const returnTo = all.find(u => u.id !== 'editor' && u.id === params.get('from'));
  const sourceModule = steps.find((_, i) => returnTo?.id === 'start-' + (i + 1) && editableModules[id].includes(i + 1));
  const editLink = unitLink(id, 'editor') + '&from=' + unit;
  // Follow the displayed lesson numbers, skipping the editor shortcut and
  // optional projects. Browsing ahead never awards progress for a skipped task.
  const nextStep = all.slice(current + 1).find(u => u.label);
  const afterLessons = report.exercises === codingTasks.length ? 'project' : 'editor';
  const nextTopic = nextStep?.id ?? afterLessons;
  const afterEditor = returnTo ?? all.find(u => u.label && !u.done) ?? all.find(u => u.id === 'project');
  const nextActivity = label ? all.find(u => u.id === nextTopic)
    : unit === 'editor' ? afterEditor
    : unit === 'assessment' ? undefined : all.find(u => u.id === 'assessment');
  const practiceIndex = projects.findIndex(p => unit === 'project-' + p.id);
  const project = unit === 'project' ? track.project : projects[practiceIndex];
  const required = all.filter(u => !u.id.startsWith('project-'));
  const completed = required.filter(u => u.done).length;
  const optionalDone = all.filter(u => u.id.startsWith('project-') && u.done).length;
  const requiredLabel = required.length + ' required activities';
  const optionalLabel = projects.length + ' optional projects';
  const courseResult = report.legacyOnly ? 'Course complete · Original syllabus. Current course · ' : report.complete ? 'Course complete · ' : '';
  const prior = useRef(unit);
  useEffect(() => {
    if (prior.current === unit) return;
    prior.current = unit;
    const frame = requestAnimationFrame(() => {
      document.getElementById('program-heading')?.focus({ preventScroll: true });
      document.getElementById('course-work')?.scrollIntoView({ block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [unit]);
  const foundation = index >= 0 && index < steps.length;
  return <article className="coding course-page" data-language={id}>
    <PageHeader title={info.name + (foundation ? ' foundations' : ' programming')} eyebrow={goal} crumbs={head.breadcrumbs}
      intro={<p>{foundation ? start : info.summary} {id === 'typescript'
        ? <>New to coding? <Link to="/programming/javascript">Take JavaScript first</Link>. It has separate steps for if/else and loops.</>
        : 'No prior coding experience required.'}</p>} />
    {roadmap && practice && <p className="small">
      <Link to={roadmap.url + '#milestone-' + practice.step}>← Back to {roadmap.title}</Link>
    </p>}
    <div className="course-overview">
      <div><strong>Full course</strong>
        <ProgressBar value={completed / required.length} label={info.name + ' course'}
          text={courseResult + completed + ' of ' + requiredLabel + ' complete'} />
        {projects.length > 0 && <span className="small">{optionalDone} of {optionalLabel} complete</span>}
      </div>
      <div className="course-shortcuts">
        {unit === 'editor'
          ? <button type="button" className="btn" disabled={!editor} onClick={() => {
            editor?.focus({ preventScroll: true });
            editor?.scrollIntoView({ block: 'center' });
          }}>Jump to editor</button>
          : <Link to={unit.startsWith('first-') ? editLink : unitLink(id, 'editor')}>Write code</Link>}
        {id === 'python' && <Link to={unitLink(id, 'build')}>{progress.pythonBuild ? 'Resume checkout' : 'Build a checkout'}</Link>}
        <Link to={unitLink(id, 'project')}>Project</Link>
        <Link to={unitLink(id, 'assessment')}>Assessment</Link>
        <Link to="/help" state={{ programmingCourse: id }}>Ask about {info.name}</Link>
      </div>
    </div>
    <div className="first-goal" data-testid="beginner-goal">
      {atGoal ? <>
        <strong>Beginner goal reached. You can stop here.</strong>
        <span> Your progress is saved in this browser. Continue through the other levels for full course credit.</span>
        <Link to="/my-learning">View My Learning →</Link>
      </> : <>
        <strong>First goal · {firstGoal.filter(u => u.done).length} of {firstGoal.length}</strong>
        <span> Complete {first.length} first steps, then {steps.length} foundations and {beginner.length} beginner workshops. You can pause there or go further.</span>
        {unit !== firstMissing.id && <Link to={unitLink(id, firstMissing.id)}>Next for beginners · {firstMissing.label ?? firstMissing.title} →</Link>}
      </>}
    </div>
    <div className="course-shell" id="course-work">
      <div className="course-nav" data-show={show}>
        <button type="button" className="btn outline-toggle" aria-expanded={show} aria-controls="units"
          onClick={() => setShow(!show)}>
          {show ? <>Close course outline · {requiredLabel}{projects.length > 0 && ' + ' + optionalLabel}</>
            : <>Browse course outline{label && ' · ' + label.split(' · ')[0]}</>}
        </button>
        <div id="units" onClickCapture={e => {
          if (e.target instanceof Element && e.target.closest('a')) setShow(false);
        }}>
          <Outline groups={groups} current={unit} language={id} />
        </div>
      </div>
      <div className="course-content">
        {!report.complete && unit !== report.next && (atGoal || report.next !== firstMissing.id) && <Link className="small" to={unitLink(id, report.next)}>
          Next unfinished · {suggested?.label ?? suggested?.title} →
        </Link>}
        {foundation && <Studio key={unit} label={label!} course={course} index={index} onOpen={i => setParams({ unit: 'start-' + (i + 1) })} />}
        {foundation && report.foundations.finished && <Link className="study-link" to={unitLink(id, workshops[0]!.id)}>Explore the topic workshops →</Link>}
        {topic && <TopicPractice key={unit} label={label!} topic={topic} language={id}
          next={nextTopic} />}
        {unit === first[0]?.id && <aside className="writing-invite" aria-label="First writing practice">
          <h3>Try your first line · optional</h3>
          <p>Change a greeting and run it here. You can come back to this step without losing completed activities.</p>
          <Link className="btn" to={editLink}>Write your first line →</Link>
        </aside>}
        {(writing || foundation) && <aside className="writing-invite" aria-label="Independent practice">
          {endOfLevel && topic?.level === 'Beginner' && atGoal && <strong>You can stop here. Your beginner goal is complete.</strong>}
          <h3>{topic ? topic.level : 'First steps'} · Write it yourself</h3>
          {writing && <>
            <p>{writing.title}. Start with one line of input. Write the rest and try four different cases.</p>
            <Link className="btn" to={practiceLink(id, writing.task, unit)}>Open writing task →</Link>
            {report.saved.includes('task-' + writing.task) && <span> ✓ Passed</span>}
          </>}
          {foundation && <Link className="study-link" to={editLink}>{editableModules[id].includes(index + 1)
            ? 'Edit this example and run it →' : 'Explore the practice editor →'}</Link>}
        </aside>}
        {unit === 'editor' && <Suspense fallback={<p role="status">Loading practice editor…</p>}>
          <CodePractice editorRef={setEditor} key={initialTask ?? returnTo?.id ?? 'free'} language={id} initialTask={initialTask} returnTo={returnTo}
            example={sourceModule?.run(sourceModule.input.initial, false).lines.join('\n')} />
        </Suspense>}
        {project && <Portfolio key={unit} project={project} language={id} next={projects[practiceIndex + 1]} />}
        {unit === 'assessment' && <CourseAssessment track={track} course={course} />}
        {id === 'python' && (foundation || ['first-greeting', 'division', 'error-messages', 'boundary-tests', 'project', 'assessment'].includes(unit)) &&
          <aside className="writing-invite" aria-label="Shop challenge">
            <strong>Apply it in a grocery store</strong>
            <p>Write your own Python. Check it against different orders, then try a new problem tomorrow. This practice is optional.</p>
            <Link className="study-link" to={unitLink(id, 'build') + '&task=' + (foundation
              ? ['stock', 'discount', 'basket', 'tax', 'basket'][index]
              : unit === 'first-greeting' ? 'print' : unit === 'division' ? 'tax' : unit === 'error-messages' ? 'audit' : 'checkout')}>Try the shop challenge →</Link>
          </aside>}
        {report.legacyOnly && <p className="coding-feedback">Course complete · Original syllabus. Your earlier work still counts. <Link to={unitLink(id, report.next)}>Explore the added workshops →</Link></p>}
        {report.complete && !report.legacyOnly && <p className="coding-feedback">Course complete. You finished the exercises, checked your project and passed the assessment.</p>}
        <details className="course-detail">
          <summary>How to complete this course</summary>
          <ol>
            <li>Finish all four activities in each of the {steps.length} introductory modules.</li>
            <li>In each workshop, predict the result, trace two different inputs to the end, then type and check a repair.</li>
            <li>Pass all {codingTasks.length} coding tasks in Write code. Each one tests four inputs.</li>
            <li>Run the project locally and check your own results against its checklist.</li>
            {projects.length > 0 && <li>The {projects.length} extra practice projects after the portfolio project are optional. Each checklist saves separately.</li>}
            <li>Get at least {Math.ceil(PASS_RATIO * examSize)} of {examSize} assessment questions right in one attempt. You can retry.</li>
          </ol>
          <p>My Learning saves progress in this browser. Export a backup before changing devices.</p>
        </details>
        <details className="course-detail">
          <summary>Optional local setup and references</summary>
          <p>{course.version}</p><p>{course.local}</p>
          {id === 'rust' && <p>Wrap workshop statements in <code>fn main() {'{ … }'}</code> if the snippet omits the entry point. For tests, follow the Cargo example.</p>}
          {id === 'javascript' && <p>Examples that use the document run on a web page. Use the .mjs extension for modules in Node.js.</p>}
          {id === 'typescript' && <p>For the project, use <code>tsc intake.ts --strict --target ES2022 --noEmitOnError</code> followed by <code>node intake.js</code>.</p>}
          <ul>{course.references.map(ref => <li key={ref.url}><a href={ref.url} rel="noopener noreferrer" target="_blank">{ref.title}</a></li>)}</ul>
          <p className="small muted">Internal review · 17 Dec 2026 · External review pending. Guided runs model key lines. Compiler messages are simplified.</p>
        </details>
        <section className="coding-next">
          <h2>Where to go next</h2>
          {nextActivity && <Link className="btn btn--primary" to={unitLink(id, nextActivity.id)}>
            {unit === 'editor' && returnTo ? 'Back to' : 'Next:'} {nextActivity.label ?? nextActivity.title} →
          </Link>}
          {id === 'javascript' && <p><Link to="/programming/typescript">Continue to TypeScript foundations</Link></p>}
          <p><Link to={'/career-paths/' + path}>Explore the {role} roadmap</Link> · <Link to="/programming">All languages</Link> · <Link to="/my-learning">My Learning</Link></p>
        </section>
      </div>
    </div>
  </article>;
}
