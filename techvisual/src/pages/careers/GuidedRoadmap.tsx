import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ProgressBar } from '../../components/ui';
import { findDoc } from '../../data/catalog';
import { CAREER_READINESS } from '../../data/careerReadiness';
import { guidedRoadmap, roadmapListId, type GuidedRoadmap as Roadmap } from '../../data/guidedRoadmaps';
import { toggleChecklistItem } from '../../platform/progress/model';
import { useProgress, useProgressUpdate } from '../../platform/progress/store';

export function GuidedRoadmap({ pathId, roadmap }: { pathId: string; roadmap: Roadmap }) {
  const progress = useProgress();
  const update = useProgressUpdate();
  const listId = roadmapListId(pathId);
  const checked = progress.checklists[listId] ?? [];
  const doneByPreviousPath = (path: string | undefined) => {
    const previous = path ? guidedRoadmap(path) : undefined;
    if (!path || !previous) return false;
    const checked = progress.checklists[roadmapListId(path)] ?? [];
    return previous.steps.every(({ id }) => checked.includes(id));
  };
  const doneSteps = new Set(roadmap.steps.filter((step) => checked.includes(step.id) || doneByPreviousPath(step.completedByPath)).map((step) => step.id));
  const count = doneSteps.size;
  const next = roadmap.steps.find(({ id }) => !doneSteps.has(id));
  const [startingStep] = useState(next?.id);
  const readiness = CAREER_READINESS[pathId];
  const sources = Array.from(new Map(roadmap.steps.flatMap((step) =>
    (step.references ?? []).map((ref) => [ref.href, ref] as const),
  )).values());
  const lessonIds = [...new Set(roadmap.steps.flatMap((step) => step.resources.filter((r) => r.startsWith('lesson:'))))];

  return (
    <section aria-labelledby="guided-roadmap-heading" className="guided-roadmap" data-testid="guided-roadmap">
      <h2 id="guided-roadmap-heading">Your step-by-step roadmap</h2>
      <p>{roadmap.start}</p>
      {readiness && (
        <section aria-labelledby="career-readiness-heading" className="next-step" data-testid="career-readiness">
          <h3 id="career-readiness-heading">Before you start</h3>
          <p>{readiness.instruction}</p>
          <ul className="link-list">{readiness.resources.map((key) => {
            const resource = findDoc(key)!;
            return <li key={key}><Link to={resource.url}>{resource.title}</Link></li>;
          })}</ul>
        </section>
      )}
      {roadmap.preparation && (
        <details className="roadmap-prep">
          <summary>Optional prep if you are new to computers and the web</summary>
          <ul>{roadmap.preparation.map((key) => {
            const resource = findDoc(key)!;
            return <li key={key}><Link to={resource.url}>{resource.title}</Link></li>;
          })}</ul>
        </details>
      )}
      <ProgressBar value={count / roadmap.steps.length} label="Roadmap checklist progress" text={`${count} of ${roadmap.steps.length} steps complete`} />
      <p className="small muted">Check off a step when you can meet its finish condition. The checklist is saved in this browser.</p>
      {next && <p className="small"><strong>Up next</strong> {next.title}</p>}
      <ol className="guided-roadmap__steps">
        {roadmap.steps.map((step, index) => {
          const done = doneSteps.has(step.id);
          const completedFromEarlier = doneByPreviousPath(step.completedByPath);
          return (
            <li key={step.id} className="skill" data-step={step.id}>
              <details open={startingStep === step.id}>
                <summary>
                  Step {index + 1}. {step.title}
                  {done && <span className="badge badge--status-done">Complete</span>}
                </summary>
                <div className="guided-roadmap__content">
                  <p><strong>Learn</strong> {step.learn}</p>
                  <p><strong>Practice</strong> {step.practice}</p>
                  <p><strong>Done when</strong> {step.doneWhen}</p>
                  <ul className="link-list">
                    {step.resources.map((key) => {
                      const resource = findDoc(key)!;
                      return <li key={key}><Link to={resource.url}>{resource.title}</Link></li>;
                    })}
                    {step.references?.map((ref) => (
                      <li key={ref.href}><a href={ref.href} target="_blank" rel="noopener noreferrer">{ref.label}</a></li>
                    ))}
                    {step.download && <li><a href={step.download.href} download>{step.download.label}</a></li>}
                  </ul>
                  {completedFromEarlier ? (
                    <p className="small" data-testid="roadmap-foundation-complete">Complete from your {findDoc(`path:${step.completedByPath}`)!.title} checklist.</p>
                  ) : (
                    <label className="quiz__opt">
                      <input type="checkbox" checked={done} onChange={() => update((p) => toggleChecklistItem(p, listId, step.id, new Date()))} />
                      <span>Mark Step {index + 1} complete</span>
                    </label>
                  )}
                </div>
              </details>
            </li>
          );
        })}
      </ol>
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
          const lesson = findDoc(key)!;
          return <li key={key}><Link to={`${lesson.url}#references`}>{lesson.title} references</Link></li>;
        })}</ul>
      </details>
    </section>
  );
}
