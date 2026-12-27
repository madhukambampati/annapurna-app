import { useState } from 'react';
import { Link } from 'react-router-dom';
import { markChecklistItem } from '../platform/progress/model';
import { useProgress, useProgressUpdate } from '../platform/progress/store';
import { caseLabel, challenges, readingTip, sampleAnswer, seed, verifyProgram } from './challenges';
import { Playback } from './Playback';
import { codingList, codingTasks, extraTasks, type WritingTask, unitLink } from './progression';
import { examples, execute, firstLine, syntax } from './sandbox';
import type { LanguageId, Trace } from './types';

type Mode = 'free' | WritingTask;

export default function CodePractice({ language, initialTask, returnTo, example: source, editorRef }: {
  editorRef: (node: HTMLTextAreaElement | null) => void;
  language: LanguageId; initialTask?: WritingTask; returnTo?: { id: string; title: string }; example?: string;
}) {
  const introductory = returnTo?.id.startsWith('first-');
  const example = source ?? (introductory ? firstLine[language] : examples[language]);
  const list = codingList(language);
  const saved = useProgress().checklists[list] ?? [];
  const update = useProgressUpdate();
  const [mode, setMode] = useState<Mode>(initialTask ?? 'free');
  const [drafts, setDrafts] = useState<Record<Mode, string>>({
    free: example, text: '', rate: '', threshold: '', countdown: '', difference: '', sum: '', shift: '',
  });
  const [checked, setChecked] = useState<ReturnType<typeof verifyProgram>>([]);
  const [run, setRun] = useState<{ trace: Trace; seq: number }>();
  const task = mode === 'free' ? null : challenges[mode];
  const optional = extraTasks.some(key => key === mode);
  const done = codingTasks.filter(item => saved.includes('task-' + item));
  const remaining = codingTasks.find(item => !done.includes(item));
  function clear() {
    setRun(undefined);
    setChecked([]);
  }
  function choose(next: Mode) {
    if (mode !== next) { clear(); setMode(next); }
  }
  function edit(code: string) {
    setDrafts({ ...drafts, [mode]: code });
    clear();
  }
  function show(trace: Trace) { setRun({ trace, seq: (run?.seq ?? 0) + 1 }); }
  function start() {
    if (mode === 'free') return show(execute(language, drafts.free));
    const rows = verifyProgram(language, mode, drafts[mode]);
    setChecked(rows);
    const failed = rows.find(row => !row.passed);
    show((failed ?? rows[0]!).trace);
    if (!failed && !optional) update(p => markChecklistItem(p, list, 'task-' + mode, new Date()));
  }
  const final = run?.trace.frames.at(-1);
  return <section aria-labelledby="program-heading">
    <p className="eyebrow">Practice interpreter · {done.length} of {codingTasks.length} tasks passed</p>
    <h2 id="program-heading" tabIndex={-1}>Write your own code</h2>
    <p>Try writing without looking at a solution. This browser runs a limited set of instructions. Leaving the page clears the code. Only the four course tasks earn saved credit.</p>
    <details className="course-detail"><summary>Supported syntax and limits</summary>
      <p>{syntax[language]}</p><p>Use the local setup guide for packages, advanced examples and the portfolio project. Use sample data only.</p>
    </details>
    <div className="case-picker" role="group" aria-label="Coding tasks">
      <button className="btn" aria-pressed={mode === 'free'} onClick={() => choose('free')}>Free practice</button>
      {codingTasks.map(key => <button className="btn" key={key} aria-pressed={mode === key}
        onClick={() => choose(key)}>{done.includes(key) && '✓ '}{challenges[key].title}</button>)}
    </div>
    <details className="course-detail" open={optional}>
      <summary>Extra writing practice · optional</summary>
      <div className="case-picker" role="group" aria-label="Extra writing practice">
        {extraTasks.map(key => <button className="btn" aria-pressed={mode === key} key={key}
          onClick={() => choose(key)}>{challenges[key].title}</button>)}
      </div>
    </details>
    {mode !== 'free' && task && <>
      <h3>{task.title}</h3>
      <p>{task.brief}</p>
      <div className="read-code">{readingTip(language, mode)}</div>
      <p className="small">Line 1 is supplied for every test. Below is the first case.</p>
      <pre className="coding-seed">{seed(language, task.inputs[0]!, mode)}</pre>
    </>}
    {mode === 'free' && introductory && <p className="read-code">
      Run this line to see <strong>Hello</strong>. Replace just the word inside the quotes with <strong>Open</strong>.
      Run it again. The output should now say <strong>Open</strong>.
    </p>}
    <label className="coding-label">{task ? 'Your code from line 2' : 'Your code'}
      <textarea ref={editorRef} rows={task ? 6 : 10} maxLength={task ? 2350 : 2400} spellCheck={false} autoCapitalize="off"
        autoComplete="off" autoCorrect="off" value={drafts[mode]} onChange={event => edit(event.target.value)} />
    </label>
    <div className="coding-controls">
      <button className="btn btn--primary" onClick={start} disabled={!drafts[mode].trim()}>{task ? 'Run tests' : 'Run code'}</button>
      {mode === 'free' && <button className="btn" onClick={() => edit(example)}>Restore example</button>}
      {mode === 'free' && <button className="btn" onClick={() => edit('')}>Start with a blank editor</button>}
    </div>
    {mode !== 'free' && task && <details key={mode} className="course-detail">
      <summary>Get a hint</summary><p>{task.hint}</p>
      <details><summary>Compare with a solution</summary><pre>{sampleAnswer(language, mode)}</pre></details>
    </details>}
    <div role="status">
      {checked.length > 0 && <p><strong>{checked.filter(row => row.passed).length} of {checked.length} tests passed.</strong> Select any row to inspect its run.</p>}
      {final && <pre className={'coding-feedback' + (final.error ? ' try-again' : '')}>{final.error || 'Output\n' + (final.output || '(no output)')}</pre>}
    </div>
    {mode !== 'free' && checked.length > 0 && <ul className="case-results">{checked.map(row => <li key={row.units}>
      <button className="btn" aria-pressed={row.trace === run?.trace} onClick={() => show(row.trace)}>{caseLabel(mode, row.units)} · {row.passed ? 'Pass' : 'Fail'}</button>
      <span>Expected <code>{row.expected || '(no output)'}</code></span>
      <span>Got <code>{row.actual || (row.trace.printCount ? '(blank line)' : '(no output)')}</code></span>
      {row.feedback && <span>{row.feedback}</span>}
    </li>)}</ul>}
    {run && <><h3>Replay this run</h3><Playback key={run.seq} trace={run.trace} local /></>}
    {returnTo && <Link className="study-link" to={unitLink(language, returnTo.id)}>Return to {returnTo.title} →</Link>}
    {checked.length > 0 && checked.every(row => row.passed) && (remaining
      ? <button className="btn" onClick={() => choose(remaining)}>Try {challenges[remaining].title} →</button>
      : <Link className="study-link" to={unitLink(language, 'project')}>Start the portfolio project →</Link>)}
  </section>;
}
