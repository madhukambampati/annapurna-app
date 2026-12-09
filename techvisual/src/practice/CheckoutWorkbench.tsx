/**
 * In-browser workbenches for the runnable checkout projects. Every fixture is
 * synthetic and computed locally; nothing is sent anywhere. Passing a
 * workbench ticks the project's `workbench` checklist step in local progress.
 */
import { useEffect, useRef, useState } from 'react';
import { projectListId } from '../data/projects';
import { markChecklistItem } from '../platform/progress/model';
import { useProgressUpdate } from '../platform/progress/store';
import { CASES, checkoutCases, checkoutTotal, MAX_QUANTITY, type CaseId } from './browserCheckout';
import { evaluateCheckoutProject, isCheckoutCase, MAX_CASES, type CheckoutCase } from './checkoutProject';
import {
  CHECKPOINT_MS, DIAGNOSES, evaluatePlan, PROFILE_IDS, PROFILES, QUOTE_BUDGET_MS, runIncident,
  type Assertion, type Diagnosis, type Profile,
} from './releaseReliability';
import { DECISION_TEXT, PROFILE_NAME, releaseReport, RESULT_NAME, STRATEGY_TEXT, type Decision } from './releaseReport';

type Kind = 'checkout-contract' | 'checkout-browser' | 'release-evidence';

export function CheckoutWorkbench({ kind, projectId }: { kind: Kind; projectId: string }) {
  const update = useProgressUpdate();
  const markDone = (step = 'workbench') => update((p) => markChecklistItem(p, projectListId(projectId), step, new Date()));
  return (
    <section aria-labelledby="workbench-heading" className="panel" data-testid="workbench" data-workbench={kind}>
      <h2 id="workbench-heading">Workbench</h2>
      <p className="small muted">Simulation: the checkout, prices and timings are synthetic fixtures that run in this page. Nothing is sent to a server.</p>
      {kind === 'checkout-contract' && <ContractWorkbench onPass={() => markDone()} />}
      {kind === 'checkout-browser' && <BrowserWorkbench onPass={() => markDone()} />}
      {kind === 'release-evidence' && <ReleaseEvidenceWorkbench onPass={() => markDone()} onReport={() => markDone('report')} />}
    </section>
  );
}

