import { lazy } from '../../lib/lazy';
import { Suspense, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ProgressBar } from '../../components/ui';
import { findStudyLink } from '../../data/studyLinks';
import { StepActivities } from './StepActivities';
import { codingPractice } from '../../data/pathProgramming';
import { LANGUAGE_COURSES } from '../../programming/catalogue';
import { roadmapListId, type GuidedRoadmap as Roadmap } from '../../data/guidedRoadmaps';
import { duration } from '../../data/journey';
import type { pathStudy } from '../../data/nextStudy';
import { Icon } from '../../components/Icons';
import { TicketCounter } from './TicketCounter';
import { RoadmapTrack } from './RoadmapTrack';
import type { ItemKey } from '../../data/types';
import { startRoadmap, toggleChecklistItem } from '../../platform/progress/model';
import { useProgressUpdate } from '../../platform/progress/store';

const FirstPage = lazy(() => import('./FirstPage'));

/** "Step 3", or "Steps 4–9" when several steps share one practice task. */
const stepRange = (from: number, to: number) => from === to ? `Step ${to}` : `Steps ${from}–${to}`;

export function GuidedRoadmap({ study, roadmap, required }: {
  study: NonNullable<ReturnType<typeof pathStudy>>;
  roadmap: Roadmap;
  required: ReadonlySet<ItemKey>;
}) {
  const { path, plan, next: first } = study;
  const pathId = path.id;
  const coding = codingPractice(pathId);
  const update = useProgressUpdate();
  const listId = roadmapListId(pathId);
  const { steps: milestones, topics, percent } = plan;
  const current = plan.current && study.topic;
  const { hash } = useLocation();
  const [selected, setSelected] = useState<string>();
  // Language practice sits beside the first coding lesson of its milestone.
  const codingTopics = topics.filter(t => t.milestone === coding?.step);
  const codingId = (codingTopics.find(t => t.resources.includes('lesson:variables-types-memory')) ?? codingTopics[0])?.id;
  // Links saved before the steps were split still name a whole milestone.
  const anchor = hash.startsWith('#milestone-') ? hash.slice('#milestone-'.length) : undefined;
  const linked = anchor && (topics.find(t => t.id === anchor)?.id
    ?? (anchor === coding?.step ? codingId : undefined)
    ?? (current?.milestone === anchor ? current.id : topics.find(t => t.milestone === anchor)?.id));
  useEffect(() => {
    const el = linked && document.getElementById('milestone-' + linked);
    if (!(el instanceof HTMLDetailsElement)) return;
    el.open = true;
    el.scrollIntoView({ block: 'start' });
  }, [linked]);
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
  const begin = () => update(p => startRoadmap(p, pathId));

  return (
    <section aria-labelledby="guided-roadmap-heading" className="guided-roadmap" data-testid="guided-roadmap">
      <div className="journey-head journey-box">
        <div className="roadmap-overview">
          <div className="eyebrow"><Icon name="path"/> {percent ? 'Up next' : 'Start here'}</div>
          <h2 id="guided-roadmap-heading">{current ? `Step ${topics.indexOf(current) + 1} · ${current.title}` : 'Checklist complete'}</h2>
          <p><span>{topics.filter(t => t.done).length} of {topics.length} steps complete</span></p>
          <ProgressBar value={percent / 100} label="Roadmap checklist progress" text={`${percent}%`} />
          {first ? <Link className="btn btn--primary" data-testid="start-journey" to={first.url} onClick={begin}>
            {percent ? 'Continue' : path.course ? 'Start' : 'Start with'} {path.course && '· '}{first.title} <Icon name="arrow"/>
          </Link> : current ? <a className="btn btn--primary" href={`#milestone-${current.id}`} onClick={() => visit(current.id)}>{study.step.confirm ? 'Confirm your practice' : 'Check your work'}</a> :
            <Link className="btn" to="#roadmap-badge">View checklist badge</Link>}
        </div>
        <RoadmapTrack steps={topics} onVisit={visit} />
      </div>
      <h2 className="steps-heading">All {topics.length} steps, in order</h2>
      <div className="journey-layout">
        <ol className="guided-roadmap__steps">
          {topics.map((topic, index) => {
            const milestone = milestones.findIndex(step => step.id === topic.milestone);
            const step = milestones[milestone]!;
            const group = topics.filter(t => t.milestone === step.id);
            const from = topics.indexOf(group[0]!) + 1;
            const range = stepRange(from, from + group.length - 1);
            const count = topic.resources.length;
            return (
              <li key={topic.id} className="skill" data-step={topic.id} data-state={topic.done ? 'done' : current === topic ? 'current' : 'ahead'}>
                <details id={`milestone-${topic.id}`} open={visible === topic.id}>
                  <summary>
                    <span className="step-name">
                      <span>Step {index + 1}. {topic.title}</span>
                      <small>{topic.about}</small>
                    </span>
                    <span className="milestone-meta">
                      {topic.done ? <span className="badge badge--status-done">Complete</span> : current === topic ? <span className="milestone-current">You are here</span> : null}
                      <span>{topic.finished && !topic.done ? `${topic.finished} of ${count} done` : `${count} ${count === 1 ? 'activity' : 'activities'}`} · {duration(topic.minutes)}{topic.extra.length > 0 && ` · +${topic.extra.length} extra`}</span>
                    </span>
                  </summary>
                  <div className="guided-roadmap__content">
                    <div className="milestone-material">
                      {topic.first && <p><strong>{group.length > 1 ? step.title : 'Learn'}</strong> {step.learn}</p>}
                      {pathId === 'frontend' && index === 0 && <Suspense fallback={<p role="status">Loading the HTML and CSS exercise…</p>}>
                        <FirstPage />
                      </Suspense>}
                      {coding && codingId === topic.id && (
                        <div className="path-coding" data-testid="path-coding">
                          <strong>{pathId === 'devops' ? 'Optional Python practice after Linux and Git' : 'New to coding? Try this first'}</strong>
                          <p>{coding.goal}</p>
                          {coding.languages.map((lang, n) => (
                            <Link key={lang} to={`/programming/${lang}`} onClick={begin}>
                              {LANGUAGE_COURSES.find(course => course.id === lang)!.name} course{n === 0 && ' · Start or resume'}
                            </Link>
                          ))}
                          <small>Optional practice · Course time and progress are separate. Use the back link in the course to return here.</small>
                        </div>
                      )}
                      <StepActivities topic={topic} inherited={step.inherited} required={required}
                        next={current === topic ? first?.key : undefined} begin={begin}/>
                    </div>
                    {topic.last ? <div className="milestone-practice">
                      {group.length > 1 && <h3>Put {range} together</h3>}
                      <p><strong>Practice</strong> {step.practice}</p>
                      {pathId === 'ai-engineer' && step.id === 'python' && <TicketCounter/>}
                      <p><strong>Done when</strong> {step.doneWhen}</p>
                      {(step.download || step.references) && <ul className="link-list">
                        {step.download && <li><a href={step.download.href} download>{step.download.label}</a></li>}
                        {step.references?.map(ref => <li key={ref.href}><a href={ref.href} target="_blank" rel="noopener noreferrer">{ref.label}</a></li>)}
                      </ul>}
                      {step.confirm && <p className="notice" role="status">
                        <strong>All linked activities complete.</strong> Finish the practice above, then confirm below.
                      </p>}
                      {step.inherited ? (
                        <p className="small" data-testid="roadmap-foundation-complete">Complete from your {findStudyLink(`path:${step.completedByPath}`)!.title} checklist.</p>
                      ) : step.automatic ? (
                        <p className="ok-text">✓ {range} complete · All linked activities finished.</p>
                      ) : (
                        <label className="quiz__opt" data-confirm={step.confirm}>
                          <input type="checkbox" checked={step.done} onChange={() => {
                            update(p => toggleChecklistItem(p, listId, step.id, new Date()));
                            setSelected(undefined);
                          }} />
                          <span>Mark {range} complete</span>
                        </label>
                      )}
                    </div> : <div className="milestone-practice">
                      <p><strong>Done when</strong> You finish {count === 1 ? 'the activity' : `all ${count} activities`} in this step.</p>
                      <p>Next is <strong className="step-next">Step {index + 2}. {topics[index + 1]!.title}</strong>.
                        You’ll use what you learn here in the practice task in Step {from + group.length - 1}.</p>
                    </div>}
                  </div>
                </details>
              </li>
            );
          })}
        </ol>
      </div>
      {roadmap.connections && (
        <ul className="link-list">{roadmap.connections.map((route) =>
          <li key={route.href}><Link to={route.href}>{route.label}</Link></li>,
        )}</ul>
      )}
      <p><Link to="/help">Ask a question about what you’re learning</Link></p>
    </section>
  );
}
