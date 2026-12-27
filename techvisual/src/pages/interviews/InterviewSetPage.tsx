import { useEffect, useId, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { LevelBadge, PageHeader, ProgressBar } from '../../components/ui';
import { findPath } from '../../data/careers';
import { findDoc } from '../../data/catalog';
import { findInterviewSet, interviewListId, interviewPath, interviewRubricId, KIND_LABEL, rubricPointId, type InterviewQuestion, type InterviewSet, type QuestionKind } from '../../data/interviews';
import { itemKey } from '../../data/types';
import { useI18n } from '../../i18n/useI18n';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { toggleChecklistItem, visit } from '../../platform/progress/model';
import { useProgress, useProgressUpdate } from '../../platform/progress/store';
import { pageTitle } from '../../seo/meta';
import NotFoundPage from '../NotFoundPage';
import { useInterviewDifficulty } from './InterviewDifficulty';

export default function InterviewSetPage() {
  const { pathId } = useParams();
  const set = findInterviewSet(pathId);
  if (!set) return <NotFoundPage />;
  return <SetView key={set.pathId} set={set} />;
}

const KINDS = Object.keys(KIND_LABEL) as QuestionKind[];

function SetView({ set }: { set: InterviewSet }) {
  const { t } = useI18n();
  const progress = useProgress();
  const update = useProgressUpdate();
  const path = findPath(set.pathId)!;
  const [kind, setKind] = useState<QuestionKind | ''>('');
  const filterId = useId();
  const title = `${path.title} interview questions`;
  const crumbs = [
    { name: t('nav.home'), path: '/' },
    { name: t('nav.interviews'), path: '/interviews' },
    { name: path.title, path: interviewPath(set.pathId) },
  ];
  useDocumentHead({ title: pageTitle(title, t('site.name')), description: `${set.questions.length} ${path.title} interview questions with model answers, scoring rubrics and red flags. Free practice.`, path: interviewPath(set.pathId), breadcrumbs: crumbs });
  useEffect(() => update((p) => visit(p, itemKey('interview', set.pathId), new Date())), [set.pathId, update]);
  const practised = progress.checklists[interviewListId(set.pathId)] ?? [];
  const availableKinds = KINDS.filter((k) => set.questions.some((q) => q.kind === k));
  const { level, filter } = useInterviewDifficulty();
  const shown = set.questions.filter((q) => (!kind || q.kind === kind) && (!level || q.level === level));

  return (
    <article data-testid="interview-set" data-path={set.pathId}>
      <PageHeader title={title} eyebrow="Interview preparation" crumbs={crumbs} intro={<p>{set.intro}</p>}>
        <ProgressBar value={practised.length / set.questions.length} label="Questions practised" text={`${practised.length} of ${set.questions.length} practised`} />
      </PageHeader>
      <p className="notice" role="note">
        Answer first, then reveal the model answer and tick the points you covered. This browser saves your rubric ticks and practice marks when local storage is available. Only “Mark as practised” counts toward the total. Your typed answers are not saved or sent anywhere.
      </p>
      <div className="button-row">
        {filter}
        <div className="field">
          <label htmlFor={filterId}>Question type</label>
          <select id={filterId} value={kind} onChange={(e) => setKind(e.target.value as QuestionKind | '')} data-testid="kind-filter">
            <option value="">All types</option>
            {availableKinds.map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
          </select>
        </div>
      </div>
      <p role="status" className="small">
        {shown.length ? `Showing ${shown.length} of ${set.questions.length} questions.` : 'No questions match these filters. Try All levels or All types.'}
      </p>
      <ol className="question-list">
        {shown.map((q) => {
          const rubricId = interviewRubricId(set.pathId, q.id);
          return (
            <QuestionCard
              key={q.id}
              q={q}
              ticked={progress.checklists[rubricId] ?? []}
              onTick={(point) => update((p) => toggleChecklistItem(p, rubricId, rubricPointId(point), new Date()))}
              practised={practised.includes(q.id)}
              onPractised={() => update((p) => toggleChecklistItem(p, interviewListId(set.pathId), q.id, new Date()))}
            />
          );
        })}
      </ol>
      <p>
        <Link to={`/career-paths/${set.pathId}`}>{path.title} roadmap</Link> · <Link to="/interviews">All interview sets</Link>
      </p>
    </article>
  );
}

function QuestionCard({ q, ticked, onTick, practised, onPractised }: {
  q: InterviewQuestion;
  ticked: readonly string[];
  onTick: (point: number) => void;
  practised: boolean;
  onPractised: () => void;
}) {
  const [revealed, setRevealed] = useState(false);
  const answerId = useId();
  const practice = q.practice.map((k) => findDoc(k)).filter((d) => d !== undefined);
  return (
    <li className="question" data-testid={`question-${q.id}`}>
      <div className="question__meta">
        <span className="badge badge--kind">{KIND_LABEL[q.kind]}</span> <LevelBadge level={q.level} />
        {practised && <span className="meta-chip">Practised</span>}
        {!revealed && ticked.length > 0 && <span className="meta-chip">{ticked.length} of {q.rubric.length} rubric points</span>}
      </div>
      <h2 className="question__title">{q.question}</h2>
      <p className="small muted">What they are checking: {q.intent}</p>
      <label htmlFor={answerId} className="small">
        Your answer (optional, not saved)
      </label>
      <textarea id={answerId} autoComplete="off" rows={3} className="question__answer" maxLength={4000} />
      {!revealed ? (
        <p>
          <button type="button" className="btn btn--primary" onClick={() => setRevealed(true)} data-testid={`reveal-${q.id}`}>
            Show model answer and rubric
          </button>
        </p>
      ) : (
        <div className="question__reveal" data-testid={`answer-${q.id}`}>
          <h3>Model answer</h3>
          {q.kind === 'behavioural' && (
            <p className="notice">New to this role? Say which exercise you tried, what you did and what changed. Use your own results and make it clear this was practice.</p>
          )}
          {q.answer.map((p) => <p key={p}>{p}</p>)}
          {q.practiceExample && <>
            <h3>Example from practice</h3>
            <p>{q.practiceExample}</p>
          </>}
          <fieldset className="rubric">
            <legend>Rubric: tick what your answer covered</legend>
            {q.rubric.map((r, i) => (
              <label key={r} className="quiz__opt">
                <input type="checkbox" checked={ticked.includes(rubricPointId(i))} onChange={() => onTick(i)} />
                <span>{r}</span>
              </label>
            ))}
            <p aria-live="polite" data-testid={`score-${q.id}`}>
              You covered {ticked.length} of {q.rubric.length} points{ticked.length === q.rubric.length ? ': a strong answer.' : ticked.length >= q.rubric.length / 2 ? ': a solid base; add the missing points.' : '. Review the model answer and try again later.'}
            </p>
          </fieldset>
          {q.redFlags.length > 0 && (
            <>
              <h3>Red flags to avoid</h3>
              <ul>{q.redFlags.map((r) => <li key={r}>{r}</li>)}</ul>
            </>
          )}
          {q.followUps.length > 0 && (
            <>
              <h3>Likely follow-up questions</h3>
              <ul>{q.followUps.map((r) => <li key={r}>{r}</li>)}</ul>
            </>
          )}
          {practice.length > 0 && (
            <p>
              Practise this:{' '}
              {practice.map((d, i) => (
                <span key={d.key}>
                  {i > 0 && ' · '}
                  <Link to={d.url}>{d.title}</Link>
                </span>
              ))}
            </p>
          )}
          <button type="button" className="btn" aria-pressed={practised} onClick={onPractised} data-testid={`practised-${q.id}`}>
            {practised ? 'Practised ✓ (undo)' : 'Mark as practised'}
          </button>
        </div>
      )}
    </li>
  );
}
