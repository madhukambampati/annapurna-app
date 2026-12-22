import disciplines from '../assets/disciplines.webp';
import specialisms from '../assets/specialisms.webp';
import { ScienceArt } from './ScienceArt';
import { Link } from 'react-router-dom';
import { pathSkills, type CareerPath } from '../data/careers';
import { introductions } from '../data/firstSteps';
import { duration, journey } from '../data/journey';
import { useProgress } from '../platform/progress/store';
import { CareerIcon, Icon } from './Icons';
import { useI18n } from '../i18n/useI18n';
import { ProgressBar } from './ui';

// Quadrants in the two locally bundled career artwork sheets.
const covers = ['ai-engineer', 'qa-automation', 'devops', 'cloud', 'qa-engineer', 'agentic-ai', 'network-engineer', 'inference-engineering'];

export function PathCard({ path, description }: { path: CareerPath; description?: string }) {
  const { t, lang } = useI18n();
  const p = useProgress();
  const { topics: steps, minutes, percent } = journey(path.id, p);
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  const time = lang === 'te'
    ? [hours && t('meta.hours', { hours }), remainder && t('meta.minutes', { minutes: remainder })].filter(Boolean).join(' ')
    : duration(minutes);
  const cover = covers.indexOf(path.id);
  const science = path.id === 'data-scientist';
  const active = path.id === p.careerPath || path.id === p.studyPath || percent > 0;
  return <li className="path-tile" data-course={path.course || science ? path.id : undefined} data-cover={cover >= 0 ? cover : undefined} data-testid={`path-${path.id}`}>
    {(path.course || science) && <ScienceArt id={science ? 'data-science' : path.id}/>}
    {cover >= 0 && <div className="path-art" aria-hidden="true"><span>
      <img src={cover < 4 ? disciplines : specialisms} loading="lazy" decoding="async" fetchPriority="low" alt="" />
    </span></div>}
    <div className="path-tile__top">
      <CareerIcon id={path.id} />
      <h3 lang="en"><Link className="card__link" to={`/career-paths/${path.id}`}>{path.title}</Link></h3>
      <Icon name="arrow" />
    </div>
    <p>{description ?? introductions[path.id]!.work}</p>
    <div className="path-tile__details">
      <span>{t('home.steps', { count: steps.length })}</span> · <span>{t('home.skills', { count: pathSkills(path).length })}</span> · <span>≈ {t('home.guidedTime', { time })}</span>
    </div>
    {active
      ? <ProgressBar value={percent / 100} label={path.title} text={`${percent}% · ${percent === 100 ? t('home.checklistDone') : t('home.continue')}`} />
      : <div className="tags"><span>{path.course ? t('home.science') : path.id === 'qa-automation' ? t('home.qaFirst') : path.id === 'inference-engineering' ? t('home.specialisation') : t('home.fromScratch')}</span></div>}
  </li>;
}
