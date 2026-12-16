import { useRef, useState } from 'react';
import type { Lab } from '../../data/labs';
import { completeLabTask } from '../../platform/progress/model';
import { useProgress, useProgressUpdate } from '../../platform/progress/store';
import { LabLaunch } from '../shared/LabLaunch';
import { LabResetControls } from '../shared/LabResetControls';
import { LabTasks } from '../shared/TerminalLab';
import { ERROR_LIMIT, simulate, SIZES, START, TARGET, taskEvidence, type Decision, type Report, type Setup } from './experiment';
import './checkout.css';

const number = (n: number) => n.toLocaleString('en-US');
const percent = (n: number) => n.toFixed(2) + '%';
const signed = (n: number) => (n > 0 ? '+' : '') + n.toFixed(2);
const choices = [
  ['wait', 'Wait for the planned sample'],
  ['tracking', 'Repair tracking'],
  ['payments', 'Fix payments'],
  ['release', 'Release B'],
] as const;

function response(report: Report, choice: Decision) {
  const { b, interval, errorGap, decision } = report;
  if (choice !== decision) {
    if (!interval) return 'Check B’s recorded visitors against the assignment count. Shoppers who leave can disappear from the report even though they were part of the test.';
    if (errorGap > ERROR_LIMIT) return 'The purchase rate alone misses the cost to customers. Compare the error gap with the one-point limit.';
    if (decision === 'wait') return 'Check how many people have seen each version. The agreed sample is 10,000 each and the range still crosses zero.';
    return 'The report accounts for everyone. Check whether the whole range favours B and whether extra errors exceed the limit.';
  }
  switch (choice) {
    case 'wait': return 'Zero is inside the range. An apparent lead this early could reverse. Wait for the sample size the team chose before looking at results.';
    case 'tracking': return number(b.missing) + ' people who left are missing. Dividing by too few visitors inflates B’s rate. Recover those records before using this comparison.';
    case 'payments': return 'B has ' + signed(errorGap) + ' percentage points more payment errors. This breaches the limit. Repair the fault and run a fresh test before release.';
    case 'release': return 'The whole range favours B, both groups are fully counted and errors are within the limit. Roll out in stages and keep monitoring payments.';
  }
}

/** The same address, payment and review sections split across screens or combined. */
function CheckoutDesigns() {
  return <div className="ab-designs">
    <div>
      <strong>A · Three pages</strong>
      <svg viewBox="0 0 280 96" aria-hidden="true">
        <path d="M79 48h18l-6 -6m6 6l-6 6M181 48h18l-6 -6m6 6l-6 6" fill="none" stroke="#91c8ff" strokeWidth="2"/>
        {[0, 102, 204].map((x, page) => <g key={x} transform={`translate(${x} 2)`}>
          <rect width="76" height="92" rx="7" fill="#f4f7fb"/>
          {[0, 1, 2].map(i => <rect key={i} x={8 + i * 21} y="8" width="18" height="4" rx="2" fill={i === page ? '#066b6b' : '#c0d3e7'}/>)}
          <rect x="8" y="22" width="33" height="4" rx="2" fill="#355379"/>
          {page === 0 ? <path d="M8 35h60M8 47h60M8 59h28m4 0h28" stroke="#c0d3e7" strokeWidth="8"/> : page === 1 ?
            <g><rect x="8" y="32" width="60" height="32" rx="4" fill="#355379"/><path d="M8 40h60M15 55h16" stroke="#91c8ff" strokeWidth="4"/></g> :
            <path d="M8 36h35m10 0h15M8 46h24m21 0h15M8 60h35m10 0h15" stroke="#7793b2" strokeWidth="4"/>}
          <rect x="8" y="72" width="60" height="12" rx="3" fill={page === 2 ? '#066b6b' : '#355379'}/>
        </g>)}
      </svg>
      <span>Address, payment, then review</span>
    </div>
    <div>
      <strong>B · One page</strong>
      <svg viewBox="0 0 120 96" aria-hidden="true">
        <rect x="4" y="2" width="112" height="92" rx="7" fill="#f4f7fb"/>
        <path d="M12 12h35M12 34h35M12 56h35" stroke="#355379" strokeWidth="4"/>
        <path d="M12 22h96M12 44h52m4 0h40" stroke="#c0d3e7" strokeWidth="8"/>
        <path d="M12 66h35m39 0h22" stroke="#7793b2" strokeWidth="4"/>
        <rect x="12" y="74" width="96" height="12" rx="3" fill="#066b6b"/>
      </svg>
      <span>All three together</span>
    </div>
  </div>;
}

