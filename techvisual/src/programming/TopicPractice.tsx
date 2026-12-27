import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { markChecklistItem } from '../platform/progress/model';
import { useProgress, useProgressUpdate } from '../platform/progress/store';
import { optionOrder } from '../platform/quiz/quiz';
import { codingList, originalPythonTopics, phases, unitLink } from './progression';
import { predict, predictionContrast, walkthrough } from './courses/engine';
import { acceptsRepair } from './courses/repairs';
import type { Topic } from './courses/model';
import { Playback } from './Playback';
import { StepTitle } from './StepTitle';
import { TraceView } from './TraceView';
import type { LanguageId } from './types';

export function TopicPractice({ label, topic, language, next }: { label: string; topic: Topic; language: LanguageId; next: string }) {
  const list = codingList(language);
  const saved = useProgress().checklists[list] ?? [];
  const update = useProgressUpdate();
  const keys = phases.map(key => key + '-' + topic.id);
  const first = keys.findIndex(key => !saved.includes(key));
  const [stage, setStage] = useState(Math.max(0, first));
  const q = predict(topic, 0);
  const done = (i: number) => saved.includes(keys[i]!);
  const [answer, setAnswer] = useState<number | undefined>(() => done(0) ? 0 : undefined);
  const contrast = answer ? predictionContrast(topic, q.options[answer]!) : undefined;
  const earn = (i: number) => update(p => markChecklistItem(p, list, keys[i]!, new Date()));
  function changeStage(i: number) {
    setStage(i);
    requestAnimationFrame(() => document.getElementById('exercise-heading')?.focus());
  }
  return <section aria-labelledby="program-heading">
    <p className="eyebrow">{topic.level} · {first === -1 ? 'Workshop complete' : 'Topic workshop'}</p>
    <h2 id="program-heading" tabIndex={-1}><StepTitle label={label} title={topic.title} /></h2>
    <p className="coding-concept">{topic.explain}</p>
    {stage === 0 ? <WorkedExample steps={topic.guide} /> :
      <details className="course-detail"><summary>Review the example</summary><WorkedExample steps={topic.guide} /></details>}
    <p className="coding-analogy"><strong>Your task</strong> · {topic.task}</p>
    <div className="coding-tabs topic-tabs" role="group" aria-label="Workshop activities">
      {['Predict', 'Trace & compare', 'Debug & fix'].map((label, i) =>
        <button key={label} disabled={first !== -1 && i > first} onClick={() => changeStage(i)}
          aria-current={stage === i ? 'step' : undefined}>{done(i) ? '✓ ' : ''}{label}</button>)}
    </div>
    <div className="coding-activity" data-testid="topic-practice">
      <h3 id="exercise-heading" tabIndex={-1}>{[q.prompt, 'What changes with a different input?', 'Repair the faulty version'][stage]}</h3>
      {stage === 0 && <>
        <TraceView trace={walkthrough(topic, 0, false)} frame={-1} predicting />
        <div className="coding-choices" role="group" aria-label="Predict the result">
          {optionOrder(q).map(i => <button key={i} data-testid={'prediction-' + i} aria-pressed={i === answer} disabled={answer === 0}
            onClick={() => { setAnswer(i); if (i === 0) earn(0); }}><code>{q.options[i]}</code></button>)}
        </div>
        <div role="status">{answer !== undefined && (answer === 0
          ? <p className="coding-feedback">Correct. {q.explanation}</p>
          : <p className="coding-feedback try-again">
            <strong>Try again.</strong> {contrast ? <>
              {contrast.otherInput !== undefined
                ? <><code>{q.options[answer]}</code> is the result for input <code>{contrast.otherInput}</code>. This run uses <code>{topic.samples[0][1]}</code>.</>
                : <><code>{q.options[answer]}</code> would match <code>{contrast.other}</code>.</>}
              {' '}Line {contrast.line} here reads <code>{contrast.shown}</code>. {contrast.reason}
            </> : null}
            {' '}<strong>Hint.</strong> {topic.hint}
          </p>)}</div>
        {done(0) && <button className="btn btn--primary" onClick={() => changeStage(1)}>Compare cases →</button>}
      </>}
      {stage === 1 && <Compare topic={topic} done={done(1)} complete={() => earn(1)} advance={() => changeStage(2)} />}
      {stage === 2 && <Repair topic={topic} language={language} done={done(2)} complete={() => earn(2)} next={unitLink(language, next)} />}
    </div>
    {language === 'python' && topic.id === 'first-execution' && <details className="course-detail">
      <summary>Optional · What happens inside Python?</summary>
      <p>CPython is the most common version of the program that runs Python code. When you run a file, a part called the compiler checks the structure and translates your instructions into smaller instructions called bytecode. A missing closing quote can stop the file before the first line runs.</p>
      <p>The interpreter follows that bytecode. The tools available while your program runs, such as those that keep track of names and display output, are part of the runtime.</p>
    </details>}
    <details className="course-detail">
      <summary>Interview practice · explain it in your own words</summary>
      <p>{topic.interview[0]}</p>
      <details><summary>Compare with an example answer</summary><p>{topic.interview[1]}</p></details>
    </details>
    <p className="small"><a href={topic.source} rel="noopener noreferrer" target="_blank">Read the source documentation ↗</a> · Internal review · {language === 'python' && !originalPythonTopics.has(topic.id) ? '22 Dec 2026' : '17 Dec 2026'} · External review pending</p>
  </section>;
}

