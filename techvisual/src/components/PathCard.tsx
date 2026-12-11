import { Link } from 'react-router-dom';
import { pathSkills, type CareerPath } from '../data/careers';
import { introductions } from '../data/firstSteps';
import { duration, journey } from '../data/journey';
import { useProgress } from '../platform/progress/store';
import { CareerIcon, Icon } from './Icons';
import { ProgressBar } from './ui';

export function PathCard({ path }: { path: CareerPath }) {
  const p = useProgress();
  const { steps, minutes, percent } = journey(path.id, p);
  const active = path.id === p.careerPath || percent > 0;
  return <li className="path-tile" data-testid={`path-${path.id}`}>
    <div className="path-tile__top">
      <CareerIcon id={path.id} />
      <h3><Link className="card__link" to={`/career-paths/${path.id}`}>{path.title}</Link></h3>
      <Icon name="arrow" />
    </div>
    <p>{introductions[path.id]!.work}</p>
    <div className="path-tile__details">
      <span>{steps.length} steps</span> · <span>{pathSkills(path).length} skills</span> · <span>≈ {duration(minutes)}</span>
    </div>
    {active
      ? <ProgressBar value={percent / 100} label={path.title} text={`${percent}% · ${percent === 100 ? 'Checklist complete' : 'Continue'}`} />
      : <div className="tags"><span>{path.id === 'qa-automation' ? 'Manual QA first' : path.id === 'inference-engineering' ? 'Specialisation' : 'From scratch'}</span>{path.tools.map(tool => tool.split(' (')[0]!).filter(tool => tool.length < 24).slice(0, 1).map(tool => <span key={tool}>{tool}</span>)}</div>}
  </li>;
}
