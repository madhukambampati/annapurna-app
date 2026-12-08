import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useI18n } from '../i18n/useI18n';
import { SimulationNote } from '../lesson-kit/SimulationNote';
import { lessonTitleKey } from '../lessons/registry';
import NotFoundPage from '../pages/NotFoundPage';
import { INCIDENT_IDS, ROLLOUT_INCIDENTS } from './rolloutIncidents/catalogue';
import { LEARNING_PAGES } from './catalogue';
import { loadLearning, saveLearning } from './learningProgress';
import { runTrack } from './trackSim';
import { isTrack, TRACK_LESSONS, type TrackId } from './tracks';
import { useLearningHead } from './useLearningHead';

export default function TrackPage() {
  const { track } = useParams();
  return isTrack(track) ? <Track key={track} track={track} /> : <NotFoundPage />;
}

function Track({ track }: { track: TrackId }) {
  const { t, lang } = useI18n();
  useLearningHead(track);
  const [change, setChange] = useState(false);
  const [protect, setProtect] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof runTrack> | null>(null);
  const [selected, setSelected] = useState(() => loadLearning().track === track);
  const [saved, setSaved] = useState<boolean | null>(null);

  return <article className="lesson">
    <Link className="back-link" to={LEARNING_PAGES.careers.path}>← {t('nav.careers')}</Link>
    <h1>{t(`track.${track}.title`)}</h1>
    <p>{t(`track.${track}.description`)}</p>
    <button className="platform-button" type="button" disabled={selected} onClick={() => {
      const stored = saveLearning({ ...loadLearning(), selected: false, track });
      setSelected(stored);
      setSaved(stored ? null : false);
    }}>{t(selected ? 'qa.selected' : 'qa.select')}</button>
    <h2>{t('track.sequence')}</h2>
    <ol>{TRACK_LESSONS[track].map((lesson) => <li key={lesson}><Link to={`/${lang}/${lesson}`}>{t(lessonTitleKey(lesson))}</Link></li>)}</ol>
    <h2>{t(`track.${track}.lab`)}</h2>
    <p>{t(`track.${track}.task`)}</p>
    <SimulationNote />
    <fieldset className="platform-options">
      <legend>{t('track.settings')}</legend>
      <label><input type="checkbox" checked={change} onChange={(event) => { setChange(event.target.checked); setResult(null); setSaved(null); }} />{t(`track.${track}.change`)}</label>
      <label><input type="checkbox" checked={protect} onChange={(event) => { setProtect(event.target.checked); setResult(null); setSaved(null); }} />{t(`track.${track}.protect`)}</label>
    </fieldset>
    <button className="platform-button" type="button" onClick={() => {
      const run = runTrack(track, change, protect);
      setResult(run);
      if (run.complete) {
        const learning = loadLearning();
        setSaved(saveLearning({ ...learning, trackLabs: [...new Set([...(learning.trackLabs ?? []), track])] }));
      }
    }}>{t('track.run')}</button>
    {result && <div role="status">
      <p>{t(`track.outcome.${result.outcome}`, result.values)}</p>
      <p>{t(result.complete ? 'track.complete' : 'track.tryAgain')}</p>
    </div>}
    {saved === false && <p>{t('dashboard.saveFailed')}</p>}
    {track === 'devops' && <>
      <h2>{t('rolloutLab.practice')}</h2>
      <ul>
        <li><Link to={LEARNING_PAGES.canary.path}>{t('canary.title')}</Link></li>
        {INCIDENT_IDS.map((id) => {
          const entry = LEARNING_PAGES[ROLLOUT_INCIDENTS[id].page];
          return <li key={id}><Link to={entry.path}>{t(entry.title)}</Link></li>;
        })}
      </ul>
    </>}
    {(track === 'devops' || track === 'cloud') && <p><Link to={LEARNING_PAGES.terminal.path}>{t('terminal.title')}</Link></p>}
    <h2>{t('track.compare')}</h2>
    <p>{t(`track.${track}.compare`)}</p>
    <details>
      <summary>{t(`track.${track}.question`)}</summary>
      <p>{t(`track.${track}.answer`)}</p>
    </details>
    <h2>{t('track.portfolio')}</h2>
    <p>{t(`track.${track}.portfolio`)}</p>
  </article>;
}
