
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { touchDay } from '../../platform/progress/model';
import { buildSummary, delay, due, recordBuild, taskIds, type Attempt } from '../../platform/progress/pythonBuild';
import { progressStore, useProgress, useProgressUpdate } from '../../platform/progress/store';
import type { HeadData } from '../../seo/meta';
import { Playback } from '../Playback';
import { unitLink } from '../progression';
import { execute, syntax } from '../sandbox';
import { checkCode, loadDraft, maxDraft, saveDraft } from './runner';
import { checkoutCase, shopTask, type ShopCase, type ShopId } from './shop';
import { TakeHome } from './TakeHome';
import './build.css';

const lessons: Record<ShopId, [string, string, string, string]> = {
  print: ['Print a pack count', 'Print a shelf label', 'first-greeting', 'Printing a message'],
  stock: ['Update a shelf', 'Unpack a delivery', 'start-1', 'Variables'],
  discount: ['Apply a coupon', 'Price a parcel', 'start-2', 'Conditions'],
  basket: ['Total a basket', 'Count low shelves', 'start-3', 'Loops'],
  tax: ['Calculate GST', 'Calculate a fee', 'division', 'Whole number division'],
  audit: ['Fix a stock alert', 'Repair a refund', 'error-messages', 'Finding mistakes'],
  checkout: ['Build the checkout', 'Price a bulk order', 'boundary-tests', 'Testing a boundary'],
  returns: ['Process a return', 'Exchange a product', 'truth', 'Combining conditions'],
};
const path = (id: ShopId, review = false) => unitLink('python', 'build') + '&task=' + id + (review ? '&review=1' : '');
const title = (id: ShopId, review: boolean) => lessons[id][review ? 1 : 0];
function status(attempt?: Attempt) {
  if (attempt?.passedAt) return attempt.helped ? 'Passed with help' : 'Passed without hints';
  return attempt?.helped ? 'Help used' : attempt ? 'In progress' : 'To try';
}

export default function Build({ head }: { head: HeadData }) {
  useDocumentHead(head);
  const [params] = useSearchParams();
  const build = useProgress().pythonBuild ?? {};
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const timer = window.setInterval(tick, 30_000);
    window.addEventListener('focus', tick);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', tick); };
  }, []);
  const summary = buildSummary(build, now);
  // Keep the learner on the result they just earned, even on a resume link.
  const [id] = useState(() => taskIds.find(item => item === params.get('task')) ?? summary.next ?? summary.ready[0] ?? 'print');
  const current = build[id];
  const review = params.get('review') === '1' && due(current, now);
  const part = taskIds.indexOf(id) + 1;
  const next = review ? summary.ready.find(other => other !== id) : summary.next;
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    // Switching exercises only changes the query, not the router pathname.
    document.getElementById('shop-heading')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);
  const readyAt = current?.passedAt && new Date(Date.parse(current.passedAt) + delay);
  return <article className="coding shop" data-language="python">
    <div className="shop-head">
      <div><Link to="/programming/python">← Python course</Link>
        <h1 id="shop-heading" tabIndex={-1}>Build a checkout</h1>
        <p>Write Python for a grocery store, one small problem at a time. No installation needed.</p>
      </div>
      <div className="shop-score">
        <strong>{summary.done} of {taskIds.length} passed</strong>
        <div aria-hidden="true">{taskIds.map(key => <span key={key} data-done={!!build[key]?.passedAt} />)}</div>
        <small>{summary.solo} without hints · {summary.reviewed} {summary.reviewed === 1 ? 'follow-up' : 'follow-ups'} passed</small>
      </div>
    </div>
    <div className="shop-layout">
      <nav aria-label="Shop practice" className="shop-list" data-expanded={expanded}>
        <button className="btn" aria-expanded={expanded} aria-controls="shop-steps" onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Close task list' : 'Choose a task'} · {part} / {taskIds.length}</button>
        <div id="shop-steps">
          <ol>{taskIds.map((key, i) => <li key={key}>
            <Link to={path(key)} aria-current={key === id && !review ? 'step' : undefined}>
              <b>{i + 1}</b><span>{title(key, false)}<small>{status(build[key])}</small></span>
            </Link>
            {due(build[key], now) && <Link className="shop-repeat" to={path(key, true)} aria-current={key === id && review ? 'step' : undefined}>
              {build[key]?.review?.passedAt ? 'Review' : 'Try from memory'} · {title(key, true)}</Link>}
          </li>)}</ol>
          <p className="small">Each pass opens a different problem 24 hours later. These optional tasks do not change your course grade.</p>
          <a href="#shop-portfolio">Portfolio project ↓</a>
        </div>
      </nav>
      <div className="course-content">
        {summary.ready.length > 0 && !review && <p className="shop-due"><Link to={path(summary.ready[0]!, true)}>
          Ready to try from memory · {title(summary.ready[0]!, true)} →</Link></p>}
        <Challenge key={id + String(review)} id={id} review={review} attempt={review ? current?.review : current}
          part={part} next={next} readyAt={readyAt || undefined} />
        <div id="shop-portfolio"><TakeHome /></div>
      </div>
    </div>
  </article>;
}

