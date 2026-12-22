import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Quiz } from '../components/Quiz';
import { PASS_RATIO } from '../platform/progress/gamification';
import { addAssessment, toggleChecklistItem } from '../platform/progress/model';
import { useProgress, useProgressUpdate } from '../platform/progress/store';
import type { QuizResult } from '../platform/quiz/quiz';
import { questions } from './courses/engine';
import { projectTests } from './projectTests';
import type { PracticeProject, Project, Track } from './courses/model';
import { codingList, examId, languageStatus, unitLink } from './progression';
import type { LanguageCourse, LanguageId } from './types';

const node = { name: 'Node.js 22 or newer (LTS)', url: 'https://nodejs.org/en/download' };
const setup = {
  python: {
    name: 'Python 3.12', url: 'https://www.python.org/downloads/',
    check: 'python3 --version', run: 'python3 refunds.py',
    note: 'On Windows use py -3 instead of python3 in both commands. Seeing NotImplementedError means you reached the part you need to write.',
  },
  javascript: {
    ...node, check: 'node --version', run: 'node dispatch.mjs',
    note: 'An assertion compares your output with a known result. The second assertion should fail until you finish the function.',
  },
  typescript: {
    ...node, check: 'node --version\nnpm --version',
    run: 'npm install --save-dev typescript@5.9\nnpx tsc intake.ts --strict --target ES2022 --noEmitOnError\nnode intake.js',
    note: 'The first command downloads a compiler into this folder once. The second checks your types and creates JavaScript. Only run the third when the check succeeds.',
  },
  java: {
    name: 'Java Development Kit (JDK) 21', url: 'https://adoptium.net/temurin/releases/?version=21',
    check: 'java --version\njavac --version', run: 'java Main.java',
    note: 'The empty braces in the first output mean no payments have been added yet. Save the file and run the same command after each change.',
  },
  rust: {
    name: 'Rust 1.85 or newer with Cargo', url: 'https://www.rust-lang.org/tools/install',
    check: 'rustc --version\ncargo --version', run: 'cargo test\ncargo run --quiet',
    note: 'Enter HYD,2 and HYD,5 on separate lines. On a new line press Ctrl+D on macOS or Linux, or Ctrl+Z then Enter on Windows, to finish. The starter prints each row separately.',
  },
};

function Setup({ language, filename }: { language: LanguageId; filename: string }) {
  const tools = setup[language];
  return <div className="read-code">
    <h3>Run your first local check</h3>
    <ol>
      <li>Open a terminal, the app where you type commands. Use PowerShell on Windows or Terminal on macOS or Linux.
        Check the installed version by typing each line and pressing Enter.
        <pre>{tools.check}</pre>
        If a command is missing or too old, install <a href={tools.url} target="_blank" rel="noopener noreferrer">{tools.name} ↗</a> for your system.
        Reopen the terminal and check again.</li>
      <li>{language === 'rust'
        ? <>In a new folder, run these commands once.<pre>{'cargo new dispatch_check\ncd dispatch_check'}</pre>Replace the generated <code>src/main.rs</code> with your downloaded <code>{filename}</code>. Stay in the folder containing <code>Cargo.toml</code>.</>
        : <>Save <code>{filename}</code> in a new folder. Open that folder in a code editor and use its terminal, or type <code>cd </code> followed by the folder path in quotes. Check the filename with <code>ls</code>.</>}</li>
      <li>Run the starter before changing it. {tools.note}<pre>{language === 'python' ? 'python3 ' + filename : tools.run}</pre></li>
    </ol>
  </div>;
}

