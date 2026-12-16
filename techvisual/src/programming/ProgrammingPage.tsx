import { lazy, Suspense, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader, ProgressBar } from '../components/ui';
import { useDocumentHead } from '../lib/useDocumentHead';
import NotFoundPage from '../pages/NotFoundPage';
import { useProgress } from '../platform/progress/store';
import { programmingHead } from '../seo/programming';
import { courseStatus, LANGUAGE_COURSES, listFor, MODULE_COUNT, PROGRAMMING, STAGES } from './catalogue';
import { Studio } from './Studio';
import type { LanguageCourse, LanguageId } from './types';
import './programming.css';

const sources = {
  python: () => import('./python'),
  javascript: () => import('./javascript'),
  typescript: () => import('./typescript'),
  java: () => import('./java'),
  rust: () => import('./rust'),
};
function loadCourse(id: LanguageId) {
  return lazy(async () => {
    const { default: course } = await sources[id]();
    return { default: () => <Course course={course} /> };
  });
}
const pages = LANGUAGE_COURSES.map(info => ({ info, View: loadCourse(info.id) }));

const details: Record<LanguageId, { mark: string; goal: string; start: string; planned: string; path: string; role: string }> = {
  python: { mark: 'Py', goal: 'Data & automation', start: 'Begin with a stock count. Follow how one pickup changes the number of units left.', planned: 'Files, handling errors, reusable modules, classes and automated tests', path: 'data-scientist', role: 'Data Scientist' },
  javascript: { mark: 'JS', goal: 'Web development', start: 'Begin with a shopping cart. See how adding one item changes the number on screen.', planned: 'Browser events, page updates, network requests, promises and tests', path: 'frontend', role: 'Frontend Developer' },
  typescript: { mark: 'TS', goal: 'Safer web applications', start: 'Learn how a program can check the kind of data it receives before it runs.', planned: 'Reusable types, generics, modules, project settings and testing', path: 'fullstack', role: 'Full Stack Developer' },
  java: { mark: 'J', goal: 'Backend & QA automation', start: 'Begin with a support desk. Count open tickets and check whether a build is ready.', planned: 'Collections, exceptions, multithreading, JUnit testing and Spring Boot', path: 'qa-automation', role: 'QA Automation Engineer' },
  rust: { mark: 'Rs', goal: 'Systems programming', start: 'Begin with a support queue. See when Rust lets you update a value or share it safely.', planned: 'Structured data, error handling, lifetimes, traits, concurrency and Cargo tests', path: 'backend', role: 'Backend Developer' },
};

export default function ProgrammingPage() {
  const { languageId } = useParams();
  const entry = pages.find(row => row.info.id === languageId);
  if (!languageId) return <Directory />;
  if (!entry) return <NotFoundPage />;
  return <Suspense fallback={<p role="status">Loading {entry.info.name} practice…</p>}><entry.View /></Suspense>;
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
          const progress = p.checklists[listFor(info.id)];
          const status = courseStatus(progress);
          return <li key={info.id} data-language={info.id}>
            <div className="coding-goal"><span aria-hidden="true">{meta.mark}</span>{meta.goal}</div>
            <h3><Link to={'/programming/' + info.id}>{info.name}</Link></h3>
            <p>{info.summary}</p>
            <span className="coding-action">{status.finished ? 'Foundations complete' : progress?.length
              ? 'Resume module ' + (status.step + 1) + ' · ' + STAGES[status.stage]
              : 'Start · 5 modules'} <span aria-hidden="true">→</span></span>
          </li>;
        })}
      </ul>
    </section>
    <section>
      <h2>What happens when I run code?</h2>
      <p>Code is a set of written instructions. An input is a value you give the program. The output is what it shows you. Follow the highlighted instruction and watch the values change.</p>
      <p>These exercises simulate specific examples in this browser. You can try every step without an account or a download. Each language also has instructions to check the examples on your own computer.</p>
      <Link className="study-link" to="/learn/programming">Explore shared programming concepts</Link>
    </section>
  </article>;
}

function Course({ course }: { course: LanguageCourse }) {
  const { id, steps } = course;
  const { goal, start, planned, path, role } = details[id];
  const info = LANGUAGE_COURSES.find(c => c.id === id)!;
  const head = programmingHead(info);
  useDocumentHead(head);
  const p = useProgress();
  const saved = p.checklists[listFor(id)] ?? [];
  const status = courseStatus(saved);
  const [step, setStep] = useState(status.step);
  const open = (index: number) => {
    setStep(index);
    requestAnimationFrame(() => document.getElementById('program-heading')?.focus());
  };
  return <article className="coding" data-language={id}>
    <PageHeader title={info.name + ' foundations'} eyebrow={goal} crumbs={head.breadcrumbs}
      intro={<><p>{start}</p>
        {id === 'typescript' ? <p>First learn variables, conditions and functions in <Link to="/programming/javascript">JavaScript foundations</Link>.</p>
          : <p>No coding experience needed. All five modules run in your browser.</p>}
      </>} />
    <ProgressBar value={saved.length / (MODULE_COUNT * STAGES.length)} label={info.name + ' foundations'}
      text={status.finished ? 'Foundations complete' : status.count + ' of ' + MODULE_COUNT + ' modules complete'} />
    <nav aria-label="Course modules">
      <ol className="coding-roadmap">{steps.map((s, i) =>
        <li key={s.title}><button type="button" onClick={() => open(i)} aria-current={step === i ? 'step' : undefined}>
          <span>{status.done[i] ? '✓ Complete' : 'Module ' + (i + 1)}</span>{s.title}
        </button></li>)}</ol>
    </nav>
    <Studio key={step} course={course} index={step} onOpen={open} />
    <section className="coding-next">
      <h2>After the foundations</h2>
      <p><strong>Planned in this course</strong> · {planned}.</p>
      {id === 'javascript' && <p><Link to="/programming/typescript">Continue to TypeScript foundations</Link></p>}
      <p><Link to={'/career-paths/' + path}>Explore the {role} roadmap</Link> · <Link to="/programming">All languages</Link> · <Link to="/my-learning">My Learning</Link></p>
    </section>
    <details>
      <summary>Optional local setup and references</summary>
      <p>{course.version}</p>
      <p>{course.local}</p>
      <ul>{course.references.map(ref => <li key={ref.url}><a href={ref.url} rel="noreferrer noopener" target="_blank">{ref.title}</a></li>)}</ul>
      <p className="small muted">Internal review · 16 December 2026 · External review pending. Each example models the lines and values relevant to this exercise. Compiler diagnostics are simplified.</p>
    </details>
  </article>;
}