function Counter({ onRun, disabled, onChange }: { onRun: (input: ShopCase) => void; disabled: boolean; onChange: () => void }) {
  const [values, setValues] = useState({ stock: 15, qty: 10, price: 50 });
  const { stock, qty, price } = values;
  const input = checkoutCase(stock, qty, price);
  const [dueAmount, left] = input.expected.split('\n');
  return <div className="shop-counter">
    <div>{(['stock', 'qty', 'price'] as const).map(key => {
      const min = key === 'stock' ? 0 : 1;
      const label = { stock: 'On shelf', qty: 'Requested', price: 'Price per pack' }[key];
      const value = key === 'price' ? '₹' + price : values[key] + (values[key] === 1 ? ' pack' : ' packs');
      return <label key={key}>{label} · {value}
        <span>{min}<input type="range" min={min} max={99} aria-label={label} aria-valuetext={value} value={values[key]}
          onChange={e => { setValues({ ...values, [key]: Number(e.target.value) }); onChange(); }} />99</span>
      </label>;
    })}</div>
    <div className="shop-ticket">
      <strong>{qty > stock ? 'Order declined' : 'Expected receipt'}</strong>
      <p>{input.why}</p><b>₹{dueAmount} due · {left} left</b>
      <button className="btn" disabled={disabled} onClick={() => onRun(input)}>Run this sale</button>
    </div>
  </div>;
}