function CheckoutVersion({ version, group }: { version: 'A' | 'B'; group: Report['a'] }) {
  return <div className="ab-version" data-version={version}>
    <div className="ab-row">
      <strong>{version === 'A' ? 'A · Three pages' : 'B · One page'}</strong>
      <b>{percent(group.rate)}</b>
    </div>
    <svg viewBox="0 0 300 16" preserveAspectRatio="none" aria-hidden="true">
      <rect width="300" height="16" rx="3" fill="#344d6b"/>
      <rect className="ab-bar" width={group.rate * 10} height="16" rx="3"/>
      <path d="M100 0V16 M200 0V16" stroke="#0f2040" strokeWidth="1.5"/>
    </svg>
    <div className="ab-axis" aria-hidden="true"><span>0%</span><span>10%</span><span>20%</span><span>30%</span></div>
    <p>{number(group.orders)} orders / {number(group.recorded)} recorded visitors</p>
    <p className={group.missing ? 'ab-missing' : ''}>{group.missing ? number(group.missing) + ' missing exits' : 'All visitors counted'}</p>
  </div>;
}

function DifferencePlot({ report }: { report: Report }) {
  const { difference, interval } = report;
  const x = (value: number) => 150 + 14 * value;
  return <div className="ab-interval">
    <div className="ab-row">
      <h3>Purchase rate gap · B minus A</h3>
      <strong>{signed(difference)} percentage points</strong>
    </div>
    {interval ? <>
      <svg viewBox="0 0 300 26" aria-hidden="true">
        <path d="M10 13H290 M10 9V17 M80 9V17 M220 9V17 M290 9V17" stroke="#97afd2"/>
        <path d="M150 0V26" stroke="#fff" strokeDasharray="3 2"/>
        <g stroke="#5ce5d2" strokeWidth="2.5">
          <line x1={x(interval.low)} y1="13" x2={x(interval.high)} y2="13"/>
          {[interval.low, interval.high].map(edge => <line key={edge} x1={x(edge)} x2={x(edge)} y1="7" y2="19"/>)}
        </g>
        <circle cx={x(difference)} cy="13" r="5" fill="#ffca65" stroke="#0f2040" strokeWidth="1.5"/>
      </svg>
      <div className="ab-axis" aria-hidden="true"><span>−10</span><span>0</span><span>+10</span></div>
      <p>Approximate 95% confidence interval <b>{signed(interval.low)} to {signed(interval.high)} points</b>.</p>
      <p>The dot is the measured gap. The line shows a range of plausible differences. Zero means no change.</p>
    </> : <p className="ab-missing">Range withheld. The report lost visitors from B. This apparent gap can mislead the team.</p>}
  </div>;
}

function ReportCard({ size, report }: { size: number; report: Report }) {
  const { a, b, errorGap } = report;
  const over = errorGap > ERROR_LIMIT;
  return <div className="ab-results" data-testid="checkout-report">
    <div className="ab-row">
      <h3>Orders per 100 recorded visitors</h3>
      <span>{number(size)} assigned to each version</span>
    </div>
    <div className="ab-pair">
      <CheckoutVersion version="A" group={a}/>
      <CheckoutVersion version="B" group={b}/>
    </div>
    <DifferencePlot report={report}/>
    <div className="ab-safety">
      <div className="ab-row">
        <h3>Payment errors · B minus A</h3>
        <strong className={over ? 'ab-missing' : ''}>{signed(errorGap)} points · {over ? 'Over limit' : 'Within limit'}</strong>
      </div>
      <p>A had {a.errors} errors ({percent(a.errorRate)}). B had {b.errors} ({percent(b.errorRate)}).</p>
      <p>The payment system counts errors per assigned visitor. B can have at most one extra error per 100 people.</p>
    </div>
  </div>;
}

