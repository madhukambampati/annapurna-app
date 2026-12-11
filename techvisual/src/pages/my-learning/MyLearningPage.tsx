import { useId, useRef, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader, ProgressBar } from '../../components/ui';
import { findPath, pathSkills } from '../../data/careers';
import { findDoc } from '../../data/catalog';
import { learnerSkillStatuses } from '../../data/completion';
import { LABS } from '../../data/labs';
import { SCENARIOS } from '../../data/scenarios';
import { useI18n } from '../../i18n/useI18n';
import { LESSONS } from '../../lessons/registry';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { ACHIEVEMENTS, checklistItemsTicked, currentStreak, levelFor, longestStreak, xpBreakdown } from '../../platform/progress/gamification';
import { exportProgress, importProgress, isLabComplete, isLessonComplete, MAX_IMPORT_BYTES, type Progress } from '../../platform/progress/model';
import { progressStore, useProgress } from '../../platform/progress/store';
import { pageTitle } from '../../seo/meta';
import { OfflinePanel } from '../../platform/offline/OfflinePanel';

const IMPORT_ERRORS = {
  tooLarge: `That file is too large to be a TechVisual export (the limit is ${MAX_IMPORT_BYTES / 1024} KB).`,
  notJson: 'That file is not valid JSON. Choose a file exported from My Learning.',
  wrongFormat: 'That file is not a TechVisual progress export.',
  incomplete: 'That file is missing part of a TechVisual export (for example quiz scores or labs), so importing it would erase that progress. Nothing was changed. Export again and import the new file.',
  unreadable: 'The file could not be read.',
} as const;

export default function MyLearningPage() {
  const { t } = useI18n();
  const p = useProgress();
  const crumbs = [{ name: t('nav.home'), path: '/' }, { name: t('nav.myLearning'), path: '/my-learning' }];
  useDocumentHead({
    title: pageTitle('My Learning', t('site.name')),
    description: 'Your TechVisual progress, stored only in this browser: XP, streaks, badges, bookmarks, and export, import or delete your data.',
    path: '/my-learning',
    breadcrumbs: crumbs,
    noindex: true,
  });

  const xp = xpBreakdown(p);
  const lvl = levelFor(xp.total);
  const now = new Date();
  const lessonsDone = LESSONS.filter((l) => isLessonComplete(p, l.id)).length;
  const labsDone = LABS.filter((l) => isLabComplete(p, l.id)).length;
  const scenariosDone = SCENARIOS.filter((s) => p.scenarios[s.id]).length;
  const path = findPath(p.careerPath);
  const statuses = learnerSkillStatuses(p);
  const earned = new Set(ACHIEVEMENTS.filter((a) => a.earned(p)).map((a) => a.id));
  const recent = p.recent.map((r) => findDoc(r.key)).filter((d) => d !== undefined);
  const bookmarks = p.bookmarks.map((k) => findDoc(k)).filter((d) => d !== undefined);
  const empty = xp.total === 0 && p.bookmarks.length === 0 && !p.careerPath && p.recent.length === 0;

  return (
    <article className="my-learning" data-testid="my-learning">
      <PageHeader
        title="My Learning"
        crumbs={crumbs}
        intro={<p>Your progress is stored only in this browser. Nothing is uploaded; export it to keep a copy or move it to another device.</p>}
      />
      {!progressStore.writable() && (
        <p className="notice" role="alert" data-testid="storage-warning">
          This browser is not letting TechVisual save progress (for example in some private windows). Progress will be lost when you close the tab; export it to keep it.
        </p>
      )}
      {empty && (
        <p className="notice" data-testid="empty-state">
          Nothing here yet. <Link to="/career-paths">Choose a career path</Link> or <Link to="/learn">start a lesson</Link>; your progress will appear here.
        </p>
      )}

      <section aria-labelledby="stats-heading">
        <h2 id="stats-heading">Progress</h2>
        <ul className="stat-grid" data-testid="stats">
          <li><strong data-testid="stat-xp">{xp.total}</strong> XP · level {lvl.level}</li>
          <li><strong>{currentStreak(p.activityDays, now)}</strong> day streak (best {longestStreak(p.activityDays)})</li>
          <li><strong data-testid="stat-lessons">{lessonsDone}</strong> of {LESSONS.length} lessons with all sections done</li>
          <li><strong>{labsDone}</strong> of {LABS.length} labs complete</li>
          <li><strong data-testid="stat-scenarios">{scenariosDone}</strong> of {SCENARIOS.length} incidents solved</li>
          <li><strong>{Object.keys(p.quizzes).length}</strong> quizzes taken</li>
        </ul>
        <ProgressBar
          value={lvl.next === null ? 1 : (xp.total - lvl.current) / (lvl.next - lvl.current)}
          label="Progress to the next level"
          text={lvl.next === null ? 'Top level reached' : `${lvl.next - xp.total} XP to level ${lvl.level + 1}`}
        />
        <details className="small">
          <summary>How XP is counted</summary>
          <p>
            Lessons {xp.lessons} · quizzes {xp.quizzes} · labs {xp.labs} · incidents {xp.scenarios} · assessments {xp.assessments}. XP is calculated from your
            progress in this browser; there is no leaderboard. XP comes only from work the site can check: quiz answers, lab tasks, incidents and
            assessments. Checklist ticks are your own record and earn no XP ({checklistItemsTicked(p)} ticked).
          </p>
        </details>
      </section>

      <section aria-labelledby="path-heading">
        <h2 id="path-heading">Career path</h2>
        {path ? (
          <p data-testid="my-path">
            Following <Link to={`/career-paths/${path.id}`}>{path.title}</Link>: {pathSkills(path).filter((s) => statuses[s]?.status === 'done').length} of {pathSkills(path).length} skills done.
          </p>
        ) : (
          <p>
            You are not following a path. <Link to="/career-paths">Choose one</Link> to get a recommended next step.
          </p>
        )}
      </section>

      {recent.length > 0 && (
        <section aria-labelledby="recent-heading">
          <h2 id="recent-heading">Recently viewed</h2>
          <ul className="link-list">{recent.slice(0, 8).map((d) => <li key={d.key}><span className="badge badge--kind">{t(`kind.${d.kind}`)}</span> <Link to={d.url}>{d.title}</Link></li>)}</ul>
        </section>
      )}

      <section aria-labelledby="bookmarks-heading">
        <h2 id="bookmarks-heading">Bookmarks</h2>
        {bookmarks.length ? (
          <ul className="link-list" data-testid="bookmarks">{bookmarks.map((d) => <li key={d.key}><span className="badge badge--kind">{t(`kind.${d.kind}`)}</span> <Link to={d.url}>{d.title}</Link></li>)}</ul>
        ) : (
          <p className="muted">No bookmarks yet. Use the Bookmark button on any lesson, lab, scenario or path.</p>
        )}
      </section>

      <section aria-labelledby="badges-heading">
        <h2 id="badges-heading">Badges</h2>
        <p className="muted">{earned.size} of {ACHIEVEMENTS.length} earned.</p>
        <ul className="badge-grid" data-testid="badges">
          {ACHIEVEMENTS.map((a) => (
            <li key={a.id} className={`achievement${earned.has(a.id) ? ' achievement--earned' : ''}`} data-badge={a.id} data-earned={earned.has(a.id)}>
              <strong>{earned.has(a.id) ? '★ ' : '☆ '}{a.title}</strong>
              <span className="visually-hidden">{earned.has(a.id) ? ' (earned)' : ' (not earned yet)'}</span>
              <span className="small">{a.description}</span>
            </li>
          ))}
        </ul>
      </section>

      <OfflinePanel />

      <DataControls p={p} />
    </article>
  );
}