function WorkedExample({ steps }: { steps: string[] }) {
  const [current, setCurrent] = useState<number | null>(null);
  return <div className="read-code" data-testid="worked-example">
    <div className="example-title">
      <strong>Worked example</strong>
      <button type="button" className="btn" onClick={() => setCurrent(current === null ? 0 : null)}>
        {current === null ? 'One step at a time' : 'Show all steps'}
      </button>
    </div>
    {current === null ? <ol>{steps.map((step, i) => <li key={i}>{step}</li>)}</ol> : <>
      <p aria-live="polite"><strong>Step {current + 1} of {steps.length}</strong> · {steps[current]}</p>
      <div className="example-nav">
        <button type="button" className="btn" disabled={!current} onClick={() => setCurrent(current - 1)}>Back a step</button>
        <button type="button" className="btn" disabled={current === steps.length - 1} onClick={() => setCurrent(current + 1)}>Next step</button>
      </div>
    </>}
  </div>;
}

function Compare({ topic, done, complete, advance }: {
  topic: Topic; done: boolean; complete: () => void; advance: () => void;
}) {
  const [sample, setSample] = useState(0);
  const [seen, setSeen] = useState<number[]>([]);
  const finish = useCallback(() => {
    if (seen.includes(sample)) return;
    setSeen([...seen, sample]);
    if (!done && seen.length >= 1) complete();
  }, [seen, sample, done, complete]);
  return <>
    <p>Run two cases to the end. Watch the highlighted line and compare the results.</p>
    <div className="case-picker" role="group" aria-label="Input cases">
      {topic.samples.map(([label, literal], i) => <button className="btn" key={i} aria-pressed={sample === i}
        onClick={() => setSample(i)}>{seen.includes(i) && '✓ '}{label} <code>{literal}</code></button>)}
    </div>
    <Playback key={sample} trace={walkthrough(topic, sample, false)} onEnd={finish} />
    <div role="status">
      {seen.map(i => <p key={i}>{topic.samples[i]![0]} → <code>{topic.run(i, false).result}</code></p>)}
      {!done && seen.length === 1 && <p>Choose another case above, then run it.</p>}
    </div>
    {done && <button className="btn btn--primary" onClick={advance}>Debug the code →</button>}
  </>;
}

function Repair({ topic, language, done, complete, next }: {
  topic: Topic; language: LanguageId; done: boolean; complete: () => void; next: string;
}) {
  const [bad, good, why] = topic.repair;
  const [text, setText] = useState(bad);
  const [tested, setTested] = useState(false);
  const [sample, setSample] = useState(0);
  const expected = acceptsRepair(topic, language, text);
  const repaired = tested && expected;
  const line = topic.code.split('\n').findIndex(s => s.includes('@edit')) + 1;
  return <>
    <p>On line {line}, replace <code>{bad}</code>. The simulator recognises supported repairs and shows their effects on the sample inputs. It does not run arbitrary code.</p>
    <Playback key={sample + '-' + repaired} trace={walkthrough(topic, sample, !repaired)} />
    <form onSubmit={event => {
      event.preventDefault();
      setTested(true);
      if (expected && !done) complete();
    }}>
      <label className="coding-label">Replacement code
        <input autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false}
          value={text} maxLength={512} onChange={event => { setText(event.target.value); setTested(false); }} />
      </label>
      <button type="submit" className="btn btn--primary">Check all cases</button>
    </form>
    <div role="status">
      {tested && <p className={'coding-feedback' + (expected ? '' : ' try-again')}>{expected
        ? 'Repair verified. ' + why : text.trim() === bad.trim()
          ? 'The faulty code is unchanged. ' + topic.hint : 'I can’t verify this repair here. ' + topic.hint + ' Compare with the worked repair below.'}</p>}
      {repaired && text.trim() !== good && <p>Your version is accepted. The trace uses the course version, <code>{good}</code>.</p>}
    </div>
    <details><summary>Hint and worked repair</summary><p>{topic.hint}</p>
      <details><summary>Show a repair</summary><code>{good}</code><p>{why}</p>
        {topic.alternatives?.length ? <><p>Other accepted forms for this exercise</p><ul>
          {topic.alternatives.map(form => <li key={form}><code>{form}</code></li>)}
        </ul></> : null}
      </details>
    </details>
    {repaired && <ul className="case-results">{topic.samples.map(([label], i) => <li key={i}>
      <button className="btn" onClick={() => setSample(i)} aria-pressed={i === sample}>{label}</button>
      <span>Before <code>{topic.run(i, true).result}</code></span><span>After <code>{topic.run(i, false).result}</code></span>
    </li>)}</ul>}
    {done && <Link className="study-link" to={next}>Continue to the next activity →</Link>}
  </>;
}