function Challenge({ id, review, part, attempt, next, readyAt }: {
  id: ShopId; review: boolean; part: number; attempt?: Attempt; next?: ShopId; readyAt?: Date;
}) {
  const update = useProgressUpdate();
  const task = shopTask(id, review);
  const key = id + (review ? '-review' : '');
  const [saved, setSaved] = useState(() => loadDraft(key));
  const [code, setCode] = useState(saved ?? task.starter);
  const [notice, setNotice] = useState('');
  const [hintCount, setHintCount] = useState(0);
  const [showExample, setShowExample] = useState(false);
  const [results, setResults] = useState<ReturnType<typeof checkCode>[]>([]);
  const [index, setIndex] = useState(0);
  const [explanation, setExplanation] = useState('');
  const [answer, setAnswer] = useState(false);
  const editor = useRef<HTMLTextAreaElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  function indent() {
    const area = editor.current;
    if (!area || code.length + 4 > maxDraft) return;
    const start = code.lastIndexOf('\n', area.selectionStart - 1) + 1;
    const position = area.selectionStart + 4;
    edit(code.slice(0, start) + '    ' + code.slice(start));
    area.focus();
    requestAnimationFrame(() => area.setSelectionRange(position, position));
  }
  const test = task.cases[0]!;
  const all = results.length === task.cases.length;
  const passed = results.filter(result => result.passed).length;
  const success = all && passed === results.length;
  const result = results[index];
  const [,, unit, topic] = lessons[id];
  function record(action: 'pass' | 'miss' | 'help') {
    const now = new Date();
    update(p => {
      const before = p.pythonBuild ?? {};
      const pythonBuild = recordBuild(before, id, review, action, now);
      if (pythonBuild === before) return p;
      const after = { ...p, pythonBuild };
      return action === 'pass' ? touchDay(after, now) : after;
    });
  }
  function run(cases: ShopCase[]) {
    const rows = cases.map(item => checkCode(code, item));
    const firstMiss = rows.findIndex(row => !row.passed);
    setResults(rows);
    setIndex(Math.max(0, firstMiss));
    if (cases === task.cases) record(firstMiss === -1 ? 'pass' : 'miss');
  }
  function edit(value: string) {
    setCode(value);
    setNotice('');
    setResults([]);
  }
  function save(value?: string) {
    if (!saveDraft(key, value)) {
      setNotice('This browser could not change the saved draft. Copy your code before leaving.');
      return;
    }
    setSaved(value);
    setNotice(value === undefined ? 'Saved draft removed. Your editor is unchanged.' : 'Draft saved on this device.');
  }
  return <section className="shop-work" aria-labelledby="shop-title">
    <span className="eyebrow">{review ? 'From memory' : 'Shop task ' + part + ' of ' + taskIds.length} · {status(attempt)}</span>
    <h2 id="shop-title">{title(id, review)}</h2>
    <p>{task.concept}</p>
    <p className="shop-story">{task.analogy}</p>
    <h3>{task.starter ? 'Find the mistake' : 'Your task'}</h3>
    <p>{task.brief}</p>
    <div className="shop-pair">
      <div>Input supplied for you<pre>{test.input}</pre></div>
      <div>Expected output<pre>{test.expected}</pre></div>
    </div>
    <label className="coding-label">Your Python from line {test.input.split('\n').length + 1}
      <textarea ref={editor} spellCheck={false} autoCapitalize="none" autoCorrect="off" rows={part < 3 ? 3 : part < 7 ? 6 : 10}
        value={code} maxLength={maxDraft} onChange={e => edit(e.target.value)} aria-describedby="shop-scope" />
    </label>
    <div className="coding-controls">
      <button className="btn btn--primary" disabled={!code.trim()} onClick={() => run(task.cases)}>Check all {task.cases.length} cases</button>
      <button className="btn" disabled={!code.trim()} onClick={() => run([test])}>Run first case</button>
      {part > 2 && <button className="btn" disabled={code.length + 4 > maxDraft} onClick={indent}>Indent line by 4 spaces</button>}
      <button className="btn" disabled={!code.trim() || saved === code} onClick={() => save(code)}>Save draft</button>
      {saved !== undefined && <button className="btn" onClick={() => save()}>Remove saved draft</button>}
      {task.starter && <button className="btn" onClick={() => edit(task.starter)}>Restore starter</button>}
    </div>
    <p className="small muted" id="shop-scope">Use invented data only. Code runs here in a limited Python interpreter. Save a draft to reopen it on this device. Drafts stay out of backups.</p>
    <div role="status" ref={feedback} tabIndex={-1}>
      {notice}
      {result && <div className={'coding-feedback' + (success || (!all && result.passed) ? '' : ' try-again')}>
        {all ? <><strong>{passed} of {results.length} cases passed. </strong>{success ? 'All outputs match.' : 'Check the first difference below. Edit your code and run all cases again.'}</>
          : result.passed ? 'This input works. Check all cases to earn a pass.' : 'This input needs a correction.'}
        {result.end.error && <p>{result.end.error}</p>}
        {all && !progressStore.writable() && <p>This browser could not save your progress. It will last for this tab only.</p>}
      </div>}
    </div>
    {result && <div className="shop-inspect">
      {all && <div className="coding-controls" role="group" aria-label="Choose a test to inspect">{results.map((row, i) =>
        <button key={i} className="btn" aria-pressed={index === i} onClick={() => setIndex(i)}>{i + 1} · {row.passed ? 'Pass' : 'Check'}</button>)}</div>}
      <h3>{result.input.label}</h3>
      <pre className="shop-input">{result.input.input}</pre>
      <div className="shop-pair">
        <div>Expected<pre>{result.input.expected}</pre></div>
        <div>Your output<pre>{result.trace.printCount ? result.end.output || '(blank line)' : '(no output)'}</pre></div>
      </div>
      <p>{result.input.why}</p>
      <button className="btn" onClick={() => editor.current?.focus()}>Back to code ↑</button>
      <details className="course-detail" key={index}><summary>Step through this run</summary>
        <Playback key={JSON.stringify(result.trace.lines)} trace={result.trace} local />
      </details>
    </div>}
    {attempt?.passedAt && <div className="shop-pass">
      <strong>First pass · {attempt.checks} {attempt.checks === 1 ? 'check' : 'checks'} · {attempt.helped ? 'With help' : 'Without hints'}</strong>
      {!review && readyAt && <p>Try a different problem from memory after {readyAt.toLocaleString()} on your device.</p>}
      {next && <Link className="study-link" to={path(next, review)}>Next · {title(next, review)} →</Link>}
      {!next && !review && <a className="study-link" href="#shop-portfolio">Try the portfolio project ↓</a>}
      {review && <Link to={path(id)}>Back to the original problem</Link>}
    </div>}
    {id === 'checkout' && !review && <section>
      <h3>Test a sale of your own</h3>
      <p>Move the order across ₹500 or request more packs than the shelf holds. Compare your code with the receipt. This run is for practice.</p>
      <Counter onRun={input => {
        run([input]);
        requestAnimationFrame(() => {
          feedback.current?.focus({ preventScroll: true });
          feedback.current?.scrollIntoView({ block: 'start' });
        });
      }} disabled={!code.trim()} onChange={() => { if (!all) setResults([]); }} />
    </section>}
    <h3>Need a hand?</h3>
    <p className="small">Opening a hint or worked example before passing records “with help” for this problem. {review ? 'Your first result stays on file.' : 'After your first pass, try a new problem tomorrow.'}</p>
    <div className="coding-controls">
      <button className="btn" disabled={hintCount >= task.hints.length} onClick={() => { record('help'); setHintCount(hintCount + 1); }}>
        {hintCount ? 'Next hint' : 'Show a hint'} · {hintCount}/{task.hints.length}</button>
      <button className="btn" aria-expanded={showExample} onClick={() => { if (!showExample) record('help'); setShowExample(!showExample); }}>
        {showExample ? 'Hide worked example' : 'See a worked example'}</button>
    </div>
    <div aria-live="polite">{task.hints.slice(0, hintCount).map(hint => <p className="shop-story" key={hint}>{hint}</p>)}</div>
    {showExample && <div className="shop-example">
      <p>{task.walk}</p>
      <Playback trace={execute('python', task.sample)} local />
    </div>}
    <details className="course-detail">
      <summary>Review the basics and interpreter limits</summary>
      <Link to={unitLink('python', unit)}>{topic} in Python →</Link>
      <p>{syntax.python}</p>
      <p>Only the printed results for the test cases are checked. Other inputs or a full Python installation can behave differently.</p>
      <p>Python 3 references · {task.references.map(ref => <a key={ref.url} href={ref.url} target="_blank" rel="noopener noreferrer">{ref.label} ↗ </a>)}</p>
    </details>
    <h3>Explain it to a teammate</h3>
    <label className="coding-label">{task.discussion}
      <textarea rows={3} value={explanation} maxLength={1200} onChange={e => setExplanation(e.target.value)} />
    </label>
    <p className="small">For your own review. Your explanation is neither saved nor scored.</p>
    <button className="btn" disabled={!explanation.trim()} aria-expanded={answer} onClick={() => setAnswer(!answer)}>
      {answer ? 'Hide explanation' : 'Compare reasoning'}</button>
    {answer && <p className="shop-story">{task.reasoning}</p>}
  </section>;
}
