import { useEffect, useMemo, useRef, useState, type Ref } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Terminal } from '../../components/Terminal';
import { BookmarkButton, LevelBadge, Minutes, PageHeader } from '../../components/ui';
import { findScenario, scenarioPath } from '../../data/scenarios';
import { findTopic } from '../../data/topics';
import { itemKey } from '../../data/types';
import { useI18n } from '../../i18n/useI18n';
import { findLesson, lessonPath } from '../../lessons/registry';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { solveScenario, visit } from '../../platform/progress/model';
import { useProgress, useProgressUpdate } from '../../platform/progress/store';
import { applyRepairAction, isRepaired, runRepairCheck, startRepair, type RepairProgress, type RepairSpec } from '../../platform/scenario/repair';
import { availableCommands, canDiagnose, choiceOrder, keyEvidence, choose, finishRepair, newAttempt, scenarioHandler, showHint, type Attempt, type Choice, type Scenario } from '../../platform/scenario/scenario';
import { emptyTerminal, runLine, type TerminalState } from '../../platform/terminal/terminal';
import { pageTitle } from '../../seo/meta';
import NotFoundPage from '../NotFoundPage';

export default function ScenarioPage() {
  const { scenarioId } = useParams();
  const s = findScenario(scenarioId);
  if (!s) return <NotFoundPage />;
  return <ScenarioView key={s.id} s={s} />;
}

function ScenarioView({ s }: { s: Scenario }) {
  const { t } = useI18n();
  const progress = useProgress();
  const update = useProgressUpdate();
  const saved = progress.scenarios[s.id];
  // A saved result opens in review. Numbered runs are fresh attempts and
  // stay interactive when the first solve updates the progress store.
  const [run, setRun] = useState<number | null>(() => saved ? null : 0);
  const review = run === null ? saved : undefined;
  const alertRef = useRef<HTMLHeadingElement>(null);
  const topic = findTopic(s.topic);
  const crumbs = [
    { name: t('nav.home'), path: '/' },
    { name: t('nav.troubleshooting'), path: '/troubleshooting' },
    { name: s.title, path: scenarioPath(s) },
  ];
  useDocumentHead({ title: pageTitle(s.title, t('site.name')), description: s.summary, path: scenarioPath(s), breadcrumbs: crumbs });
  useEffect(() => update((p) => visit(p, itemKey('scenario', s.id), new Date())), [s.id, update]);

  const restart = () => {
    setRun((n) => (n ?? 0) + 1);
    alertRef.current?.focus();
  };

  return (
    <article className="scenario" data-testid="scenario-page" data-scenario={s.id}>
      <PageHeader title={s.title} eyebrow={`Troubleshooting · ${topic?.name ?? ''}`} crumbs={crumbs} intro={<p>{s.summary}</p>}>
        <div className="lesson__meta">
          <LevelBadge level={s.level} />
          <Minutes minutes={s.minutes} />
          {review && <span className="meta-chip">Solved</span>}
          <BookmarkButton itemKey={itemKey('scenario', s.id)} label={s.title} />
        </div>
      </PageHeader>

      {review && (
        <section aria-labelledby="review-heading" className="status-line status-line--ok" data-testid="scenario-review">
          <h2 id="review-heading">You solved this incident</h2>
          <p>Review the evidence and fix below, or practise again. Your first result and XP stay the same.</p>
          <div className="button-row">
            <a className="btn btn--primary" href="#debrief-heading">Review debrief</a>
            <button type="button" className="btn" onClick={restart} data-testid="restart">Try again</button>
          </div>
        </section>
      )}

      <section aria-labelledby="alert-heading" className="alert-box" data-testid="scenario-alert">
        <h2 id="alert-heading" ref={alertRef} tabIndex={-1}>{review ? 'Original alert' : 'The alert'}</h2>
        {s.alert.map((a) => <p key={a}>{a}</p>)}
      </section>

      {review ? (
        <Debrief s={s} wrong={review.wrongAttempts} hints={review.hintsUsed} />
      ) : (
        <Investigation key={run} s={s} restart={restart} />
      )}
      <p className="small muted">This incident is fictional. Names, hosts, numbers and outputs were written for teaching and simplified where needed.</p>
    </article>
  );
}

