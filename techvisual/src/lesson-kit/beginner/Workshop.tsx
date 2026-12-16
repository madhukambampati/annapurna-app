import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { findLesson, lessonPath } from '../../lessons/registry';
import { ACTIVITIES, CODE_GUIDES } from './activities';
import { AnswerCheck } from './AnswerCheck';
import { CodeWorkspace, type Evidence } from './CodeWorkspace';
import { Scene } from './Scene';
import { STAGES, type Activity, type Stage, type WorkshopState } from './types';
import { passWorkshop } from '../../platform/progress/model';
import { progressStore, useProgress } from '../../platform/progress/store';
import { StageStrip } from './StageStrip';
import { WorkshopSpeech } from './WorkshopSpeech';

const INITIAL: WorkshopState = { input: 0, position: 0, fault: false, fixed: false };

function TechnologyWorkspace({ activity, stage, onEvidence, onChange }: { activity: Activity; stage: Stage; onEvidence: (event: Evidence) => void; onChange: () => void }) {
  const [state, setState] = useState(INITIAL);
  const [previousStage, setPreviousStage] = useState(stage);
  if (stage !== previousStage) {
    setPreviousStage(stage);
    if (stage === 'Interact' || stage === 'Practise') setState({ ...INITIAL });
  }
  const frame = activity.frame(state);
  const last = activity.positions - 1;
  const step = () => {
    const position = Math.min(last, state.position + 1);
    const next = { ...state, position };
    setState(next);
    if (position !== last) return;
    if (stage === 'Interact') onEvidence('interact');
    if (stage === 'Practise' && state.input !== 0) onEvidence('practise');
    if (stage === 'Fix' && next.fixed && activity.frame(next).recovered) onEvidence('fix');
  };
  const needsSafeInput = activity.layout === 'route' || activity.layout === 'document';
  const showChoices = stage === 'Interact' || stage === 'Practise' || stage === 'Fix';
  const change = (next: WorkshopState) => {
    onChange();
    setState(next);
  };
  const reset = () => change(INITIAL);
  const applyFix = () => change({ ...state, input: needsSafeInput ? 0 : state.input, fault: false, fixed: true, position: 0 });
  const retry = stage === 'Fix' ? activity.retryLabel : undefined;
  const prepareRetry = retry && !state.fixed;

  return (
    <div data-testid="technology-workspace">
      {showChoices && (
        <fieldset className="workshop-choices">
          <legend>Change the setup</legend>
          {activity.choices.map((name, input) => (
            <button className="btn" type="button" key={name} aria-pressed={state.input === input} onClick={() => change({ ...state, input, position: 0 })}>{name}</button>
          ))}
        </fieldset>
      )}
      <Scene frame={frame} layout={activity.layout} />
      {stage === 'Fix' && state.fixed && state.position === last && !frame.recovered && (
        <p role="status" className="workshop-feedback">This run has not shown the repair yet. {activity.fix}</p>
      )}
      <div className="workshop-actions">
        {stage === 'See'
          ? <button className="btn btn--primary" type="button" onClick={() => onEvidence('see')}>I’ve looked at the starting setup</button>
          : <button className="btn btn--primary" type="button" onClick={prepareRetry ? applyFix : step}>
              {prepareRetry ? activity.fixLabel : retry ?? activity.run}
            </button>}
        {stage !== 'See' && <button className="btn" type="button" onClick={reset}>Reset scene</button>}
        {stage === 'Break' && (
          <button className="btn" type="button" onClick={() => {
            setState({ ...state, input: needsSafeInput ? 0 : state.input, fault: true, fixed: false, position: last });
            onEvidence('break');
          }}>{activity.faultLabel}</button>
        )}
        {stage === 'Fix' && !retry && (
          <button className="btn" type="button" onClick={applyFix}>{activity.fixLabel}</button>
        )}
      </div>
    </div>
  );
}

