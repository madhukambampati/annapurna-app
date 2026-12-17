import { useState } from 'react';
import { Link } from 'react-router-dom';
import { markChecklistItem } from '../platform/progress/model';
import { useProgress, useProgressUpdate } from '../platform/progress/store';
import { caseLabel, challenges, sampleAnswer, seed, verifyProgram } from './challenges';
import { Playback } from './Playback';
import { codingList, codingTasks, unitLink } from './progression';
import { examples, execute, syntax } from './sandbox';
import type { LanguageId, Trace } from './types';

type Mode = 'free' | typeof codingTasks[number];

export default function CodePractice({ language }: { language: LanguageId }) {
  const list = codingList(language);
  const saved = useProgress().checklists[list] ?? [];
  const update = useProgressUpdate();
  const [mode, setMode] = useState<Mode>('free');
  const [drafts, setDrafts] = useState<Record<Mode, string>>({ free: examples[language], text: '', rate: '', threshold: '', countdown: '' });
  const [checked, setChecked] = useState<ReturnType<typeof verifyProgram>>([]);
  const [run, setRun] = useState<{ trace: Trace; seq: number }>();
  const task = mode === 'free' ? null : challenges[mode];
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
    if (!failed) update(p => markChecklistItem(p, list, 'task-' + mode, new Date()));
  }
  const final = run?.trace.frames.at(-1);
  return <section aria-labelledby="program-heading">
    <p className="eyebrow">Practice interpreter · {done.length} of {codingTasks.length} tasks passed</p>
    <h2 id="program-heading" tabIndex={-1}>Write your own code</h2>
    <p>Edit the example or solve a task. This browser runs a limited set of instructions for practice. Code stays in this tab and clears when you leave. Passing checks are saved.</p>
    <details className="course-detail"><summary>Supported syntax and limits</summary>
      <p>{syntax[language]}</p><p>Use the local setup guide for packages, advanced examples and the portfolio project. Use sample data only.</p>
    </details>
    <div className="case-picker" role="group" aria-label="Coding tasks">
      <button className="btn" aria-pressed={mode === 'free'} onClick={() => choose('free')}>Free practice</button>
      {codingTasks.map(key => <button className="btn" key={key} aria-pressed={mode === key}
        onClick={() => choose(key)}>{done.includes(key) && '✓ '}{challenges[key].title}</button>)}
    </div>
    {mode !== 'free' && task && <><p>{task.brief}</p>
      <p className="small">Line 1 is supplied for every test. Below is the first case.</p>
      <pre className="coding-seed">{seed(language, task.inputs[0]!, mode)}</pre>
    </>}
    <label className="coding-label">{task ? 'Your code from line 2' : 'Your code'}
      <textarea rows={task ? 6 : 10} maxLength={task ? 2350 : 2400} spellCheck={false} autoCapitalize="off"
        autoComplete="off" autoCorrect="off" value={drafts[mode]} onChange={event => edit(event.target.value)} />
    </label>
    <div className="coding-controls">
      <button className="btn btn--primary" onClick={start} disabled={!drafts[mode].trim()}>{task ? 'Run tests' : 'Run code'}</button>
      {mode === 'free' && <button className="btn" onClick={() => edit(examples[language])}>Restore example</button>}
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
    {checked.length > 0 && checked.every(row => row.passed) && (remaining
      ? <button className="btn" onClick={() => choose(remaining)}>Try {challenges[remaining].title} →</button>
      : <Link className="study-link" to={unitLink(language, 'project')}>Start the portfolio project →</Link>)}
  </section>;
}