function Investigation({ s, restart }: { s: Scenario; restart: () => void }) {
  const update = useProgressUpdate();
  const [attempt, setAttempt] = useState<Attempt>(newAttempt);
  const [seen, setSeen] = useState<number[]>([]);
  const [term, setTerm] = useState<TerminalState>(() =>
    emptyTerminal(['Simulated incident terminal. Outputs are fixed for this scenario; nothing runs on a real machine.', 'Type "help" to list the commands that return output.']),
  );
  const debriefRef = useRef<HTMLHeadingElement>(null);
  const handler = useMemo(() => scenarioHandler(s, (i) => setSeen((xs) => (xs.includes(i) ? xs : [...xs, i]))), [s]);
  const keys = keyEvidence(s);
  const keysFound = keys.filter((i) => seen.includes(i)).length;
  const ready = canDiagnose(s, seen);

  const solve = (next: Attempt) => {
    update((p) => solveScenario(p, s.id, next.hintsShown, next.wrong, new Date()));
    requestAnimationFrame(() => debriefRef.current?.focus());
  };

  const onChoose = (index: number) => {
    const next = choose(s, attempt, index);
    setAttempt(next);
    if (next.stage === 'solved' && attempt.stage !== 'solved') solve(next);
  };

  const onVerified = () => {
    const next = finishRepair(attempt, true);
    setAttempt(next);
    if (next.stage === 'solved' && attempt.stage !== 'solved') solve(next);
  };

  return (
    <>
      <section aria-labelledby="investigate-heading">
        <h2 id="investigate-heading">1. Investigate</h2>
        <p>
          Run commands to collect evidence. The terminal knows the commands an engineer would typically run for this incident; type <code>help</code> to see them, or tap a suggestion.
        </p>
        <Terminal
          state={term}
          prompt={s.prompt}
          label="Simulated incident terminal"
          suggestions={availableCommands(s)}
          onRun={(line) => setTerm((st) => runLine(st, line, handler, s.prompt))}
        />
        <p className="small muted" data-testid="evidence-count">
          Evidence collected: {seen.length} of {s.evidence.length} commands · clues that point to the cause: {keysFound} of {keys.length}
        </p>
      </section>

      <section aria-labelledby="hints-heading">
        <h2 id="hints-heading">Hints</h2>
        {attempt.hintsShown > 0 && (
          <ol className="hint-list" data-testid="hints">
            {s.hints.slice(0, attempt.hintsShown).map((h) => (
              <li key={h} className="hint">{h}</li>
            ))}
          </ol>
        )}
        {attempt.hintsShown < s.hints.length && attempt.stage !== 'solved' ? (
          <button type="button" className="btn" onClick={() => setAttempt((a) => showHint(s, a))} data-testid="show-hint">
            {attempt.hintsShown === 0 ? 'Show a hint' : 'Show another hint'} ({attempt.hintsShown} of {s.hints.length} used)
          </button>
        ) : (
          attempt.hintsShown === 0 && <p className="muted">No hints used.</p>
        )}
      </section>

      <ChoiceStep
        id="root-cause"
        title="2. What is the root cause?"
        choices={s.rootCause}
        order={choiceOrder(s, 'rootCause')}
        tried={attempt.tried.rootCause}
        active={attempt.stage === 'rootCause' && ready}
        onChoose={onChoose}
        locked={
          attempt.stage === 'rootCause' && !ready
            ? `Investigate first. The choices unlock when you have found the clues that point to the cause (${keysFound} of ${keys.length} found). Type help to see the commands, or use a hint.`
            : undefined
        }
      />
      {attempt.stage !== 'rootCause' && (
        <ChoiceStep id="fix" title="3. What is the right fix?" choices={s.fix} order={choiceOrder(s, 'fix')} tried={attempt.tried.fix} active={attempt.stage === 'fix'} onChoose={onChoose} />
      )}

      {s.repair && (attempt.stage === 'repair' || attempt.stage === 'solved') && (
        <RepairStep spec={s.repair} active={attempt.stage === 'repair'} onVerified={onVerified} />
      )}

      {attempt.stage === 'solved' && (
        <Debrief s={s} wrong={attempt.wrong} hints={attempt.hintsShown} headingRef={debriefRef} restart={restart} />
      )}
    </>
  );
}