function DataControls({ p }: { p: Progress }) {
  const fileId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Progress | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const download = () => {
    const blob = new Blob([exportProgress(p, new Date())], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `techvisual-progress-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage({ ok: true, text: 'Progress exported. The file is in your downloads.' });
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    setPending(null);
    if (!f) return;
    if (f.size > MAX_IMPORT_BYTES) return setMessage({ ok: false, text: IMPORT_ERRORS.tooLarge });
    let text: string;
    try {
      text = await f.text();
    } catch {
      return setMessage({ ok: false, text: IMPORT_ERRORS.unreadable });
    }
    const r = importProgress(text);
    if (!r.ok) return setMessage({ ok: false, text: IMPORT_ERRORS[r.error] });
    setMessage(null);
    setPending(r.progress);
  };

  return (
    <section aria-labelledby="data-heading" className="data-controls">
      <h2 id="data-heading">Your data</h2>
      <p>Everything above is stored in this browser only. Use these controls to keep a copy, move to another device, or delete it.</p>
      <div className="button-row">
        <button type="button" className="btn" onClick={download} data-testid="export-progress">
          Export progress
        </button>
        <label htmlFor={fileId} className="btn">
          Import progress
        </label>
        <input id={fileId} ref={fileRef} type="file" accept="application/json,.json" className="visually-hidden" onChange={onFile} data-testid="import-file" />
      </div>
      {pending && (
        <div className="notice" role="alertdialog" aria-labelledby="import-confirm" data-testid="import-confirm">
          <p id="import-confirm">
            This file has {Object.keys(pending.lessons).length} lessons, {Object.keys(pending.quizzes).length} quiz scores, {Object.keys(pending.labs).length} labs, {Object.keys(pending.scenarios).length} incidents and {pending.bookmarks.length} bookmarks. Replace the progress in this browser with it?
          </p>
          <button
            type="button"
            className="btn btn--primary"
            data-testid="import-replace"
            onClick={() => {
              progressStore.replace(pending);
              setPending(null);
              setMessage({ ok: true, text: 'Progress imported.' });
            }}
          >
            Replace my progress
          </button>{' '}
          <button type="button" className="btn" onClick={() => setPending(null)}>
            Cancel
          </button>
        </div>
      )}
      <h3>Delete everything</h3>
      {!confirmReset ? (
        <button type="button" className="btn btn--danger" onClick={() => setConfirmReset(true)} data-testid="reset-progress">
          Delete all TechVisual data in this browser
        </button>
      ) : (
        <div className="notice" role="alertdialog" aria-labelledby="reset-confirm" data-testid="reset-confirm">
          <p id="reset-confirm">This deletes your progress, bookmarks, badges and preferences in this browser. It cannot be undone unless you exported a copy.</p>
          <button
            type="button"
            className="btn btn--danger"
            data-testid="reset-confirm-yes"
            onClick={() => {
              progressStore.clearAll();
              setConfirmReset(false);
              setMessage({ ok: true, text: 'All TechVisual data in this browser was deleted.' });
            }}
          >
            Yes, delete everything
          </button>{' '}
          <button type="button" className="btn" onClick={() => setConfirmReset(false)}>
            Cancel
          </button>
        </div>
      )}
      <p aria-live="polite" data-testid="data-message" className={message ? (message.ok ? 'ok-text' : 'bad-text') : undefined}>
        {message?.text}
      </p>
    </section>
  );
}
