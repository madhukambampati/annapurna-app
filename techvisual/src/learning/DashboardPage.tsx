import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/useI18n';
import { LESSONS, lessonTitleKey } from '../lessons/registry';
import { isLessonComplete, loadProgress } from '../lib/progress';
import { LEARNING_PAGES, QA_LESSONS } from './catalogue';
import { exportLearning, importLearning, loadLearning, MAX_BACKUP_BYTES, resetLearning } from './learningProgress';
import { OfflinePanel } from './OfflinePanel';
import { useLearningHead } from './useLearningHead';

export default function DashboardPage() {
  const { lang, t } = useI18n();
  useLearningHead('dashboard');
  const [sections, setSections] = useState(loadProgress);
  const [learning, setLearning] = useState(loadLearning);
  const [notice, setNotice] = useState<'saved' | 'invalid' | 'unavailable' | 'reset' | null>(null);
  const [busy, setBusy] = useState(false);
  const lessonUrl = (id: string) => `/${lang}/${id}`;
  const completed = LESSONS.filter(({ id }) => isLessonComplete(sections, id));
  const recent = LESSONS.filter(({ id }) => sections[id]?.lastVisited)
    .sort((a, b) => Date.parse(sections[b.id]?.lastVisited ?? '') - Date.parse(sections[a.id]?.lastVisited ?? ''))
    .slice(0, 5);
  const next = QA_LESSONS.find((id) => !isLessonComplete(sections, id));

  function refresh() {
    setSections(loadProgress());
    setLearning(loadLearning());
  }

  function download() {
    const link = document.createElement('a');
    const url = URL.createObjectURL(new Blob([exportLearning()], { type: 'application/json' }));
    link.href = url;
    link.download = 'techvisual-progress.json';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function restore(file: File) {
    setBusy(true);
    try {
      if (file.size > MAX_BACKUP_BYTES) {
        setNotice('invalid');
      } else {
        const result = importLearning(await file.text());
        setNotice(result);
        refresh();
      }
    } catch {
      setNotice('invalid');
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="lesson">
      <h1>{t('nav.myLearning')}</h1>
      <p>{t('dashboard.privacy')}</p>
      <section aria-labelledby="dashboard-path">
        <h2 id="dashboard-path">{t('dashboard.path')}</h2>
        {learning.track && <p><Link to={LEARNING_PAGES[learning.track].path}>{t(LEARNING_PAGES[learning.track].title)}</Link></p>}
        {!learning.track && <p><Link to={LEARNING_PAGES.qa.path}>{t(learning.selected ? 'qa.title' : 'dashboard.choose')}</Link></p>}
        {learning.selected && next && <p>{t('dashboard.next')} <Link to={lessonUrl(next)}>{t(lessonTitleKey(next))}</Link></p>}
        {learning.selected && !next && !learning.incident && <p>{t('dashboard.next')} <Link to={LEARNING_PAGES.incident.path}>{t('release.title')}</Link></p>}
        {learning.selected && !next && learning.incident && !learning.project && <p>{t('dashboard.next')} <Link to={LEARNING_PAGES.project.path}>{t('project.title')}</Link></p>}
        {learning.selected && !next && learning.incident && learning.project && !learning.browser && <p>{t('dashboard.next')} <Link to={LEARNING_PAGES.browser.path}>{t('browser.title')}</Link></p>}
        {learning.selected && !next && learning.incident && learning.project && learning.browser && !learning.assessment && <p>{t('dashboard.next')} <Link to={LEARNING_PAGES.qaAssessment.path}>{t('assessment.title')}</Link></p>}
        {learning.selected && !next && learning.incident && learning.project && learning.browser && learning.assessment && <p>{t('dashboard.moduleComplete')}</p>}
      </section>
      <section aria-labelledby="dashboard-completed">
        <h2 id="dashboard-completed">{t('dashboard.completed', { count: completed.length, total: LESSONS.length })}</h2>
        {completed.length > 0 && <ul>{completed.map(({ id }) => <li key={id}><Link to={lessonUrl(id)}>{t(lessonTitleKey(id))}</Link></li>)}</ul>}
        {learning.trackLabs?.map((id) => <p key={id}>{t('track.labComplete')} <Link to={LEARNING_PAGES[id].path}>{t(LEARNING_PAGES[id].title)}</Link></p>)}
        {learning.assessment && <p>{t('assessment.saved')} <Link to={LEARNING_PAGES.qaAssessment.path}>{t('assessment.title')}</Link></p>}
        {learning.browser && <p>{t('project.completed')} <Link to={LEARNING_PAGES.browser.path}>{t('browser.title')}</Link></p>}
        {learning.project && <p>{t('project.completed')} <Link to={LEARNING_PAGES.project.path}>{t('project.title')}</Link></p>}
        {learning.incident && <p>{t('dashboard.incident')} <Link to={LEARNING_PAGES.incident.path}>{t('release.title')}</Link></p>}
      </section>
      <section aria-labelledby="dashboard-bookmarks">
        <h2 id="dashboard-bookmarks">{t('bookmark.heading')}</h2>
        {learning.bookmarks?.length ? <ul>{learning.bookmarks.map((id) =>
          <li key={id}><Link to={lessonUrl(id)}>{t(lessonTitleKey(id))}</Link></li>)}</ul> : <p>{t('bookmark.empty')}</p>}
      </section>
      <section aria-labelledby="dashboard-recent">
        <h2 id="dashboard-recent">{t('dashboard.recent')}</h2>
        {recent.length === 0 ? <p>{t('dashboard.empty')}</p> :
          <ul>{recent.map(({ id }) => <li key={id}><Link to={lessonUrl(id)}>{t(lessonTitleKey(id))}</Link></li>)}</ul>}
      </section>
      <section className="panel platform-backup" aria-labelledby="dashboard-data">
        <h2 id="dashboard-data">{t('dashboard.data')}</h2>
        <button type="button" className="platform-button" disabled={busy} onClick={download}>{t('dashboard.export')}</button>
        <label>{t('dashboard.import')} <input type="file" accept=".json,application/json" disabled={busy} onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = '';
          if (file && window.confirm(t('dashboard.confirmImport'))) void restore(file);
        }} /></label>
        <button type="button" className="platform-button" disabled={busy} onClick={() => {
          if (!window.confirm(t('dashboard.confirmReset'))) return;
          setNotice(resetLearning() ? 'reset' : 'unavailable');
          refresh();
        }}>{t('dashboard.resetProgress')}</button>
        {notice && <p role="status">{t(`dashboard.${notice}`)}</p>}
      </section>
      <OfflinePanel />
    </article>
  );
}