export function Workshop({ lessonId, meaning, onProgress }: { lessonId: string; meaning: string; onProgress: (event: Evidence) => void }) {
  const progress = useProgress();
  const activity = ACTIVITIES[lessonId];
  const code = CODE_GUIDES[lessonId];
  const guide = activity ?? code;
  const [index, setIndex] = useState(0);
  const [highest, setHighest] = useState(0);
  const [verified, setVerified] = useState<ReadonlySet<number>>(new Set());
  const ref = useRef<HTMLHeadingElement>(null);
  const shouldFocus = useRef(false);
  const stage = STAGES[index]!;
  useEffect(() => {
    if (shouldFocus.current) ref.current?.focus({ preventScroll: true });
  }, [index]);
  if (!guide) return null;

  const mark = (event?: Evidence) => {
    setVerified((old) => new Set(old).add(index));
    if (event) onProgress(event);
  };
  // Revising a response or input invalidates that attempt, never stored progress.
  const retry = () => {
    if (!verified.has(index)) return;
    setVerified(new Set([...verified].filter(i => i < index)));
    setHighest(index);
  };
  const go = (to: number) => {
    shouldFocus.current = true;
    setHighest((current) => Math.max(current, to));
    setIndex(to);
  };
  const instruction = [
    guide.see, guide.predict.question, guide.interact, guide.understand,
    guide.practise, guide.break, guide.fix, guide.validate.question,
  ][index]!;
  const showLab = index !== 1 && index !== 3 && index !== 7;

  return (
    <section className="workshop" id="visual-practice" aria-labelledby="workshop-heading" data-testid="visual-workshop">
      <div className="workshop__intro">
        <h2 id="workshop-heading">{guide.heading}</h2>
        <p className="small muted">Guided practice · runs in this browser</p>
      </div>
      <StageStrip reveal={highest > 0} current={index} highest={highest} passed={i => verified.has(i)} go={go} />
      <div className="workshop__instruction">
        <h3 tabIndex={-1} ref={ref}>{stage} <span>· {index + 1} of {STAGES.length}</span></h3>
        {index !== 1 && index !== 7 && <p>{instruction}</p>}
        <WorkshopSpeech caption={index === 0 ? meaning + ' ' + instruction : instruction} />
      </div>
      {index === 1 && <AnswerCheck question={guide.predict} onSolved={() => mark()} onRetry={retry} />}
      {index === 7 && <AnswerCheck question={guide.validate} onRetry={retry} onSolved={() => {
        mark();
        progressStore.update(p => passWorkshop(p, lessonId, new Date()));
      }} />}
      <div hidden={!showLab}>
        {code ? <CodeWorkspace guide={code} stage={stage} onEvidence={mark} onChange={retry} /> : activity && <TechnologyWorkspace activity={activity} stage={stage} onEvidence={mark} onChange={retry} />}
      </div>
      <details className="workshop-terms" open={index === 0}><summary>Words used in this activity</summary><dl>{guide.terms.map(([word, meaning]) => <div key={word}><dt>{word}</dt><dd>{meaning}</dd></div>)}</dl></details>
      <div className="workshop-actions">
        {index > 0 && <button className="btn" type="button" onClick={() => go(index - 1)}>Previous</button>}
        {index < STAGES.length - 1 && (
          <button className="btn btn--primary" type="button" onClick={() => { if (stage === 'Understand') mark('understand'); go(index + 1); }} disabled={index !== 3 && !verified.has(index)}>
            Continue to {STAGES[index + 1]}
          </button>
        )}
        {index === 7 && verified.has(index) && !progress.careerPath && !progress.studyPath && !progress.studyTopic && lessonId === 'control-flow-functions' && <Link to={lessonPath(findLesson('classes-and-objects')!)}>Keep coding: classes and objects</Link>}
        {index === 7 && verified.has(index) && <Link className="btn btn--primary" to="#quiz">Take the lesson quiz</Link>}
      </div>
    </section>
  );
}
