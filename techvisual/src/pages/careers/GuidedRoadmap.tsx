import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ProgressBar } from '../../components/ui';
import { findStudyLink } from '../../data/studyLinks';
import { isItemDone } from '../../data/completion';
import { useI18n } from '../../i18n/useI18n';
import { CAREER_READINESS } from '../../data/careerReadiness';
import { roadmapListId, type GuidedRoadmap as Roadmap } from '../../data/guidedRoadmaps';
import { duration, journey } from '../../data/journey';
import { introductions } from '../../data/firstSteps';
import { nextResource } from '../../data/nextStudy';
import { findPath } from '../../data/careers';
import { findProject } from '../../data/projects';
import { Icon } from '../../components/Icons';
import { AnswerCheck } from '../../lesson-kit/beginner/AnswerCheck';
import { TicketCounter } from './TicketCounter';
import { RoadmapTrack } from './RoadmapTrack';
import { startRoadmap, toggleChecklistItem } from '../../platform/progress/model';
import { useProgress, useProgressUpdate } from '../../platform/progress/store';

export function GuidedRoadmap({ pathId, roadmap }: { pathId: string; roadmap: Roadmap }) {
  const { t } = useI18n();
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
  function visit(id: string) {
    setSelected(id);
    const target = document.getElementById(`milestone-${id}`);
    if (!(target instanceof HTMLDetailsElement)) return;
    target.open = true;
    target.querySelector('summary')?.focus({ preventScroll: true });
    // The previous step may collapse while React commits the selection.
    requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
  }
  const intro = introductions[pathId]!;
  const first = current && nextResource(current.resources, progress);
  const path = findPath(pathId)!;
  const begin = () => update(p => startRoadmap(p, pathId));
  const readiness = CAREER_READINESS[pathId];
  const sources = Array.from(new Map(roadmap.steps.flatMap((step) =>
    (step.references ?? []).map((ref) => [ref.href, ref] as const),
  )).values());
  const resources = [...new Set(steps.flatMap(step => step.resources))];
  const lessonIds = resources.filter(key => key.startsWith('lesson:'));
  const projects = resources.filter(key => key.startsWith('project:')).map(key => findProject(key.slice(8))!);

  return (
    <section aria-labelledby="guided-roadmap-heading" className="guided-roadmap" data-testid="guided-roadmap">
      <div className="journey-head journey-box">
        <div className="roadmap-overview">
          <div className="eyebrow"><Icon name="path"/> Your roadmap</div>
          <h2 id="guided-roadmap-heading">{current ? `Step ${steps.indexOf(current) + 1} · ${current.title}` : 'Checklist complete'}</h2>
          <p><span>{done} of {steps.length} steps complete</span> · ≈ {duration(minutes)} guided time</p>
          {projects.length > 0 && <details>
            <summary>Independent project time is extra</summary>
            <ul>{projects.map(project => (
              <li key={project.id}>{project.title} · {project.hours}</li>
            ))}</ul>
          </details>}
          <ProgressBar value={percent / 100} label="Roadmap checklist progress" text={`${percent}%`} />
          {first ? <Link className="btn btn--primary" data-testid="start-journey" to={first.url} onClick={begin}>
            {percent ? 'Continue' : path.course ? 'Start' : 'Start with'} {path.course && '· '}{first.title} <Icon name="arrow"/>
          </Link> : current ? <a className="btn btn--primary" href={`#milestone-${current.id}`} onClick={() => visit(current.id)}>{current.confirm ? 'Confirm your practice' : 'Check your work'}</a> :
            <Link className="btn" to="#roadmap-badge">View checklist badge</Link>}
        </div>
        <RoadmapTrack steps={steps} onVisit={visit} />
      </div>
      {done === 0 && <div className="first-decision journey-box">
        <p className="eyebrow"><Icon name="play"/> {path.course ? 'Try the concept' : 'Try the job'} · 30 seconds</p>
        <p>Take a guess or skip ahead to Step 1. This question is just for practice and won’t affect your progress.</p>
        <AnswerCheck question={{ question: intro.situation, options: intro.choices, correct: intro.answer, reason: intro.why }} reveal />
      </div>}
      <div className="journey-layout">
        <ol className="guided-roadmap__steps">
          {steps.map((step, index) => (
            <li key={step.id} className="skill" data-step={step.id} data-state={step.done ? 'done' : current === step ? 'current' : 'ahead'}>
              <details id={`milestone-${step.id}`} open={visible === step.id}>
                <summary>
                  <span>Step {index + 1}. {step.title}</span>
                  <span className="milestone-meta">
                    {step.done ? <span className="badge badge--status-done">Complete</span> : current === step ? <span className="milestone-current">You are here</span> : null}
                    {duration(step.minutes)} guided
                  </span>
                </summary>
                <div className="guided-roadmap__content">
                  <div className="milestone-material">
                    <p><strong>Learn</strong> {step.learn}</p>
                    <ol className="study-order">
                      {step.resources.map((key, i) => {
                        const resource = findStudyLink(key)!;
                        const completed = isItemDone(progress, key) || (resource.kind === 'path' && step.inherited);
                        const next = current === step && first?.key === key;
                        return <li key={key} data-next={next} data-completed={completed}>
                          <span className="resource-index" aria-hidden="true">{completed ? '✓' : i + 1}</span>
                          <span>
                            <small id={`kind-${step.id}-${i}`}>
                              {t(`kind.${resource.kind}`)}
                              {!roadmap.steps[index]!.resources.includes(key) && ' · Foundation'}
                              {completed ? ' · Complete' : next ? ' · Up next' : ''}
                            </small>
                            <Link className="study-link" to={resource.url} onClick={begin}
                              aria-describedby={`kind-${step.id}-${i}`}>{resource.title}</Link>
                          </span>
                          <Icon name="arrow"/>
                        </li>;
                      })}
                    </ol>
                  </div>
                  <div className="milestone-practice">
                    <p><strong>Practice</strong> {step.practice}</p>
                    {pathId === 'ai-engineer' && step.id === 'python' && <TicketCounter/>}
                    <p><strong>Done when</strong> {step.doneWhen}</p>
                    {(step.download || step.references) && <ul className="link-list">
                      {step.download && <li><a href={step.download.href} download>{step.download.label}</a></li>}
                      {step.references?.map(ref => <li key={ref.href}><a href={ref.href} target="_blank" rel="noopener noreferrer">{ref.label}</a></li>)}
                    </ul>}
                    {step.confirm && <p className="notice" role="status">
                      <strong>All linked activities complete.</strong> Finish the practice above, then confirm this step below.
                    </p>}
                    {step.inherited ? (
                      <p className="small" data-testid="roadmap-foundation-complete">Complete from your {findStudyLink(`path:${step.completedByPath}`)!.title} checklist.</p>
                    ) : step.automatic ? (
                      <p className="ok-text">✓ Step {index + 1} complete · All linked activities finished.</p>
                    ) : (
                      <label className="quiz__opt" data-confirm={step.confirm}>
                        <input type="checkbox" checked={step.done} onChange={() => {
                          update(p => toggleChecklistItem(p, listId, step.id, new Date()));
                          setSelected(undefined);
                        }} />
                        <span>Mark Step {index + 1} complete</span>
                      </label>
                    )}
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ol>
      </div>
      <div className="badge-preview" id="roadmap-badge">
        <Icon name="medal"/>
        <div><strong>{current ? 'Earn your' : 'Earned'} {path.title} checklist badge</strong>
          <p>Finish every step to earn this badge. Check the completion criteria below for the full path.</p>
          <details open={hash === '#roadmap-badge'}>
            <summary>Badge criteria</summary>
            <ol>{steps.map(step => <li key={step.id}><strong>{step.title}</strong> · {step.doneWhen}</li>)}</ol>
            <p>The checklist combines saved activity with your own confirmations. Sharing this link shows the criteria only. Progress stays in this browser.</p>
          </details>
        </div>
      </div>
      <details className="roadmap-prep" open={pathId === 'qa-automation'}>
        <summary>Background and prerequisites</summary>
        <p>{roadmap.start}</p>
        <p>Guided time includes lessons, labs, about 90 minutes for each guided project session and 30 minutes for each other activity. Full independent builds are separate. If a project comes up twice, keep working on the same build.</p>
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