export function Portfolio({ project, language, next }: {
  project: Project | PracticeProject; language: LanguageId; next?: PracticeProject;
}) {
  const update = useProgressUpdate();
  const progress = useProgress();
  const list = codingList(language);
  const report = languageStatus(language, progress);
  const tests = projectTests(language, project);
  const prefix = 'id' in project ? 'practice-' + project.id : 'project';
  const complete = project.checks.every((_, i) => report.saved.includes(prefix + '-' + (i + 1)));
  return <section aria-labelledby="program-heading">
    <p className="eyebrow">Professional · Portfolio project</p>
    <h2 id="program-heading" tabIndex={-1}>{project.title}</h2>
    <p>{project.brief}</p>
    <p>This assignment runs on your computer. Use the setup instructions below and synthetic data. Your files stay with you.</p>
    <details className="course-detail"><summary>Read the starter code</summary><pre>{project.starter}</pre></details>
    <a className="btn btn--primary" href={'data:text/plain;charset=utf-8,' + encodeURIComponent(project.starter)} download={project.filename}>Download {project.filename}</a>
    <Setup filename={project.filename} language={language} />
    <h3>Build it in small steps</h3>
    <ol className="build-steps">{project.preparation.map(item => <li key={item}>{item}</li>)}</ol>
    <h3>Verify your implementation</h3>
    <div className="read-code">
      <strong>Run the extra tests on your computer</strong>
      <p>{tests.instructions}</p>
      <details><summary>Read the tests</summary><pre>{tests.code}</pre></details>
      <a className="btn" href={'data:text/plain;charset=utf-8,' + encodeURIComponent(tests.code)} download={tests.filename}>Download {tests.filename}</a>
      <pre>{tests.command}</pre>
    </div>
    <p>Run the checks yourself. Tick each item when your output matches. These are self-reported results.</p>
    <ul className="project-checks">{project.checks.map((check, i) => {
      const key = prefix + '-' + (i + 1);
      return <li key={key}><label><input type="checkbox" checked={report.saved.includes(key)}
        onChange={() => update(p => toggleChecklistItem(p, list, key, new Date()))} />{check}</label></li>;
    })}</ul>
    <h3>Prepare for a code review</h3>
    <p>In your README, include how to run it, a sample input and output, one bug you fixed and the test that prevents it returning. Explain how you handle invalid data.</p>
    <p><strong>Extension</strong> · {project.stretch}</p>
    {complete && <p className="coding-feedback" role="status">Project checklist complete.</p>}
    {next && <p><Link className="study-link" to={unitLink(language, 'project-' + next.id)}>Optional practice · {next.title} →</Link></p>}
    <Link className="study-link" to={unitLink(language, 'assessment')}>Take the course assessment →</Link>
  </section>;
}

export function CourseAssessment({ track, course }: { track: Track; course: LanguageCourse }) {
  const language = course.id;
  const id = examId(language);
  const p = useProgress();
  const update = useProgressUpdate();
  const [attempt, setAttempt] = useState(() => p.assessments.filter(a => a.id === id).length);
  const [grade, setGrade] = useState<QuizResult>();
  const exam = questions(track, course, attempt);
  const report = languageStatus(language, p);
  const revisit = grade?.results.filter(result => !result.correct);
  return <section aria-labelledby="program-heading">
    <p className="eyebrow">All four levels · {exam.length} questions</p>
    <h2 id="program-heading" tabIndex={-1}>Course assessment</h2>
    <p>Answer two foundation questions, one from each workshop level and two new situations.
      Pass with {Math.ceil(PASS_RATIO * exam.length)} correct. This checks your reasoning. Use the writing tasks to practise solving a problem from scratch.</p>
    {report.best && <p>Best score · {report.best.score}/{report.best.total} · {report.passed ? 'Passed' : 'Keep practising'}</p>}
    <Quiz key={attempt} questions={exam} submitLabel="Submit and score" onGraded={result => {
      const now = new Date();
      const { score, total, byTopic } = result;
      setGrade(result);
      update(previous => addAssessment(previous, { id, at: now.toISOString(), score, total, byTopic }, now));
    }} onRetry={() => { setGrade(undefined); setAttempt(attempt + 1); }} />
    {grade && <>
      <p className="coding-feedback">{grade.score / grade.total >= PASS_RATIO ? 'You passed this attempt.' : 'Review the missed topics, then retry.'}</p>
      {!!revisit?.length && <><h3>Practise these topics next</h3><ul>{revisit.map(item =>
        <li key={item.id}><Link to={unitLink(language, item.id.startsWith('apply-') ? 'editor' : item.id)}>
          {track.topics.find(t => t.id === item.id)?.title ?? course.steps.find((_, i) => item.id === 'start-' + (i + 1))?.title
            ?? exam.find(q => q.id === item.id)?.prompt}
        </Link></li>,
      )}</ul></>}
      {report.passed && !report.complete && <Link className="study-link" to={unitLink(language, report.next)}>Continue the remaining coursework →</Link>}
      <p><Link to="/my-learning">View saved progress</Link></p>
    </>}
  </section>;
}
