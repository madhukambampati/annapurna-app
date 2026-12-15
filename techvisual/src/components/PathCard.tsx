import disciplines from '../assets/disciplines.webp';
import specialisms from '../assets/specialisms.webp';
import { ScienceArt } from './ScienceArt';
import { Link } from 'react-router-dom';
import { pathSkills, type CareerPath } from '../data/careers';
import { introductions } from '../data/firstSteps';
import { duration, journey } from '../data/journey';
import { useProgress } from '../platform/progress/store';
import { CareerIcon, Icon } from './Icons';
import { ProgressBar } from './ui';

// Quadrants in the two locally bundled career artwork sheets.
const covers = ['ai-engineer', 'qa-automation', 'devops', 'cloud', 'qa-engineer', 'agentic-ai', 'network-engineer', 'inference-engineering'];

export function PathCard({ path }: { path: CareerPath }) {
  const p = useProgress();
  const { steps, minutes, percent } = journey(path.id, p);
  const cover = covers.indexOf(path.id);
  const active = path.id === p.careerPath || percent > 0;
  return <li className="path-tile" data-course={path.course ? path.id : undefined} data-cover={cover >= 0 ? cover : undefined} data-testid={`path-${path.id}`}>
    {path.course && <ScienceArt id={path.id}/>}
    {cover >= 0 && <div className="path-art" aria-hidden="true"><span>
      <img src={cover < 4 ? disciplines : specialisms} loading="lazy" decoding="async" fetchPriority="low" alt="" />
    </span></div>}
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
      : <div className="tags"><span>{path.course ? 'Computer Science' : path.id === 'qa-automation' ? 'Manual QA first' : path.id === 'inference-engineering' ? 'Specialisation' : 'From scratch'}</span></div>}
  </li>;
}
