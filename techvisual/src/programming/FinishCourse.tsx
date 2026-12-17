import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Quiz } from '../components/Quiz';
import { PASS_RATIO } from '../platform/progress/gamification';
import { addAssessment, toggleChecklistItem } from '../platform/progress/model';
import { useProgress, useProgressUpdate } from '../platform/progress/store';
import type { QuizResult } from '../platform/quiz/quiz';
import { questions } from './courses/engine';
import type { Project, Track } from './courses/model';
import { codingList, examId, languageStatus, unitLink } from './progression';
import type { LanguageId } from './types';

export function Portfolio({ project, language }: { project: Project; language: LanguageId }) {
  const update = useProgressUpdate();
  const progress = useProgress();
  const list = codingList(language);
  const report = languageStatus(language, progress);
  return <section aria-labelledby="program-heading">
    <p className="eyebrow">Professional · Portfolio project</p>
    <h2 id="program-heading" tabIndex={-1}>{project.title}</h2>
    <p>{project.brief}</p>
    <p>This assignment runs on your computer. Use the setup instructions below and synthetic data. Your files stay with you.</p>
    <details className="course-detail"><summary>Read the starter code</summary><pre>{project.starter}</pre></details>
    <a className="btn btn--primary" href={'data:text/plain;charset=utf-8,' + encodeURIComponent(project.starter)} download={project.filename}>Download {project.filename}</a>
    <h3>Verify your implementation</h3>
    <p>Run the checks yourself. Tick each item when your output matches. These are self-reported results.</p>
    <ul className="project-checks">{project.checks.map((check, i) => {
      const key = 'project-' + (i + 1);
      return <li key={key}><label><input type="checkbox" checked={report.saved.includes(key)}
        onChange={() => update(p => toggleChecklistItem(p, list, key, new Date()))} />{check}</label></li>;
    })}</ul>
    <h3>Prepare for a code review</h3>
    <p>In your README, include how to run it, a sample input and output, one bug you fixed and the test that prevents it returning. Explain how you handle invalid data.</p>
    <p><strong>Extension</strong> · {project.stretch}</p>
    {report.project && <p className="coding-feedback" role="status">Project checklist complete.</p>}
    <Link className="study-link" to={unitLink(language, 'assessment')}>Take the course assessment →</Link>
  </section>;
}

export function CourseAssessment({ track, language }: { track: Track; language: LanguageId }) {
  const id = examId(language);
  const p = useProgress();
  const update = useProgressUpdate();
  const [attempt, setAttempt] = useState(() => p.assessments.filter(a => a.id === id).length);
  const [grade, setGrade] = useState<QuizResult>();
  const exam = questions(track, attempt);
  const report = languageStatus(language, p);
  const revisit = grade?.results.filter(result => !result.correct);
  return <section aria-labelledby="program-heading">
    <p className="eyebrow">All four levels · {exam.length} questions</p>
    <h2 id="program-heading" tabIndex={-1}>Course assessment</h2>
    <p>Read each snippet and predict the result. Some contain deliberate mistakes. Answer every question. Pass with {Math.ceil(PASS_RATIO * exam.length)} correct. Only your score is saved.</p>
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
        <li key={item.id}><Link to={unitLink(language, item.id)}>{track.topics.find(t => t.id === item.id)?.title}</Link></li>,
      )}</ul></>}
      {report.passed && !report.complete && <Link className="study-link" to={unitLink(language, report.next)}>Continue the remaining coursework →</Link>}
      <p><Link to="/my-learning">View saved progress</Link></p>
    </>}
  </section>;
}
