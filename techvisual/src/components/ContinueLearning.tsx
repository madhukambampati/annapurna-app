import { Link } from 'react-router-dom';
import { resumeTarget } from '../data/nextStudy';
import { draftPosition } from '../data/draftPosition';
import { findStudyLink } from '../data/studyLinks';
import { useLessonDrafts } from '../lib/useLessonDraft';
import { finishedStudy } from '../platform/progress/model';
import { useProgress, useProgressUpdate } from '../platform/progress/store';
import { Icon } from './Icons';
import { useI18n } from '../i18n/useI18n';
import { ProgressBar } from './ui';

const labels = {
  diagram: 'section.diagram', experiment: 'section.experiment', breakIt: 'section.breakIt',
  practice: 'section.assignment', 'lesson-prediction': 'home.prediction', quiz: 'section.quiz',
} as const;

export default function ContinueLearning({ showDrafts = false }: { showDrafts?: boolean }) {
  const { t } = useI18n();
  const progress = useProgress();
  const update = useProgressUpdate();
  const target = resumeTarget(progress);
  const drafts = useLessonDrafts().flatMap(draft => {
    const link = findStudyLink('lesson:' + draft.lessonId);
    if (!link || finishedStudy(progress, draft.lessonId)) return [];
    const { target: section, step, stage, completed } = draftPosition(draft, progress);
    const detail = step !== undefined ? t('home.stepOf', { step }) + ' · ' + stage + ' · ' + t('home.stepsDone', { count: completed }) : t(labels[section]);
    return [{ ...link, to: link.url + '#' + section, step, detail }];
  });
  // An unfinished lesson the learner just left takes priority. Otherwise
  // retain the current topic/path recommendation and any saved point in it.
  const draft = drafts.find(d => d.key === progress.recent[0]?.key)
    ?? drafts.find(d => d.url === target?.url);
  if (!target && !draft) return null;
  const others = drafts.filter(d => d !== draft);
  return <>
    <section aria-labelledby="continue-heading" data-testid="continue-learning" className="resume">
      {draft ? <>
        <div>
          <p className="eyebrow">{t('home.continueLearning')} {target?.url === draft.url && <>· <span lang="en">{target.label}</span></>}</p>
          <h2 lang="en" id="continue-heading">{draft.title}</h2>
          <p>{draft.detail}</p>
          {target?.url === draft.url && 'percent' in target && target.percent !== undefined &&
            <ProgressBar value={target.percent / 100} label={target.label} text={t('home.percent', { percent: target.percent })}/>}
        </div>
        <Link className="btn btn--primary" to={draft.to} state="resume">
          {draft.step ? t('home.resumeStep', { step: draft.step }) : t('home.continue')} <Icon name="arrow"/>
        </Link>
      </> : target && <>
        <div>
          <p className="eyebrow">{t('home.continueLearning')} · <span lang="en">{target.label}</span></p>
          <h2 lang="en" id="continue-heading">{target.title}</h2>
          {'detail' in target && <p lang="en">{target.detail}</p>}
          {'percent' in target && target.percent !== undefined && <ProgressBar value={target.percent / 100} label={target.label} text={t('home.percent', { percent: target.percent })}/>}
        </div>
        <Link className="btn btn--primary" to={target.url} onClick={() => {
          if ('studyTopic' in target && target.studyTopic) update(p => ({ ...p, studyTopic: target.studyTopic }));
        }}>{t('home.continue')} <Icon name="arrow"/></Link>
      </>}
    </section>
    {showDrafts && others.length > 0 && <section aria-labelledby="drafts-heading">
      <h2 id="drafts-heading">{t('home.moreDrafts')}</h2>
      <ul className="link-list">{others.map(d => <li key={d.key}>
        <Link to={d.to} state="resume">{d.title} · {d.detail}</Link>
      </li>)}</ul>
    </section>}
  </>;
}
