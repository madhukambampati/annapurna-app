import { useId, useRef, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader, ProgressBar } from '../../components/ui';
import ContinueLearning from '../../components/ContinueLearning';
import { PathCard } from '../../components/PathCard';
import { journey, studySequence } from '../../data/journey';
import { topicQuestions } from '../../data/firstSteps';
import { CAREER_PATHS, findPath, pathSkills } from '../../data/careers';
import { findStudyLink, STUDY_LINKS } from '../../data/studyLinks';
import { learnerSkillStatuses } from '../../data/completion';
import { LAB_INDEX } from '../../data/labIndex';
import { useI18n } from '../../i18n/useI18n';
import { LESSONS, lessonPath } from '../../lessons/registry';
import { downloadProgress, downloadRawProgress } from '../../lib/downloadProgress';
import { clearSearchSession } from '../../lib/searchSession';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { ACHIEVEMENTS, checklistItemsTicked, currentStreak, levelFor, longestStreak, xpBreakdown } from '../../platform/progress/gamification';
import { importProgress, isLabComplete, finishedStudy, localDay, MAX_IMPORT_BYTES, type Progress } from '../../platform/progress/model';
import { progressStore, useProgress, useProgressRecovery, useRawBackup } from '../../platform/progress/store';
import { learningHead, learningIntro } from '../../seo/myLearning';
import { OfflinePanel } from '../../platform/offline/OfflinePanel';
import { buildSummary, taskIds } from '../../platform/progress/pythonBuild';
import { codingTasks, languageStatus, unitLink } from '../../programming/progression';
import { LANGUAGE_COURSES, MODULE_COUNT, STAGES } from '../../programming/catalogue';
import { AssessmentResults } from './AssessmentResults';

const scenarioIds = STUDY_LINKS.filter(s => s.kind === 'scenario').map(s => s.key.slice('scenario:'.length));

const IMPORT_ERRORS = {
  tooLarge: `That file is too large to be a TechVisual export (the limit is ${MAX_IMPORT_BYTES / 1024} KB).`,
  notJson: 'That file is not valid JSON. Choose a file exported from My Learning.',
  wrongFormat: 'That file is not a TechVisual progress export.',
  invalidRecords: 'This backup contains invalid scores, dates or activities that do not match this version of TechVisual. Nothing was changed.',
  incomplete: 'That file is missing part of a TechVisual export (for example quiz scores or labs), so importing it would erase that progress. Nothing was changed. Export again and import the new file.',
  unreadable: 'The file could not be read.',
} as const;

