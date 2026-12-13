import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ProgressBar } from '../../components/ui';
import { findStudyLink } from '../../data/studyLinks';
import { CAREER_READINESS } from '../../data/careerReadiness';
import { roadmapListId, type GuidedRoadmap as Roadmap } from '../../data/guidedRoadmaps';
import { duration, journey } from '../../data/journey';
import { introductions } from '../../data/firstSteps';
import { nextResource } from '../../data/nextStudy';
import { findPath } from '../../data/careers';
import { Icon } from '../../components/Icons';
import { AnswerCheck } from '../../lesson-kit/beginner/AnswerCheck';
import { TicketCounter } from './TicketCounter';
import { setCareerPath, toggleChecklistItem } from '../../platform/progress/model';
import { useProgress, useProgressUpdate } from '../../platform/progress/store';

export function GuidedRoadmap({ pathId, roadmap }: { pathId: string; roadmap: Roadmap }) {
  const progress = useProgress();
  const update = useProgressUpdate();
  const listId = roadmapListId(pathId);
  const { steps, done, current, percent, minutes } = journey(pathId, progress);
  const { hash } = useLocation();
  const [selected, setSelected] = useState<string>();
  useEffect(() => {
    if (!hash.startsWith('#milestone-') && hash !== '#roadmap-badge') return;
    const el = document.getElementById(hash.slice(1));
    if (el instanceof HTMLDetailsElement) el.open = true;
    el?.scrollIntoView({ block: 'start' });
  }, [hash]);
  const visible = selected ?? current?.id;
  useEffect(() => {
    const currentButton = document.querySelector('.milestone-map button[aria-current=step]');
    const list = currentButton?.closest('ol');
    if (!list || !currentButton || list.scrollWidth <= list.clientWidth) return;
    list.scrollLeft += currentButton.getBoundingClientRect().left - list.getBoundingClientRect().left - 5;
  }, [current?.id]);
  const intro = introductions[pathId]!;
  const first = current && nextResource(current.resources, progress);
  const path = findPath(pathId)!;
  const follow = () => update(p => setCareerPath(p, pathId));
  const readiness = CAREER_READINESS[pathId];
  const sources = Array.from(new Map(roadmap.steps.flatMap((step) =>
    (step.references ?? []).map((ref) => [ref.href, ref] as const),
  )).values());
  const lessonIds = [...new Set(steps.flatMap((step) => step.resources.filter((r) => r.startsWith('lesson:'))))];

  return (
    <section aria-labelledby="guided-roadmap-heading" className="guided-roadmap" data-testid="guided-roadmap">
      <div className="journey-head journey-box">
        <div>
          <div className="eyebrow">Your roadmap</div>
          <h2 id="guided-roadmap-heading">{current ? `Step ${steps.indexOf(current) + 1} · ${current.title}` : 'Checklist complete'}</h2>
          <p><span>{done} of {steps.length} steps complete</span> · ≈ {duration(minutes)} total</p>
          <ProgressBar value={percent / 100} label="Roadmap checklist progress" text={`${percent}%`} />
        </div>
        {first ? <Link className="btn btn--primary" data-testid="start-journey" to={first.url} onClick={follow}>
          {percent ? 'Continue' : 'Start with'} {first.title} <Icon name="arrow"/>
        </Link> : current ? <a className="btn btn--primary" href={`#milestone-${current.id}`} onClick={() => setSelected(current.id)}>Check your work</a> :
          <Link className="btn" to="#roadmap-badge">View checklist badge</Link>}
      </div>
      {done === 0 && <div className="first-decision journey-box">
        <p className="eyebrow">Try the job · 30 seconds</p>
        <AnswerCheck question={{ question: intro.situation, options: intro.choices, correct: intro.answer, reason: intro.why }} reveal />
      </div>}
      <div className="journey-layout">
        <ol className="milestone-map" aria-label="Roadmap milestones" data-testid="milestone-map">
          {steps.map((step, i) => (
            <li key={step.id}>
              <button className="btn" type="button" data-state={step.done ? 'done' : current === step ? 'current' : 'ahead'}
                aria-current={current === step ? 'step' : undefined} aria-controls={`milestone-${step.id}`}
                onClick={() => {
                  setSelected(step.id);
                  const target = document.getElementById(`milestone-${step.id}`);
                  if (!(target instanceof HTMLDetailsElement)) return;
                  target.open = true;
                  target.querySelector('summary')?.focus();
                }}>
                <span className="node">{step.done ? '✓' : i + 1}</span>
                <strong>{step.title}</strong>
                <span>{step.done ? 'Complete' : current === step ? 'You are here' : 'Later'} · {duration(step.minutes)}</span>
              </button>
            </li>
          ))}
        </ol>
        <ol className="guided-roadmap__steps">
          {steps.map((step, index) => (
            <li key={step.id} className="skill" data-step={step.id}>
              <details id={`milestone-${step.id}`} open={visible === step.id}>
                <summary>Step {index + 1}. {step.title}{step.done && <span className="badge badge--status-done">Complete</span>}</summary>
                <div className="guided-roadmap__content">
                  <p><strong>Learn</strong> {step.learn}</p>
                  <ol className="study-order">
                    {step.resources.map(key => {
                      const resource = findStudyLink(key)!;
                      return <li key={key}>
                        <Link className="study-link" to={resource.url} onClick={follow}>{resource.title}</Link>
                        {!roadmap.steps[index]!.resources.includes(key) && <small>Foundation</small>}
                      </li>;
                    })}
                  </ol>
                  <p><strong>Practice</strong> {step.practice}</p>
                  {pathId === 'ai-engineer' && step.id === 'python' && <TicketCounter/>}
                  <p><strong>Done when</strong> {step.doneWhen}</p>
                  {(step.download || step.references) && <ul className="link-list">
                    {step.download && <li><a href={step.download.href} download>{step.download.label}</a></li>}
                    {step.references?.map(ref => <li key={ref.href}><a href={ref.href} target="_blank" rel="noopener noreferrer">{ref.label}</a></li>)}
                  </ul>}
                  {step.inherited ? (
                    <p className="small" data-testid="roadmap-foundation-complete">Complete from your {findStudyLink(`path:${step.completedByPath}`)!.title} checklist.</p>
                  ) : (
                    <label className="quiz__opt">
                      <input type="checkbox" checked={step.done} onChange={() => {
                        update(p => toggleChecklistItem(setCareerPath(p, pathId), listId, step.id, new Date()));
                        setSelected(undefined);
                      }} />
                      <span>Mark Step {index + 1} complete</span>
                    </label>
                  )}
                </div>
              </details>
            </li>
          ))}
        </ol>
      </div>
      <div className="badge-preview" id="roadmap-badge">
        <Icon name="medal"/>
        <div><strong>{current ? 'Earn your' : 'Earned'} {path.title} checklist badge</strong>
          <p>Check off every step when you can demonstrate the task. This is your own record of practice.</p>
          <details open={hash === '#roadmap-badge'}>
            <summary>Badge criteria</summary>
            <ol>{steps.map(step => <li key={step.id}><strong>{step.title}</strong> · {step.doneWhen}</li>)}</ol>
            <p>This checklist is self-reported. Sharing this link shows the criteria only. Progress stays in this browser.</p>
          </details>
        </div>
      </div>
      <details className="roadmap-prep" open={pathId === 'qa-automation'}>
        <summary>Background and prerequisites</summary>
        <p>{roadmap.start}</p>
        <p>Time estimates add up lesson and lab durations. Allow about 90 minutes per guided project and 30 minutes per other activity. Independent portfolio work can take longer.</p>
      {readiness && (
        <section aria-labelledby="career-readiness-heading" className="next-step" data-testid="career-readiness">
          <h3 id="career-readiness-heading">Before you start</h3>
          <p>{readiness.instruction}</p>
          <ul className="link-list">{readiness.resources.map((key) => {
            const resource = findStudyLink(key)!;
            return <li key={key}><Link to={resource.url}>{resource.title}</Link></li>;
          })}</ul>
        </section>
      )}
      {roadmap.preparation && (
        <details className="roadmap-prep">
          <summary>Optional prep if you are new to computers and the web</summary>
          <ul>{roadmap.preparation.map((key) => {
            const resource = findStudyLink(key)!;
            return <li key={key}><Link to={resource.url}>{resource.title}</Link></li>;
          })}</ul>
        </details>
      )}
      </details>
      <p><Link to="/help">Ask a question about what you’re learning</Link></p>
      {roadmap.connections && (
        <ul className="link-list">{roadmap.connections.map((route) =>
          <li key={route.href}><Link to={route.href}>{route.label}</Link></li>,
        )}</ul>
      )}
      <details id="roadmap-sources" className="roadmap-prep">
        <summary>Sources and further reading</summary>
        {sources.length > 0 && <ul className="link-list">{sources.map((ref) =>
          <li key={ref.href}><a href={ref.href} target="_blank" rel="noopener noreferrer">{ref.label}</a></li>,
        )}</ul>}
        <p className="muted">See the references at the end of each linked lesson.</p>
        <ul className="link-list">{lessonIds.map((key) => {
          const lesson = findStudyLink(key)!;
          return <li key={key}><Link to={`${lesson.url}#references`}>{lesson.title} references</Link></li>;
        })}</ul>
      </details>
    </section>
  );
}
