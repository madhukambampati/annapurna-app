import { Link } from 'react-router-dom';
import type { CareerPath } from '../../data/careers';
import { duration } from '../../data/journey';
import { findStudyLink } from '../../data/studyLinks';
import { modules } from '../../studio/catalog';
import { applied } from '../../studio/titles';
import { tracks } from '../../studio/paths';
import { bridges } from '../../studio/paths/bridges';
import { pathWorkload } from '../../studio/paths/workload';
import { useProgress } from '../../platform/progress/store';

export function PathEstimate({ path }: { path: CareerPath }) {
  const { minutes, supplementary, projects } = pathWorkload(path);
  return (
    <details className="roadmap-prep">
      <summary>Plan for about {duration(minutes)} across the steps and completion criteria</summary>
      <p>This first-pass estimate counts shared activities once, including prerequisites.
        It uses published lesson, lab, incident and workplace times, with 90 minutes per guided project and 30 minutes per assessment or interview.
        The step schedule above includes repeats and uses 30-minute blocks for incidents and workplace tasks.</p>
      {supplementary.length > 0 && <>
        <p><strong>Beyond the scheduled steps</strong> · Work through these in order, including any prerequisites. See the criteria below for required scores.</p>
        <ol className="link-list">{supplementary.map(key => {
          const entry = findStudyLink(key)!;
          return <li key={key}><Link to={entry.url}>{entry.title}</Link></li>;
        })}</ol>
      </>}
      {projects.length > 0 && <>
        <p>Budget additional time if you build these projects independently.</p>
        <ul>{projects.map(project => <li key={project.id}>{project.title} · {project.hours}</li>)}</ul>
      </>}
    </details>
  );
}

export function EngineeringLinks({ id }: { id: string }) {
  const bridge = bridges[id];
  const item = modules.find(m => m.id === bridge?.module);
  const track = tracks.find(t => t.id === bridge?.track);
  const incident = applied.find(a => a.kind === 'case' && a.id === (bridge?.incident ?? track?.id));
  const project = applied.find(a => a.kind === 'project' && a.id === track?.id);
  const { studio = [] } = useProgress();
  if (!bridge || !item) return null;
  const href = '/engineering/' + item.id;
  return (
    <section className="journey-box engineering-bridge" aria-labelledby="extension-heading">
      <p className="eyebrow">Optional · Engineering studio</p>
      <h2 id="extension-heading">Apply this skill to a new problem</h2>
      <p>{bridge.challenge}</p>
      <div className="lesson__meta">
        <Link className="btn" to={href}>{studio.includes('lab:' + item.id) ? '✓ Review' : 'Try'} · {item.title}</Link>
        <Link className="btn" to={href + '#check'}>{studio.includes('check:' + item.id) ? '✓ Check passed' : 'Take the knowledge check'}</Link>
      </div>
      {incident && project && <ul className="link-list">
        <li>Workplace case · <Link to={incident.path}>{incident.title}</Link></li>
        <li>Portfolio project · <Link to={project.path}>{project.title}</Link></li>
      </ul>}
      {track && <p><Link to={'/specializations/' + track.id}>{track.title} specialization</Link> · {track.modules.length} labs, a workplace case and a capstone project.</p>}
      <p className="small muted">Studio activities count separately. Your current roadmap progress stays the same.</p>
    </section>
  );
}