export default function MyLearningPage() {
  const { t } = useI18n();
  const p = useProgress();
  const recovery = useProgressRecovery();
  const rawBackup = useRawBackup();
  useDocumentHead(learningHead);

  const xp = xpBreakdown(p);
  const lvl = levelFor(xp.total);
  const now = new Date();
  const lessonsDone = LESSONS.filter((l) => finishedStudy(p, l.id)).length;
  const practised = LAB_INDEX.filter(l => p.labs[l.id]?.practice?.length);
  const labsDone = LAB_INDEX.filter((l) => isLabComplete(p, l.id)).length;
  const scenariosDone = scenarioIds.filter(id => p.scenarios[id]).length;
  const path = findPath(p.careerPath);
  const studying = findPath(p.studyPath);
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + i);
    return { day: date.toLocaleDateString('en', { weekday: 'short' }), active: p.activityDays.includes(localDay(date)) };
  });
  const activeDays = week.filter(d => d.active).length;
  const earnedPaths = CAREER_PATHS.filter(t => !journey(t.id, p).current);
  const languages = LANGUAGE_COURSES.filter(c => languageStatus(c.id, p).started);
  const tracked = CAREER_PATHS.filter(candidate => candidate === path || candidate.id === p.studyPath ||
    p.checklists[`roadmap-${candidate.id}`]?.length || earnedPaths.includes(candidate));
  const eligible = (l: typeof LESSONS[number]) => !finishedStudy(p, l.id) && l.prerequisites.every(id => finishedStudy(p, id));
  const activePath = p.studyPath ?? path?.id;
  const active = activePath ? journey(activePath, p).current : undefined;
  const recommended = p.studyTopic ? studySequence(p.studyTopic) : LESSONS.filter(l => active?.resources.includes(`lesson:${l.id}`));
  const short = recommended.filter(eligible).sort((a, b) => a.minutes - b.minutes)[0]
    ?? LESSONS.filter(eligible).sort((a, b) => a.minutes - b.minutes)[0];
  const statuses = path && learnerSkillStatuses(p);
  const earned = new Set(ACHIEVEMENTS.filter((a) => a.earned(p)).map((a) => a.id));
  const recent = p.recent.map((r) => findStudyLink(r.key)).filter((d) => d !== undefined);
  const bookmarks = p.bookmarks.map((k) => findStudyLink(k)).filter((d) => d !== undefined);
  const quizzes = Object.keys(p.quizzes).length;
  const savedAttempts = p.assessments.length + (p.assessmentBests?.length ?? 0);
  const shop = p.pythonBuild && buildSummary(p.pythonBuild, now.getTime());
  const empty = !shop && !p.studio?.length && xp.total === 0 && savedAttempts === 0 && p.bookmarks.length === 0 && !tracked.length && !languages.length && p.recent.length === 0;

  return (
    <article className="my-learning" data-testid="my-learning">
      <PageHeader
        title="My Learning"
        crumbs={learningHead.breadcrumbs}
        intro={<p>{learningIntro}</p>}
      />
      {recovery && (
        <div className="notice" role="status" data-testid="progress-recovery">
          {recovery === 'repaired'
            ? 'Some saved progress was damaged. We recovered the records we could verify.'
            : 'We couldn’t read your saved progress. We started with an empty progress record in this tab.'}
          {' '}You can continue learning or <a href="#data-heading">import a backup under Your data</a>.
          {rawBackup !== null && <RawBackup raw={rawBackup} />}
        </div>
      )}
      {empty && (
        <p className="notice" data-testid="empty-state">
          Nothing here yet. <Link to="/career-paths">Choose a career path</Link> or <Link to="/learn">start a lesson</Link>; your progress will appear here.
        </p>
      )}

      <ContinueLearning showDrafts />
      {!!p.studio?.length && <section className="journey-box">
        <h2>Engineering studio</h2>
        <p>{p.studio.filter(k=>k.startsWith('lab:')).length} labs validated · {p.studio.filter(k=>k.startsWith('check:')).length} checks passed · {p.studio.filter(k=>k.startsWith('case:')).length} investigations solved · {p.studio.filter(k=>k.startsWith('project:')).length} portfolios reviewed</p>
        <Link to="/engineering">Review studio progress</Link>
      </section>}
      <div className="dashboard-pair">
        <section className="journey-box">
          <h2>Last seven days</h2>
          <ul className="weekly">{week.map(({day, active}) => <li key={day}>{day}<strong data-active={active}>{active ? '✓' : '–'}<span className="visually-hidden">{active ? ' Studied' : ' No activity'}</span></strong></li>)}</ul>
          <p>{activeDays} active {activeDays === 1 ? 'day' : 'days'} · {currentStreak(p.activityDays, now)} day streak</p>
        </section>
        {short && <section className="journey-box">
          <h2>Have {short.minutes} minutes?</h2>
          <p>{short.prerequisites.length ? short.summary : topicQuestions[short.topic]}</p>
          <Link className="study-link" to={lessonPath(short)}>{short.title} →</Link>
        </section>}
      </div>
      {shop && <section className="journey-box">
        <h2>Python · Build a checkout</h2>
        <p>{shop.done} of {taskIds.length} shop problems passed ({shop.solo} without opening hints or examples).
          {' '}{shop.reviewed} {shop.reviewed === 1 ? 'follow-up' : 'follow-ups'} passed ({shop.recalled} without help here).</p>
        {shop.ready.length > 0 && <p><Link className="study-link" to={unitLink('python', 'build') + '&task=' + shop.ready[0] + '&review=1'}>
          Try a different problem from memory · {shop.ready.length} ready →</Link></p>}
        <Link to={unitLink('python', 'build')}>{shop.next ? 'Continue checkout practice' : 'Revisit checkout practice'}</Link>
      </section>}
      {languages.length > 0 && <section aria-labelledby="coding-heading">
        <h2 id="coding-heading">Programming foundations</h2>
        <ul className="link-list">{languages.map(c => {
          const report = languageStatus(c.id, p);
          const status = report.foundations;
          return <li key={c.id}>
            <Link to={'/programming/' + c.id} className="study-link">{c.name}</Link>
            {' · '}{status.count} of {MODULE_COUNT} modules · {status.finished ? 'Foundations complete' : 'Continue at module ' + (status.step + 1) + ' · ' + STAGES[status.stage]}
            <div className="small">{report.done} of {report.total} topic workshops · {report.exercises} of {codingTasks.length} coding tasks · {report.project ? 'Project checked' : 'Project pending'} · {report.passed ? 'Assessment passed' : 'Assessment pending'}</div>
            {report.complete ? <strong>Course complete{report.legacyOnly && ' · Original syllabus'}</strong> : <Link to={unitLink(c.id, report.next)}>Continue {c.name} →</Link>}
          </li>;
        })}</ul>
      </section>}
      {practised.length > 0 && <section aria-labelledby="commands-heading">
        <h2 id="commands-heading">Command practice</h2>
        <ul className="link-list">{practised.map(lab => {
          const modes = p.labs[lab.id]!.practice!;
          const next = !modes.includes('guided') ? 'guided' : !modes.includes('challenge') ? 'challenge' : 'full';
          return <li key={lab.id}>
            <strong>{lab.title}</strong>
            <p>{modes.includes('guided') && 'Guided practice complete. '}{modes.includes('challenge') && 'Challenge complete.'}</p>
            <Link className="study-link" to={lab.url + '#' + next}>
              {next === 'guided' ? 'Review the guided practice' : next === 'challenge' ? 'Try the challenge' : 'Open the full lab'}
            </Link>
          </li>;
        })}</ul>
      </section>}
      <section aria-labelledby="path-heading">
        <h2 id="path-heading">Your paths</h2>
        {studying && studying !== path && (
          <p data-testid="studying-path">Currently studying <strong>{studying.title}</strong>. Your progress saves as you learn.</p>
        )}
        {path && (
          <p data-testid="my-path">
            Following <Link to={`/career-paths/${path.id}`}>{path.title}</Link> as your main path.
            {' '}You’ve finished all activities for {pathSkills(path).filter((s) => statuses?.[s]?.status === 'done').length} of {pathSkills(path).length} skills.
          </p>
        )}
        {!tracked.length && <p><Link to="/career-paths">Explore career paths</Link> and start with the first step.</p>}
        <p className="small muted">
          {path ? 'You can follow one main path and study others.' : 'Following is optional. Select Follow this path on a roadmap to make it your main path.'}
          {' '}Bookmark saves a link in <a href="#bookmarks-heading">Bookmarks</a> without changing your main path.
        </p>
        {tracked.length > 0 && <ul className="path-grid">{tracked.map(p => <PathCard key={p.id} path={p}/>)}</ul>}
      </section>
      <section aria-labelledby="stats-heading">
        <h2 id="stats-heading">Progress</h2>
        <ul className="stat-grid" data-testid="stats">
          <li><strong data-testid="stat-xp">{xp.total}</strong> XP · level {lvl.level}</li>
          <li><strong>{currentStreak(p.activityDays, now)}</strong> day streak (best {longestStreak(p.activityDays)})</li>
          <li><strong data-testid="stat-lessons">{lessonsDone}</strong> of {LESSONS.length} lessons complete</li>
          <li><strong>{labsDone}</strong> of {LAB_INDEX.length} labs complete</li>
          <li><strong data-testid="stat-scenarios">{scenariosDone}</strong> of {scenarioIds.length} incidents solved</li>
          <li><strong data-testid="stat-quizzes">{quizzes}</strong> lesson {quizzes === 1 ? 'quiz' : 'quizzes'} taken</li>
          <li><strong data-testid="stat-assessments">{savedAttempts}</strong> saved assessment {savedAttempts === 1 ? 'attempt' : 'attempts'}</li>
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

      {savedAttempts > 0 && <AssessmentResults progress={p} />}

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
        <p className="muted">{earned.size} of {ACHIEVEMENTS.length} activity badges earned. {earnedPaths.length} path checklists complete.</p>
        <ul className="badge-grid" data-testid="badges">
          {earnedPaths.map(t =>
            <li className="achievement achievement--earned" key={t.id}><strong>✓ {t.title} checklist</strong>
              <Link className="study-link" to={`/career-paths/${t.id}#roadmap-badge`}>Review badge criteria</Link>
            </li>)}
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

      <DataControls p={p} rawBackup={rawBackup} inNotice={!!recovery} />
    </article>
  );
}