function Debrief({ s, wrong, hints, headingRef, restart }: {
  s: Scenario;
  wrong: number;
  hints: number;
  headingRef?: Ref<HTMLHeadingElement>;
  restart?: () => void;
}) {
  return (
    <section aria-labelledby="debrief-heading" className="debrief" data-testid="debrief">
      <h2 id="debrief-heading" tabIndex={-1} ref={headingRef}>Incident debrief</h2>
      <p data-testid="solve-stats">
        {!restart && 'First solve · '}
        {wrong === 0 ? 'No wrong answers' : `${wrong} wrong answer${wrong === 1 ? '' : 's'}`} · {hints} hint{hints === 1 ? '' : 's'} used
      </p>
      <h3>What happened</h3>
      {s.explanation.map((p) => <p key={p}>{p}</p>)}
      <h3>How to fix it</h3>
      <p className="hint">{s.fix.find((choice) => choice.correct)!.text}</p>
      <h3>Key evidence</h3>
      <ul>
        {s.evidence.filter((e) => e.key).map((e) => {
          const c = Array.isArray(e.cmd) ? e.cmd[0]! : e.cmd;
          return (
            <li key={c}>
              <code>{c}</code>
              {!restart && <pre className="code-block"><code>{e.out.join('\n')}</code></pre>}
            </li>
          );
        })}
      </ul>
      <h3>How to prevent it</h3>
      <ul>{s.prevention.map((p) => <li key={p}>{p}</li>)}</ul>
      {s.lessons.length > 0 && (
        <>
          <h3>Related lessons</h3>
          <ul className="link-list">
            {s.lessons.map((id) => {
              const l = findLesson(id)!;
              return (
                <li key={id}>
                  <Link to={lessonPath(l)}>{l.title}</Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <p className="button-row">
        {restart && <button type="button" className="btn" onClick={restart} data-testid="restart">Try again</button>}
        <Link to="/troubleshooting" className="btn btn--primary">
          More scenarios
        </Link>
      </p>
    </section>
  );
}

function ChoiceStep({
  id, title, choices, order, tried, active, onChoose, locked,
}: {
  id: string;
  title: string;
  choices: readonly Choice[];
  /** Display order (indexes into choices). */
  order: readonly number[];
  tried: readonly number[];
  active: boolean;
  onChoose: (index: number) => void;
  /** Why the choices cannot be used yet. */
  locked?: string;
}) {
  const last = tried[tried.length - 1];
  const lastChoice = last === undefined ? undefined : choices[last];
  return (
    <section aria-labelledby={`${id}-heading`} data-testid={`step-${id}`}>
      <h2 id={`${id}-heading`}>{title}</h2>
      {locked && (
        <p className="locked-note" data-testid={`${id}-locked`}>
          {locked}
        </p>
      )}
      <ul className="choice-list">
        {order.map((i) => {
          const c = choices[i]!;
          const wasTried = tried.includes(i);
          const state = wasTried ? (c.correct ? 'correct' : 'wrong') : '';
          return (
            <li key={c.text}>
              <button
                type="button"
                className={`choice${state ? ` choice--${state}` : ''}`}
                disabled={!active || wasTried}
                onClick={() => onChoose(i)}
                data-testid={`${id}-choice-${i}`}
                data-correct={wasTried ? String(!!c.correct) : undefined}
              >
                {wasTried && <span className="choice__mark" aria-hidden="true">{c.correct ? '✓ ' : '✗ '}</span>}
                {c.text}
                {wasTried && <span className="visually-hidden">{c.correct ? ' (correct)' : ' (not correct)'}</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <div aria-live="polite" data-testid={`${id}-feedback`}>
        {lastChoice && (
          <p className={`choice-feedback choice-feedback--${lastChoice.correct ? 'correct' : 'wrong'}`}>
            {!lastChoice.correct && <strong>Not quite. </strong>}
            {lastChoice.feedback}
          </p>
        )}
      </div>
    </section>
  );
}

/** Step 4 for scenarios with a repair stage: change the simulator, then verify with a fresh check. */
function RepairStep({ spec, active, onVerified }: { spec: RepairSpec; active: boolean; onVerified: () => void }) {
  const [r, setR] = useState<RepairProgress>(() => startRepair(spec));
  const last = r.applied.length ? spec.actions.find((a) => a.id === r.applied[r.applied.length - 1]) : undefined;
  return (
    <section aria-labelledby="repair-heading" data-testid="step-repair" className="repair-step">
      <h2 id="repair-heading">4. Apply the repair and verify it</h2>
      {active ? (
        <p>
          Apply a fix to the simulated cluster. After each change, verify that the pods are ready and the Service can reach them.
          {spec.actions.some((action) => action.id === 'rollback') && ' A rollback can restore traffic temporarily. Redeploy the corrected release and verify it to close the incident.'}
        </p>
      ) : (
        <p className="muted">Repair verified. You can still try other actions here to see how the cluster reacts.</p>
      )}
      <ul className="choice-list" aria-label="Repair actions">
        {spec.actions.map((a) => (
          <li key={a.id}>
            <button type="button" className="choice" onClick={() => setR((x) => applyRepairAction(spec, x, a.id))} data-testid={`repair-action-${a.id}`}>
              {a.label}
              <br />
              <code className="small">{a.command}</code>
            </button>
          </li>
        ))}
      </ul>
      <div aria-live="polite" data-testid="repair-state">
        {last ? <p>Applied: {last.label}.{!r.lastCheck && ' Run a fresh verification.'}</p> : <p>No changes applied yet.</p>}
      </div>
      <div className="button-row">
        <button
          type="button"
          className="btn btn--primary"
          disabled={r.lastCheck !== null}
          onClick={() => {
            const next = runRepairCheck(spec, r);
            setR(next);
            if (active && isRepaired(next)) onVerified();
          }}
          data-testid="repair-verify"
        >
          Run verification check
        </button>
        <button type="button" className="btn" onClick={() => setR(startRepair(spec))} data-testid="repair-reset">
          Reset repair
        </button>
      </div>
      <p><code className="small">{spec.checkCommand}</code></p>
      {r.lastCheck && (
        <div data-testid="repair-check" data-outcome={r.lastCheck.outcome}>
          {/* The output scrolls sideways on phones; keyboard users must be able to focus it to scroll (WCAG 2.1.1). */}
          {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
          <pre className="code-block" tabIndex={0} aria-label="Verification check output">{r.lastCheck.lines.join('\n')}</pre>
          <p className={`choice-feedback choice-feedback--${r.lastCheck.outcome === 'healthy' ? 'correct' : 'wrong'}`} role="status">
            <strong>{r.lastCheck.outcome === 'healthy' ? 'Verified. ' : r.lastCheck.outcome === 'mitigated' ? 'Mitigated, not repaired. ' : 'Still failing. '}</strong>
            {r.lastCheck.summary}
          </p>
        </div>
      )}
    </section>
  );
}