function ContractWorkbench({ onPass }: { onPass: () => void }) {
  const [cases, setCases] = useState<CheckoutCase[]>([]);
  const [result, setResult] = useState<ReturnType<typeof evaluateCheckoutProject> | null>(null);
  const [invalid, setInvalid] = useState(false);
  return (
    <>
      <h3>Author and run cases</h3>
      <ol>
        <li>Add a one-unit control case with the correct expected subtotal.</li>
        <li>Add a case with more than one unit and calculate its expected subtotal from the contract.</li>
        <li>Run both candidates. Every case should pass the correct one; at least one must catch the seeded defect.</li>
      </ol>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const data = new FormData(form);
          const value = { price: Number(data.get('price')), quantity: Number(data.get('quantity')), expected: Number(data.get('expected')) };
          if (!isCheckoutCase(value) || cases.length >= MAX_CASES) {
            setInvalid(true);
            return;
          }
          setCases([...cases, value]);
          setResult(null);
          setInvalid(false);
          form.reset();
        }}
      >
        <div className="field-row">
          <div className="field"><label htmlFor="wb-price">Unit price in cents</label><input id="wb-price" name="price" type="number" min={1} max={100000} required /></div>
          <div className="field"><label htmlFor="wb-qty">Quantity</label><input id="wb-qty" name="quantity" type="number" min={1} max={100} required /></div>
          <div className="field"><label htmlFor="wb-exp">Expected subtotal in cents</label><input id="wb-exp" name="expected" type="number" min={0} max={10000000} required /></div>
        </div>
        <button className="btn" type="submit" disabled={cases.length >= MAX_CASES}>Add case</button>
      </form>
      {invalid && <p role="alert">Enter whole numbers within the input limits. The workbench holds up to {MAX_CASES} cases.</p>}
      {cases.length > 0 && (
        <ol data-testid="contract-cases">
          {cases.map((c, i) => (
            <li key={i}>
              {c.price} cents × {c.quantity}, expected {c.expected} cents{' '}
              <button type="button" className="btn btn--small btn--quiet" aria-label={`Remove case ${i + 1}`} onClick={() => { setCases(cases.filter((_, j) => j !== i)); setResult(null); }}>Remove</button>
            </li>
          ))}
        </ol>
      )}
      <p>
        <button className="btn btn--primary" type="button" disabled={!cases.length} onClick={() => {
          const run = evaluateCheckoutProject(cases);
          setResult(run);
          if (run.complete) onPass();
        }}>Run cases</button>
      </p>
      <div aria-live="polite" data-testid="contract-result">
        {result && (
          <>
            <div className="table-scroll">
              <table className="break-it__table">
                <caption>Results</caption>
                <thead><tr><th scope="col">Case</th><th scope="col">Expected</th><th scope="col">Correct candidate</th><th scope="col">Seeded candidate</th></tr></thead>
                <tbody>
                  {result.results.map((r, i) => (
                    <tr key={i}>
                      <th scope="row">{r.price} × {r.quantity}</th>
                      <td>{r.expected}</td>
                      <td>{r.fixed} {r.passesFixed ? '(pass)' : '(fail)'}</td>
                      <td>{r.broken} {r.catchesRegression ? '(caught)' : '(not caught)'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>{result.complete
              ? 'Validation passed. Your control case passed and your suite caught the quantity defect without failing the correct candidate.'
              : 'Not yet. Check the expected values, and include both a quantity-one control and a case that catches the defect.'}</p>
          </>
        )}
      </div>
    </>
  );
}

function BrowserWorkbench({ onPass }: { onPass: () => void }) {
  const [quantity, setQuantity] = useState(1);
  const [candidate, setCandidate] = useState<'fixed' | 'seeded'>('seeded');
  const [cases, setCases] = useState<CaseId[]>([]);
  const [results, setResults] = useState<ReturnType<typeof checkoutCases>>([]);
  const [coverageDone, setCoverageDone] = useState(false);
  const [flakeDone, setFlakeDone] = useState(false);
  useEffect(() => { if (coverageDone && flakeDone) onPass(); }, [coverageDone, flakeDone, onPass]);
  const caseText: Record<CaseId, string> = { quantity: 'Assert 300 cents after adding an item', isolation: 'Assert 150 cents in a fresh cart' };
  return (
    <>
      <h3>Synthetic checkout fixture</h3>
      <p>For manual QA practice, write down the expected subtotal, add an item, and record what the page shows. Switch candidates and repeat before running the automated checks below.</p>
      <div className="field">
        <label htmlFor="wb-candidate">Checkout candidate</label>
        <select id="wb-candidate" value={candidate} onChange={(e) => { setCandidate(e.target.value === 'fixed' ? 'fixed' : 'seeded'); setQuantity(1); }}>
          <option value="seeded">Seeded regression</option>
          <option value="fixed">Corrected candidate</option>
        </select>
      </div>
      <p>Cart quantity: {quantity}</p>
      <p>
        <button className="btn" type="button" onClick={() => setQuantity(quantity + 1)} disabled={quantity >= MAX_QUANTITY}>Add one item</button>{' '}
        <button className="btn btn--quiet" type="button" onClick={() => setQuantity(1)}>Reset cart</button>
      </p>
      <p role="status" aria-label="Displayed subtotal">{checkoutTotal(quantity, candidate)} cents</p>

      <h3>Compare assertion coverage</h3>
      <p>This practice run models assertions with deterministic data. Download the specification to run real Playwright tests against this page; each test starts in a fresh browser context with its own cart.</p>
      <fieldset className="checklist">
        <legend>Select checks</legend>
        {CASES.map((id) => (
          <label key={id} className="quiz__opt">
            <input type="checkbox" checked={cases.includes(id)} onChange={(e) => { setCases(e.target.checked ? [...cases, id] : cases.filter((x) => x !== id)); setResults([]); }} />
            <span>{caseText[id]}</span>
          </label>
        ))}
      </fieldset>
      <button className="btn btn--primary" type="button" disabled={!cases.length} onClick={() => {
        setResults(checkoutCases(cases));
        if (cases.length === CASES.length) setCoverageDone(true);
      }}>Run selected checks</button>
      {results.length > 0 && (
        <ul aria-label="Simulated assertion results" aria-live="polite">
          {results.map((r) => <li key={r.id}>{caseText[r.id]}: expected {r.expected} · corrected {r.fixed} · seeded {r.seeded}</li>)}
        </ul>
      )}
      {coverageDone && <p role="status">Coverage recorded. The two-unit assertion tells the candidates apart; the fresh-cart assertion passes on both.</p>}

      <FlakyQuoteDiagnosis onPass={() => setFlakeDone(true)} />
      <QuoteFixture />
    </>
  );
}

function QuoteResults({ rows, title }: { rows: ReturnType<typeof runIncident>; title: string }) {
  return (
    <div className="table-scroll">
      <table className="break-it__table">
        <caption>{title}</caption>
        <thead><tr><th scope="col">Run</th><th scope="col">Ready after</th><th scope="col">Expected cents</th><th scope="col">Observed cents</th><th scope="col">Result</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={`${r.profile}-${r.attempt}-${r.quantity}`}>
              <th scope="row">{PROFILE_NAME[r.profile]} · attempt {r.attempt} · quantity {r.quantity}</th>
              <td>{r.readyMs} ms</td>
              <td>{r.expected}</td>
              <td>{r.observed ?? 'Pending'}</td>
              <td>{RESULT_NAME[r.outcome]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const DIAGNOSIS_TEXT: Record<Diagnosis, string> = {
  pricing: 'The quote service computes the wrong subtotal every time.',
  timing: 'The test reads the quote before it is ready on slower runs.',
  outage: 'The quote service is permanently unavailable.',
};

function FlakyQuoteDiagnosis({ onPass }: { onPass: () => void }) {
  const [baseline, setBaseline] = useState<ReturnType<typeof runIncident> | null>(null);
  const [choice, setChoice] = useState<Diagnosis | null>(null);
  const [checked, setChecked] = useState<Diagnosis | null>(null);
  const [verified, setVerified] = useState<{ fixed: ReturnType<typeof runIncident>; seeded: ReturnType<typeof runIncident>; passed: boolean } | null>(null);
  return (
    <>
      <h3>Diagnose the flaky quote test</h3>
      <p>
        CI reports intermittent red builds for the same correct candidate. The test reads the quote once at {CHECKPOINT_MS} ms, but the product contract allows the quote to be
        ready within {QUOTE_BUDGET_MS} ms. Replay the same request on three fixed timing profiles.
      </p>
      <button className="btn" type="button" onClick={() => setBaseline(runIncident('fixed', 'checkpoint'))}>Replay the failed test</button>
      {baseline && (
        <>
          <QuoteResults rows={baseline} title="One-time assertion on the correct candidate" />
          <form onSubmit={(e) => { e.preventDefault(); setChecked(choice); setVerified(null); }}>
            <fieldset className="checklist">
              <legend>Which cause fits the evidence?</legend>
              {DIAGNOSES.map((d) => (
                <label key={d} className="quiz__opt">
                  <input type="radio" name="flake-diagnosis" required checked={choice === d} onChange={() => { setChoice(d); setChecked(null); setVerified(null); }} />
                  <span>{DIAGNOSIS_TEXT[d]}</span>
                </label>
              ))}
            </fieldset>
            <button className="btn" type="submit">Check diagnosis</button>
          </form>
          {checked && <p role="status">{checked === 'timing'
            ? 'Correct. Completed responses have the expected subtotal; the failures come from reading before the result is ready.'
            : 'Not quite. Compare the rows that passed with the rows that had no value at the checkpoint, then check again.'}</p>}
          {checked === 'timing' && (
            <>
              <p>Repair: wait for the quote to finish within {QUOTE_BUDGET_MS} ms, then assert the exact subtotal. Verify the repaired assertion on the correct candidate and on a seeded pricing defect.</p>
              <button className="btn btn--primary" type="button" onClick={() => {
                const fixed = runIncident('fixed', 'ready');
                const seeded = runIncident('seeded', 'ready');
                const passed = fixed.every((r) => r.outcome === 'pass') && seeded.every((r) => r.outcome === 'incorrect');
                setVerified({ fixed, seeded, passed });
                if (passed) onPass();
              }}>Verify readiness and subtotal</button>
              {verified && (
                <>
                  <QuoteResults rows={verified.fixed} title="Correct candidate" />
                  <QuoteResults rows={verified.seeded} title="Seeded pricing defect" />
                  <p role="status">{verified.passed ? 'Investigation complete. The correct candidate passes and the seeded defect is still detected.' : 'The repaired assertion did not separate the candidates.'}</p>
                </>
              )}
            </>
          )}
        </>
      )}
    </>
  );
}

/** A real, timer-driven fixture the downloadable readiness spec exercises. */
function QuoteFixture() {
  const [latency, setLatency] = useState<'fast' | 'slow'>('fast');
  const [broken, setBroken] = useState(false);
  const [quote, setQuote] = useState<'idle' | 'pending' | number>('idle');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <div className="panel" data-testid="quote-fixture">
      <h3>Practise with a real browser fixture</h3>
      <p>This quote updates after a controlled timer. Choose a timing, request the quote, and point the downloaded readiness tests at this page.</p>
      <div className="field">
        <label htmlFor="wb-latency">Quote timing</label>
        <select id="wb-latency" value={latency} onChange={(e) => { setLatency(e.target.value === 'slow' ? 'slow' : 'fast'); window.clearTimeout(timer.current); setQuote('idle'); }}>
          <option value="fast">Fast</option>
          <option value="slow">Slow</option>
        </select>
      </div>
      <label className="quiz__opt">
        <input type="checkbox" checked={broken} onChange={(e) => { setBroken(e.target.checked); window.clearTimeout(timer.current); setQuote('idle'); }} />
        <span>Seed a wrong total</span>
      </label>
      <p>
        <button className="btn" type="button" onClick={() => {
          window.clearTimeout(timer.current);
          setQuote('pending');
          timer.current = window.setTimeout(() => setQuote(checkoutTotal(2, broken ? 'seeded' : 'fixed')), latency === 'slow' ? PROFILES.slowCi[0] : PROFILES.desktop[0]);
        }}>Request two-item quote</button>
      </p>
      <p role="status" aria-label="Quote status">{typeof quote === 'number' ? `${quote} cents` : quote === 'pending' ? 'Calculating quote…' : 'Request a quote to begin.'}</p>
    </div>
  );
}

function ReleaseEvidenceWorkbench({ onPass, onReport }: { onPass: () => void; onReport: () => void }) {
  const [profiles, setProfiles] = useState<Profile[]>(['desktop']);
  const [assertion, setAssertion] = useState<Assertion>('checkpoint');
  const [quantityCoverage, setQuantityCoverage] = useState(false);
  const [overloaded, setOverloaded] = useState(false);
  const [report, setReport] = useState<ReturnType<typeof evaluatePlan> | null>(null);
  const [decision, setDecision] = useState<Decision | null>(null);
  const [feedback, setFeedback] = useState<'matched' | 'incorrect' | 'needsEvidence' | null>(null);
  const clear = () => { setReport(null); setDecision(null); setFeedback(null); };

  const download = () => {
    if (!report || !decision) return;
    const url = URL.createObjectURL(new Blob([releaseReport(report, decision, assertion)], { type: 'text/markdown' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'techvisual-checkout-release-evidence.md';
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    onReport();
  };

  return (
    <>
      <fieldset className="checklist">
        <legend>Include timing profiles</legend>
        {PROFILE_IDS.map((p) => (
          <label key={p} className="quiz__opt">
            <input type="checkbox" checked={profiles.includes(p)} onChange={(e) => { setProfiles(e.target.checked ? [...profiles, p] : profiles.filter((x) => x !== p)); clear(); }} />
            <span>{PROFILE_NAME[p]}</span>
          </label>
        ))}
      </fieldset>
      <fieldset className="checklist">
        <legend>Assertion strategy</legend>
        {(['checkpoint', 'ready'] as const).map((s) => (
          <label key={s} className="quiz__opt">
            <input type="radio" name="release-strategy" checked={assertion === s} onChange={() => { setAssertion(s); clear(); }} />
            <span>{STRATEGY_TEXT[s]}</span>
          </label>
        ))}
      </fieldset>
      <label className="quiz__opt"><input type="checkbox" checked={quantityCoverage} onChange={(e) => { setQuantityCoverage(e.target.checked); clear(); }} /> <span>Include the two-item regression case</span></label>
      <label className="quiz__opt"><input type="checkbox" checked={overloaded} onChange={(e) => { setOverloaded(e.target.checked); clear(); }} /> <span>Exceed the readiness budget in CI</span></label>
      <p>
        <button type="button" className="btn btn--primary" disabled={!profiles.length} onClick={() => { setReport(evaluatePlan({ assertion, profiles, quantityCoverage, overloaded })); setDecision(null); setFeedback(null); }}>
          Run the release matrix
        </button>
      </p>
      {report && (
        <div data-testid="release-review">
          <h3>Review the evidence</h3>
          <ul>
            <li>{report.covered ? 'All timing profiles and both quantities are covered.' : 'The matrix is missing a timing profile or the two-item regression case.'}</li>
            <li>{report.healthy ? 'All checks pass on the corrected candidate.' : 'At least one check fails on the corrected candidate.'}</li>
            <li>{report.detectsRegression ? 'The suite observed an incorrect subtotal on the seeded candidate.' : 'The suite did not observe the seeded pricing defect.'}</li>
          </ul>
          <details>
            <summary>Inspect each simulated run</summary>
            <QuoteResults rows={report.knownGood} title="Corrected candidate" />
            <QuoteResults rows={report.candidate} title="Seeded regression" />
          </details>
          <form onSubmit={(e) => {
            e.preventDefault();
            if (!decision) return;
            const right: Decision = report.canPromoteFixed ? 'fixed' : 'neither';
            if (decision !== right) setFeedback('incorrect');
            else if (!report.canPromoteFixed) setFeedback('needsEvidence');
            else { setFeedback('matched'); onPass(); }
          }}>
            <fieldset className="checklist">
              <legend>Which candidate can you recommend for this criterion?</legend>
              {(['fixed', 'seeded', 'neither'] as const).map((d) => (
                <label key={d} className="quiz__opt">
                  <input type="radio" name="release-decision" required checked={decision === d} onChange={() => { setDecision(d); setFeedback(null); }} />
                  <span>{DECISION_TEXT[d]}</span>
                </label>
              ))}
            </fieldset>
            <button type="submit" className="btn">Check release decision</button>
          </form>
          {feedback && <p role="status">{{
            matched: 'Release evidence accepted. The corrected candidate passes, the seeded defect is caught and the required matrix is covered.',
            incorrect: 'This decision does not follow from the coverage and observed outcomes. Review the evidence and try again.',
            needsEvidence: 'Holding is the right call here. Resolve the missing or failing evidence to finish the project.',
          }[feedback]}</p>}
          {feedback === 'matched' && <button type="button" className="btn btn--primary" onClick={download}>Download Markdown evidence</button>}
        </div>
      )}
    </>
  );
}