function RawBackup({ raw }: { raw: string }) {
  const [feedback, setFeedback] = useState('');
  function download() {
    try {
      downloadRawProgress(raw);
      setFeedback('Check your downloads for techvisual-damaged-progress.txt before deleting any data.');
    } catch {
      setFeedback('The download could not start. Check your browser permissions and try again before deleting any data.');
    }
  }
  return (
    <div>
      <p>You can download the original save from before recovery as plain text. It may contain private data. To restore progress, use a valid JSON export.</p>
      <button type="button" id="raw-backup" className="btn" data-testid="download-raw-progress" onClick={download}>Download raw backup (.txt)</button>
      <p aria-live="polite">{feedback}</p>
    </div>
  );
}

function DataControls({ p, rawBackup, inNotice }: { p: Progress; rawBackup: string | null; inNotice: boolean }) {
  const fileId = useId();
  const fileRead = useRef(0);
  const [pending, setPending] = useState<Progress | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const download = () => {
    downloadProgress(p);
    setMessage({ ok: true, text: 'Export requested. Check your browser’s downloads for the backup.' });
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    const read = ++fileRead.current;
    setConfirmReset(false);
    setPending(null);
    setMessage(null);
    if (!f) return;
    if (f.size > MAX_IMPORT_BYTES) return setMessage({ ok: false, text: IMPORT_ERRORS.tooLarge });
    let text: string;
    try {
      text = await f.text();
    } catch {
      if (read === fileRead.current) setMessage({ ok: false, text: IMPORT_ERRORS.unreadable });
      return;
    }
    if (read !== fileRead.current) return;
    const r = importProgress(text, new Date());
    if (!r.ok) return setMessage({ ok: false, text: IMPORT_ERRORS[r.error] });
    setPending(r.progress);
  };

  function beginReset() {
    // Also invalidate any file.text() still running in the background.
    fileRead.current++;
    setPending(null);
    setMessage(null);
    setConfirmReset(true);
  }

  return (
    <section aria-labelledby="data-heading" className="data-controls">
      <h2 id="data-heading">Your data</h2>
      {rawBackup !== null && !inNotice && <RawBackup raw={rawBackup} />}
      <p>Progress does not sync across devices. Export a backup before clearing site data. It includes task credit but leaves out lesson and Python checkout drafts, preferences and saved lab workspaces and terminal histories. Save a separate copy of any code you want to keep.</p>
      <div className="button-row">
        <button type="button" className="btn" onClick={download} data-testid="export-progress">
          Export progress
        </button>
        <label htmlFor={fileId} className="btn">
          Import progress
        </label>
        <input id={fileId} type="file" accept="application/json,.json" className="visually-hidden" onChange={onFile} data-testid="import-file" />
      </div>
      {pending && (
        <div className="notice" role="alertdialog" aria-labelledby="import-confirm" data-testid="import-confirm">
          <p id="import-confirm">
            This file has {Object.keys(pending.lessons).length} lessons, {Object.keys(pending.quizzes).length} quiz scores, {Object.keys(pending.labs).length} labs, {Object.keys(pending.scenarios).length} incidents and {pending.bookmarks.length} bookmarks. Replace your progress in this browser, clear lesson drafts and Python checkout drafts and reset saved lab workspaces and terminal histories?
          </p>
          <button
            type="button"
            className="btn btn--primary"
            data-testid="import-replace"
            onClick={() => {
              const result = progressStore.replace(pending);
              setPending(null);
              if (result === 'failed') {
                setMessage({ ok: false, text: 'Could not save the backup. Your current progress and lab workspaces are unchanged. Check storage permissions or free up space, then try again.' });
              } else if (result === 'cleanupFailed') {
                setMessage({ ok: false, text: 'Progress imported, but the browser could not confirm removal of lesson drafts, old workspaces or legacy progress. Check site storage permissions before continuing.' });
              } else {
                setMessage({ ok: true, text: 'Progress imported.' });
              }
            }}
          >
            Replace my progress
          </button>{' '}
          <button type="button" className="btn" onClick={() => setPending(null)}>
            Cancel
          </button>
        </div>
      )}
      <h3>Delete progress and preferences</h3>
      <p>
        Offline lessons, optional model files and exported backups stay on this device. Use <a href="#offline-heading">Remove offline download</a> above
        or <Link to="/help">Remove downloaded model in Learning Help</Link>. Delete exported files from your downloads separately.
      </p>
      {!confirmReset ? (
        <button type="button" className="btn btn--danger" onClick={beginReset} data-testid="reset-progress">
          Delete progress and preferences
        </button>
      ) : (
        <div className="notice" role="alertdialog" aria-labelledby="reset-confirm" data-testid="reset-confirm">
          <p id="reset-confirm">Delete progress, bookmarks, badges, lesson drafts, Python checkout drafts, this tab’s search, the lab workspaces, the visitor ID, and saved theme, homepage language and Read aloud settings in this browser? Only exported progress can be restored.</p>
          {rawBackup !== null && <p>This also deletes the original damaged save. You can <a href="#raw-backup">download the raw backup</a> first.</p>}
          <button
            type="button"
            className="btn btn--danger"
            data-testid="reset-confirm-yes"
            onClick={() => {
              const clearedSearch = clearSearchSession();
              const deleted = progressStore.clearAll() && clearedSearch;
              setConfirmReset(false);
              setMessage(deleted
                ? { ok: true, text: 'Progress, the lab workspaces and saved preferences were deleted. Reload to apply the default theme.' }
                : { ok: false, text: 'Could not confirm complete deletion. Some data may remain. Close other TechVisual tabs and clear this site’s data in your browser settings. This also removes offline lessons and model files.' });
            }}
          >
            Yes, delete progress and preferences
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
