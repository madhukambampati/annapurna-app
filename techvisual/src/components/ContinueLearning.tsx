import { Link } from 'react-router-dom';
import { resumeTarget } from '../data/nextStudy';
import { useProgress } from '../platform/progress/store';
import { Icon } from './Icons';
import { ProgressBar } from './ui';

export default function ContinueLearning() {
  const progress = useProgress();
  const target = resumeTarget(progress);
  if (!target) return null;
  return (
    <section aria-labelledby="continue-heading" data-testid="continue-learning" className="resume">
      <div>
        <p className="eyebrow">Continue learning · {target.label}</p>
        <h2 id="continue-heading">{target.title}</h2>
        {'detail' in target && <p>{target.detail}</p>}
        {'percent' in target && target.percent !== undefined && <ProgressBar value={target.percent / 100} label={target.label} text={`${target.percent}% complete`}/>}
      </div>
      <Link className="btn btn--primary" to={target.url}>Continue <Icon name="arrow"/></Link>
    </section>
  );
}
