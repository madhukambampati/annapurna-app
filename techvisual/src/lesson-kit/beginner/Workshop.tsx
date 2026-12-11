import { useEffect, useRef, useState } from 'react';
import { ACTIVITIES, CODE_GUIDES } from './activities';
import { CodeWorkspace, type Evidence } from './CodeWorkspace';
import { Scene } from './Scene';
import { STAGES, type Activity, type Check, type Stage, type WorkshopState } from './types';
import { WorkshopSpeech } from './WorkshopSpeech';

const INITIAL: WorkshopState = { input: 0, position: 0, fault: false, fixed: false };

function AnswerCheck({ question, onSolved }: { question: Check; onSolved: () => void }) {
  const [selected, setSelected] = useState<number>();
  return (
    <fieldset className="workshop-check">
      <legend>{question.question}</legend>
      {question.options.map((option, i) => (
        <button className="btn" type="button" aria-pressed={selected === i} key={option} onClick={() => {
          setSelected(i);
          if (i === question.correct) onSolved();
        }}>{option}</button>
      ))}
      {selected !== undefined && (
        <p className="workshop-feedback" role="status" data-testid="workshop-answer">
          {selected === question.correct ? question.reason : 'Take another look. Which answer follows from what you just saw?'}
        </p>
      )}
    </fieldset>
  );
}

function TechnologyWorkspace({ activity, stage, onEvidence }: { activity: Activity; stage: Stage; onEvidence: (event: Evidence) => void }) {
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
    setState({ ...state, position });
    if (position !== last) return;
    if (stage === 'Interact') onEvidence('interact');
    if (stage === 'Practise' && state.input !== 0) onEvidence('practise');
    if (stage === 'Fix' && state.fixed && (activity.layout !== 'cluster' || state.input === 0)) onEvidence('fix');
  };
  const needsSafeInput = activity.layout === 'route' || activity.layout === 'document';
  const showChoices = stage === 'Interact' || stage === 'Practise' || stage === 'Fix';
  const reset = () => setState(INITIAL);

  return (
    <div data-testid="technology-workspace">
      {showChoices && (
        <fieldset className="workshop-choices">
          <legend>Change the setup</legend>
          {activity.choices.map((name, input) => (
            <button className="btn" type="button" key={name} aria-pressed={state.input === input} onClick={() => setState({ ...state, input, position: 0 })}>{name}</button>
          ))}
        </fieldset>
      )}
      <Scene frame={frame} layout={activity.layout} />
      <div className="workshop-actions">
        {stage === 'See'
          ? <button className="btn btn--primary" type="button" onClick={() => onEvidence('see')}>I’ve looked at the starting setup</button>
          : <button className="btn btn--primary" type="button" onClick={step}>{activity.run}</button>}
        {stage !== 'See' && <button className="btn" type="button" onClick={reset}>Reset scene</button>}
        {stage === 'Break' && (
          <button className="btn" type="button" onClick={() => {
            setState({ ...state, input: needsSafeInput ? 0 : state.input, fault: true, fixed: false, position: last });
            onEvidence('break');
          }}>{activity.faultLabel}</button>
        )}
        {stage === 'Fix' && (
          <button className="btn" type="button" onClick={() => setState({ ...state, input: needsSafeInput ? 0 : state.input, fault: false, fixed: true, position: 0 })}>{activity.fixLabel}</button>
        )}
      </div>
    </div>
  );
}

export function Workshop({ lessonId, onProgress }: { lessonId: string; onProgress: (event: Evidence) => void }) {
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
    if (shouldFocus.current) ref.current?.focus();
  }, [index]);
  if (!guide) return null;

  const mark = (event?: Evidence) => {
    setVerified((old) => new Set(old).add(index));
    if (event) onProgress(event);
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
      <ol className="workshop-stages" aria-label="Learning steps">
        {STAGES.map((label, i) => (
          <li key={label}><button className="btn" type="button" disabled={i > highest} aria-current={index === i ? 'step' : undefined} onClick={() => go(i)}>{label}{verified.has(i) && <span aria-label=" complete"> ✓</span>}</button></li>
        ))}
      </ol>
      <div className="workshop__instruction">
        <h3 tabIndex={-1} ref={ref}>{stage} <span>· {index + 1} of {STAGES.length}</span></h3>
        {index !== 1 && index !== 7 && <p>{instruction}</p>}
        <WorkshopSpeech caption={instruction} />
      </div>
      {index === 1 && <AnswerCheck question={guide.predict} onSolved={() => mark()} />}
      {index === 7 && <AnswerCheck question={guide.validate} onSolved={() => mark()} />}
      <div hidden={!showLab}>
        {code ? <CodeWorkspace guide={code} stage={stage} onEvidence={mark} /> : activity && <TechnologyWorkspace activity={activity} stage={stage} onEvidence={mark} />}
      </div>
      <details className="workshop-terms"><summary>Words used in this activity</summary><dl>{guide.terms.map(([word, meaning]) => <div key={word}><dt>{word}</dt><dd>{meaning}</dd></div>)}</dl></details>
      <div className="workshop-actions">
        {index > 0 && <button className="btn" type="button" onClick={() => go(index - 1)}>Previous</button>}
        {index < STAGES.length - 1 && (
          <button className="btn btn--primary" type="button" onClick={() => { if (stage === 'Understand') mark('understand'); go(index + 1); }} disabled={index !== 3 && !verified.has(index)}>
            Continue to {STAGES[index + 1]}
          </button>
        )}
        {index === 7 && verified.has(index) && <a className="btn btn--primary" href="#quiz">Take the lesson quiz</a>}
      </div>
    </section>
  );
}
