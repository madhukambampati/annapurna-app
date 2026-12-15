import { Link } from 'react-router-dom';
import { resumeTarget } from '../data/nextStudy';
import { useProgress, useProgressUpdate } from '../platform/progress/store';
import { Icon } from './Icons';
import { useI18n } from '../i18n/useI18n';
import { ProgressBar } from './ui';

export default function ContinueLearning() {
  const { t } = useI18n();
  const progress = useProgress();
  const update = useProgressUpdate();
  const target = resumeTarget(progress);
  if (!target) return null;
  return (
    <section aria-labelledby="continue-heading" data-testid="continue-learning" className="resume">
      <div>
        <p className="eyebrow">{t('home.continueLearning')} · <span lang="en">{target.label}</span></p>
        <h2 lang="en" id="continue-heading">{target.title}</h2>
        {'detail' in target && <p lang="en">{target.detail}</p>}
        {'percent' in target && target.percent !== undefined && <ProgressBar value={target.percent / 100} label={target.label} text={t('home.percent', { percent: target.percent })}/>}
      </div>
      <Link className="btn btn--primary" to={target.url} onClick={() => {
        if ('studyTopic' in target && target.studyTopic) update(p => ({ ...p, studyTopic: target.studyTopic }));
      }}>{t('home.continue')} <Icon name="arrow"/></Link>
    </section>
  );
}