function Experiment({ lab, done }: { lab: Lab; done: readonly string[] }) {
  const update = useProgressUpdate();
  const [setup, setSetup] = useState<Setup | null>(null);
  const [choice, setChoice] = useState<Decision>();
  const controls = useRef<HTMLHeadingElement>(null);
  const nextTask = lab.tasks.find(task => !done.includes(task.id));
  const report = setup && simulate(setup);
  function configure(next: Setup) {
    setSetup(next);
    setChoice(undefined);
  }
  function decide(value: Decision) {
    if (!setup || !report) return;
    setChoice(value);
    const task = taskEvidence(setup, report, value);
    if (task && !done.includes(task)) {
      update(p => completeLabTask(p, lab.id, task, lab.tasks.map(t => t.id), new Date()));
    }
  }

  return <section className="ab-bench" aria-labelledby="ab-heading">
    <div className="ab-controls">
      <h2 id="ab-heading" ref={controls} tabIndex={-1}>Checkout experiment</h2>
      <p>A shop tests three pages against one. It will decide at <strong>{number(TARGET)} visitors per version</strong>. To release B, count everyone, show a gain across the whole range and stay within the payment error limit.</p>
      {!setup && <CheckoutDesigns/>}
      {!setup ? <LabLaunch labId={lab.id} onRun={() => {
        configure(START);
        controls.current?.focus();
      }}/> : <>
        <div className="ab-row">
          <strong id="ab-count">Visitors per version</strong>
          <div className="ab-options" role="group" aria-labelledby="ab-count">
            {SIZES.map(size => <button key={size} type="button" className="btn" aria-pressed={setup.size === size}
              onClick={() => configure({ ...setup, size })}>{number(size)}</button>)}
          </div>
        </div>
        <div className="ab-faults">
          <label><input type="checkbox" checked={setup.drop} onChange={e => configure({ ...setup, drop: e.target.checked })}/> Drop some exits from B</label>
          <label><input type="checkbox" checked={setup.fault} onChange={e => configure({ ...setup, fault: e.target.checked })}/> Payment fault in B</label>
        </div>
        <p className="small muted">Change a setting to replay the same simulated shoppers. Clear a fault to see the repaired report.</p>
      </>}
    </div>
    {setup && report && <>
      <div aria-live="polite" aria-atomic="true" className="visually-hidden">
        {number(setup.size)} per version. Purchase rates A {percent(report.a.rate)}, B {percent(report.b.rate)}. {report.b.missing} missing from B.
        {report.interval ? ' Range ' + signed(report.interval.low) + ' to ' + signed(report.interval.high) + ' points.' : ' Range withheld.'}
        {' '}Payment error gap {signed(report.errorGap)} points.
      </div>
      <ReportCard report={report} size={setup.size}/>
      <div className="ab-decision">
        <h3 id="ab-decision">What should the team do?</h3>
        <div className="ab-choices" role="group" aria-labelledby="ab-decision">
          {choices.map(([value, label]) => <button key={value} type="button" className="btn" aria-pressed={value === choice}
            onClick={() => decide(value)}>{label}</button>)}
        </div>
        <div role="status" aria-atomic="true" data-testid="checkout-feedback">
          {choice && <p className={choice === report.decision ? 'ab-right' : 'ab-again'}>
            <strong>{choice === report.decision ? 'Good call. ' : 'Check again. '}</strong>
            {response(report, choice)}
            {choice === report.decision && !taskEvidence(setup, report, choice) && ' To earn task credit, use the settings in the task.'}
          </p>}
        </div>
        <p><strong>{done.length} of {lab.tasks.length} tasks complete. </strong>{nextTask?.detail ?? 'Explain how losing visits changed the rate without adding any orders.'}</p>
        <button className="btn btn--quiet" type="button" onClick={() => controls.current?.focus()}>Back to experiment settings ↑</button>
      </div>
    </>}
  </section>;
}

export default function CheckoutLab({ lab }: { lab: Lab }) {
  const done = useProgress().labs[lab.id]?.tasks ?? [];
  const [generation, reset] = useState(0);
  return <div className="checkout-lab" data-testid="checkout-experiment-lab">
    <Experiment key={generation} lab={lab} done={done}/>
    <details className="ab-method">
      <summary>How the shop calculates the evidence</summary>
      <p>The purchase rate is orders divided by recorded visitors. Subtract A’s rate from B’s rate. A rise from 20% to 23% is 3 percentage points. A log that loses visits only from non-buyers makes the second rate look better than it is.</p>
      <p>Each visitor can buy once, leave or have a payment failure. The simulation starts its random draws at seed 42 to replay the same independent shoppers. A payment fails with a 1% chance, rising to 4% for B under the fault. Among visitors without failures, the chances of purchasing are 20% for A and 24% for B. The tracking fault hides roughly a quarter of B’s exits without purchases or errors.</p>
      <p>For complete records we use an approximate 95% interval for the difference between two independent proportions. For each group, take its purchase fraction p and compute p × (1 − p) divided by group size. Add those two results. Multiply their combined square root by 1.96, then add and subtract that margin from the observed gap in fractions. Multiply by 100 for percentage points.</p>
      <p>Across many comparable fixed-size experiments, about 95% of intervals calculated this way should cover the true gap when the approximation holds. Early views are for learning. Choosing when to stop by repeatedly checking for a win can cause false alarms.</p>
      <p>This shop uses an observed error limit as a simple safety check, also called a guardrail. Passing it does not prove safety. In a real study, plan the sample size, investigate lost events and check uncertainty in harms before rolling out.</p>
      <a href="https://www.statsmodels.org/stable/generated/statsmodels.stats.proportion.confint_proportions_2indep.html" target="_blank" rel="noopener noreferrer">Statsmodels · Comparing two independent proportions with the Wald method</a>
    </details>
    <div className="lab__controls">
      <LabResetControls labId={lab.id} label="Reset the simulation" onReset={() => reset(n => n + 1)} hasProgress={done.length > 0}/>
    </div>
    <LabTasks lab={lab} done={done}/>
  </div>;
}
