import { Link, useLocation } from 'react-router-dom';
import { Icon } from '../../components/Icons';
import { CAREER_READINESS } from '../../data/careerReadiness';
import type { CareerPath } from '../../data/careers';
import { introductions } from '../../data/firstSteps';
import type { GuidedRoadmap } from '../../data/guidedRoadmaps';
import type { journey } from '../../data/journey';
import { findProject } from '../../data/projects';
import { findStudyLink } from '../../data/studyLinks';
import { AnswerCheck } from '../../lesson-kit/beginner/AnswerCheck';

type Plan = ReturnType<typeof journey>;

/** A sample task from the job. It never affects progress. */
export function TryTheJob({ path }: { path: CareerPath }) {
  const intro = introductions[path.id]!;
  return <section className="first-decision journey-box" aria-labelledby="try-heading">
    <h2 id="try-heading"><Icon name="play"/> {path.course ? 'Try the concept' : 'Try the job'} · 30 seconds</h2>
    <p>Take a guess. This question is just for practice and won’t affect your progress.</p>
    <AnswerCheck question={{ question: intro.situation, options: intro.choices, correct: intro.answer, reason: intro.why }} reveal />
  </section>;
}

export function ChecklistBadge({ path, plan }: { path: CareerPath; plan: Plan }) {
  const { hash } = useLocation();
  return <div className="badge-preview" id="roadmap-badge">
    <Icon name="medal"/>
    <div><strong>{plan.current ? 'Earn your' : 'Earned'} {path.title} checklist badge</strong>
      <p>Finish every step to earn this badge. Check the completion criteria for the full path.</p>
      <details open={hash === '#roadmap-badge'}>
        <summary>Badge criteria</summary>
        <ol>{plan.steps.map(step => <li key={step.id}><strong>{step.title}</strong> · {step.doneWhen}</li>)}</ol>
        <p>The checklist combines saved activity with your own confirmations. Sharing this link shows the criteria only. Progress stays in this browser.</p>
      </details>
    </div>
  </div>;
}

export function RoadmapBackground({ path, plan, roadmap }: { path: CareerPath; plan: Plan; roadmap: GuidedRoadmap }) {
  const readiness = CAREER_READINESS[path.id];
  const projects = [...new Set(plan.steps.flatMap(step => step.resources))]
    .filter(key => key.startsWith('project:')).map(key => findProject(key.slice(8))!);
  return <details className="roadmap-prep" open={path.id === 'qa-automation'}>
    <summary>Background and prerequisites</summary>
    <p>{roadmap.start}</p>
    <p>Guided time includes lessons, labs, about 90 minutes for each guided project session and 30 minutes for each other activity. Extra lessons are not included. If a project comes up twice, keep working on the same build.</p>
    {projects.length > 0 && <>
      <p>Building a project on your own takes extra time:</p>
      <ul data-testid="project-time">{projects.map(project => <li key={project.id}>{project.title} · {project.hours}</li>)}</ul>
    </>}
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
  </details>;
}

export function RoadmapSources({ plan, roadmap }: { plan: Plan; roadmap: GuidedRoadmap }) {
  const sources = Array.from(new Map(roadmap.steps.flatMap((step) =>
    (step.references ?? []).map((ref) => [ref.href, ref] as const),
  )).values());
  const lessonIds = [...new Set(plan.steps.flatMap(step => step.resources))].filter(key => key.startsWith('lesson:'));
  return <details id="roadmap-sources" className="roadmap-prep">
    <summary>Sources and further reading</summary>
    {sources.length > 0 && <ul className="link-list">{sources.map((ref) =>
      <li key={ref.href}><a href={ref.href} target="_blank" rel="noopener noreferrer">{ref.label}</a></li>,
    )}</ul>}
    <p className="muted">See the references at the end of each linked lesson.</p>
    <ul className="link-list">{lessonIds.map((key) => {
      const lesson = findStudyLink(key)!;
      return <li key={key}><Link to={`${lesson.url}#references`}>{lesson.title} references</Link></li>;
    })}</ul>
  </details>;
}
