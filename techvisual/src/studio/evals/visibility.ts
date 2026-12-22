import type { Experiment, Values } from '../types';
import { frame, rate, sources } from './shared';

const full = { passed: 100, failed: 0, skipped: 0, disabled: 0, never: 0, lost: 0, critical: 1, threshold: 100 };

/** Reserve mutually exclusive slots against a fixed manifest. A lost result
 * still has a runner receipt. We cannot guess whether it passed. */
export function reconcile(v: Values) {
  let slots = 100;
  function reserve(count: number) {
    const used = Math.min(slots, count);
    slots -= used;
    return used;
  }
  const disabled = reserve(v.disabled!);
  const skipped = reserve(v.skipped!);
  const untriggered = reserve(v.never!);
  const lost = reserve(v.lost!);
  const failed = reserve(v.failed!);
  const passed = reserve(v.passed!);
  const never = untriggered + slots;
  const verified = failed + passed;
  const executed = verified + lost;
  const missing = 100 - verified;
  const critical = Math.min(missing, v.critical!);
  const decision = !verified ? 'Not assessed' : critical || failed || lost || verified < v.threshold! ? 'Hold' : 'Eligible';
  return { disabled, skipped, never, lost, failed, passed, executed, verified, missing, critical, decision };
}

export const coverage: Experiment = {
  id: 'execution-coverage', sim: 18, title: 'Zero failures, forty missing results', minutes: 15, level: 'Beginner',
  concepts: ['Evaluation coverage', 'Expected vs executed checks', 'Missing telemetry', 'Critical missing checks', 'Evaluation dashboards'],
  definition: 'Execution coverage tells you how many planned checks actually ran. The pass rate tells you how many of those succeeded. They answer different questions.',
  purpose: 'Spot a falsely reassuring green dashboard before it approves a faulty release.',
  analogy: 'Sixty returned inspection sheets can all be clean while forty machines remain unchecked.',
  mechanics: [
    'Start with a manifest, the independent list of 100 expected check IDs. A disabled check is switched off. A skipped check was intentionally bypassed. A trigger is an event that should start a check. It can go missing entirely.',
    'Assign slots in control order from disabled through passed. Each slider requests up to its value from the remaining slots. Unfilled slots count as never triggered. The dashboard shows the actual allocation.',
    'A separate runner receipt proves a check ran. A lost report leaves its outcome unknown. Here, missing means no usable outcome. The pass rate range assumes all lost outcomes failed or all passed. No results means no release.',
    'Choose the minimum verified coverage. This fictional rule always holds on any known failure, lost result or critical gap. Allowing missing noncritical checks trades evidence for speed. Even full execution cannot prove all important behaviours were tested.',
  ],
  example: 'With 40 disabled and all other checks passing, 60/60 reports pass. Only 60/100 planned checks ran.',
  mistake: 'Using the reports that arrived as the list of checks that should have arrived hides silence.',
  tradeoff: 'Execution counts measure presence. Weak assertions can still pass every time. Compare against a known faulty example too.',
  task: 'Recreate 60 passes with no failures. Lower the threshold to 60 and compare zero versus one critical gap. Then disable all 100. Finally try 40 lost reports instead of 40 disabled.',
  repair: 'Restore disabled checks, fix triggers, rerun skipped work and reconcile the reports by check ID. Return to 100 verified passes.',
  controls: [
    ...['Disabled', 'Skipped', 'Never triggered', 'Lost reports', 'Failed', 'Passed'].map((label, i) => ({
      key: ['disabled', 'skipped', 'never', 'lost', 'failed', 'passed'][i]!, label: `${label} · up to`, min: 0, max: 100, unit: 'checks',
    })),
    { key: 'critical', label: 'Critical among missing · up to', min: 0, max: 100, unit: 'checks' },
    { key: 'threshold', label: 'Minimum verified coverage', min: 0, max: 100, unit: '%' },
  ],
  initial: { ...full, disabled: 40 }, broken: { ...full, never: 100 }, fixed: full,
  run(v) {
    const { disabled, skipped, never, lost, failed, passed, executed, verified, missing, critical, decision } = reconcile(v);
    const ok = decision === 'Eligible';
    const amongRuns = !lost || !verified ? rate(passed, verified) : `${rate(passed, executed)} to ${rate(passed + lost, executed)}`;
    const reasons = [!verified && 'no usable outcomes', failed && 'failed checks', lost && 'lost reports', critical && 'missing critical evidence', verified < v.threshold! && 'coverage below target'].filter(Boolean);
    const result = ok ? `Eligible under this rule. ${missing} missing noncritical results remain. Review residual risk before promotion.` : `Hold because of ${reasons.join(', ')}. Inspect the missing check IDs before relying on the score.`;
    return {
      ok, result,
      frames: [
        frame('Planner', 'Reserve 100 slots before any tests start.', 'A separate plan makes vanished work visible.', { Expected: 100, 'Verified target': `${v.threshold}%` }),
        frame('Scheduler', 'Account for checks that did not execute.', 'Disabled, bypassed and absent jobs need different repairs.', { Disabled: disabled, Skipped: skipped, 'Never triggered': never, 'Did not run': 100 - executed }),
        frame('Runner', 'Read the independent completion receipts.', 'Each receipt represents one distinct planned check.', { Executed: executed, 'Execution coverage': rate(executed, 100) }, { bars: [{ label: 'Executed', value: executed, max: 100 }, { label: 'Expected', value: 100, max: 100 }] }),
        frame('Reporter', 'Count only the results that arrived.', 'An outcome missing from the reporter stays unknown, even with a receipt.', { Passed: passed, Failed: failed, 'Lost reports': lost, 'Pass rate on reports': rate(passed, verified) }, { bars: [{ label: 'Passed', value: passed, max: 100 }, { label: 'Failed', value: failed, max: 100 }, { label: 'Missing', value: missing, max: 100 }] }),
        frame('Release lead', decision, result, { 'Critical missing': critical, 'Other missing': missing - critical, 'Usable results': verified }, { tone: ok ? 'ok' : 'error' }),
      ],
      metrics: {
        Expected: 100, Executed: executed, Passed: passed, Failed: failed, 'Execution coverage': rate(executed, 100), 'Pass rate among executed': amongRuns,
        'Missing results': missing, 'Critical missing': critical, 'Verified coverage': rate(verified, 100), Decision: decision,
      },
      table: { headers: ['Status', 'Checks', 'Next investigation'], rows: [
        ['Disabled', disabled, 'Owner and configuration'], ['Skipped', skipped, 'Skip condition'], ['Never triggered', never, 'Scheduler and event filter'],
        ['Lost result', lost, 'Delivery and storage'], ['Failed', failed, 'Assertion and product'], ['Passed', passed, 'Assertion quality'],
      ] },
    };
  },
  questions: [
    { prompt: '60 ran and 60 passed out of 100 planned. What is execution coverage?', options: ['60%', '100%', '0%'], answer: 0, feedback: ['Divide 60 executed by 100 planned.', 'All returned results passed. That is the pass rate.', 'Zero failures is a count of defects detected.'] },
    { prompt: '100 runner receipts, 99 passes and one lost report. What is known?', options: ['One check failed', '100 passed', 'All ran, one outcome is unknown'], answer: 2, feedback: ['A lost report could hide either outcome.', 'No success evidence exists for the lost result.', 'Recover the missing report or repeat that check safely.'] },
  ],
  interview: { prompt: 'Why is zero failures insufficient evidence of reliability?', answer: 'A broken trigger can suppress every failure. Reconcile unique results with the expected list, require critical assertions, and include a known defect to prove the detector can fail.', followUp: 'How would duplicate results affect a dashboard based only on counts?' },
  sources: [sources.monitor, sources.ci],
};

// Two batches of 50 deliberately repetitive controls exercise delivery as
// well as detection. These are known fixtures, not independent user samples.
export function controlBatch(v: Values) {
  const started = v.fault !== 1;
  const evaluated = started && v.fault !== 2;
  const visible = evaluated && v.fault !== 3;
  const detector = (count: number) => v.fault === 5 || (v.fault !== 4 && count > 1);
  const verdict = (n: number) => !evaluated ? 'No comparison' : detector(n) ? 'Alarm' : 'Quiet';
  const wrong = visible ? 50 * (+!detector(2) + +detector(1)) : 0;
  return { started, evaluated, visible, verdict, wrong };
}

const healthy = { fault: 0, witness: 1, insist: 1 };
export const silence: Experiment = {
  id: 'silent-failures', sim: 16, title: 'Is the checker awake?', minutes: 14, level: 'Intermediate',
  concepts: ['Silent failures', 'Positive and negative controls', 'Canary checks', 'Fault injection', 'Assertion execution', 'Trigger conditions', 'Broken monitoring'],
  definition: 'A silent failure is a problem that leaves no visible alarm. An assertion compares a result with a rule. Starting the program does not prove the comparison happened.',
  purpose: 'Distinguish a healthy service from a broken alarm by sending examples with known outcomes.',
  analogy: 'A smoke alarm needs a test signal. A quiet room alone tells you little about the battery.',
  mechanics: [
    'A canary here is a synthetic check sent on schedule. The first 50 positive controls each contain a duplicate receipt. The detector should raise an alarm. The other 50 are negative controls with one receipt each and should stay quiet.',
    'Inject one fault. The scheduler starts the checks, the runner compares receipt counts, and a reporter publishes the verdicts. A watchdog is a separate timer waiting for all 100 results before a deadline.',
    'Require both known outcomes and the independent deadline check. Missing evidence, a missed duplicate or a false alarm holds this test. Expected control alarms are kept separate from real product incidents.',
  ],
  example: 'An empty test loop can exit cleanly without checking either receipt. The watchdog expects 100 verdicts and alerts.',
  mistake: 'Treating a process exit code or a heartbeat as proof that the intended assertions ran.',
  tradeoff: 'A shared outage can also disable the watchdog. Keep its trigger and alert route independent. Repeating two patterns checks reporting and detection. It cannot exercise every business rule.',
  task: 'Disable the comparisons and turn off the watchdog. Compare the job status with the evidence. Try a detector that never raises an alarm, even on two receipts.',
  repair: 'Restore the event, comparisons, reporting and detector. Enable a separate watchdog and require both controls before approving.',
  controls: [
    { key: 'fault', label: 'Inject a fault', options: ['Healthy', 'Trigger missing', 'Assertions bypassed', 'Reports dropped', 'Detector always quiet', 'Detector always alarms'] },
    { key: 'witness', label: 'Independent watchdog', options: ['Off', 'On'] },
    { key: 'insist', label: 'Dashboard policy', options: ['Reported failures only', 'Require both controls'] },
  ],
  initial: { fault: 2, witness: 0, insist: 0 }, broken: { fault: 4, witness: 1, insist: 1 }, fixed: healthy,
  run(v) {
    const { started, evaluated, visible, verdict, wrong } = controlBatch(v);
    const alert = v.witness && !visible;
    const green = !wrong && !alert && (!v.insist || visible);
    const ok = !!(green && visible && v.witness && v.insist);
    const reason = ['Both controls behave as expected.', 'No job started. Check the event filter.', 'The job ran without comparing values.', 'Comparisons ran but their reports disappeared.', 'The known duplicate escaped detection.', 'A valid receipt triggered a false alarm.'][v.fault!]!;
    return {
      ok, result: `${reason} ${ok ? 'Both protection rules are enabled.' : 'Require both controls and check the watchdog before trusting the dashboard.'}`,
      frames: [
        frame('Scheduler', 'Send 50 duplicate and 50 clean receipt sets.', 'These fictional examples have known answers.', { Planned: 100, Started: started ? 100 : 0 }),
        ...[2, 1].map(n => frame(n === 2 ? 'Positive control' : 'Negative control', `Inspect 50 cases with ${n} receipt${n === 2 ? 's' : ''} each.`, 'An alarm is correct only when a receipt is duplicated.', { Expected: n === 2 ? 'Alarm' : 'Quiet', Observed: verdict(n) })),
        frame('Reporter', 'Check whether each assertion produced a visible verdict.', reason, { Assertions: evaluated ? 100 : 0, Delivered: visible ? 100 : 0, 'Wrong verdicts reported': wrong }),
        frame('Watchdog', 'The reporting deadline arrives.', 'A silent runner cannot report its own absence.', { Watchdog: !v.witness ? 'Off' : alert ? 'Alert' : 'Reports received', Dashboard: green ? 'Green' : 'Hold' }, { tone: ok ? 'ok' : 'error' }),
      ],
      metrics: { 'Dashboard says': green ? 'Green' : 'Hold', 'Expected verdicts': 100, 'Visible verdicts': visible ? 100 : 0, 'Reported failures': wrong, 'Trust check': ok ? 'Ready' : 'Hold' },
    };
  },
  questions: [
    { prompt: 'The process exited cleanly but made no comparisons. What proves a problem?', options: ['No customer complaints', 'Zero assertions against 100 planned', 'Fast runtime alone'], answer: 1, feedback: ['Customers may not detect it.', 'The independent manifest exposes missing work.', 'Caching or faster hardware could explain speed.'] },
    { prompt: 'The known duplicate does not alarm. What failed?', options: ['Positive control', 'Negative control', 'A real customer payment'], answer: 0, feedback: ['The seeded fault should be detected.', 'A clean receipt is the negative control.', 'The test inputs are synthetic.'] },
  ],
  interview: { prompt: 'What happens when an evaluation never runs?', answer: 'No conclusion follows about the product. Alert from an independent deadline, block promotion, inspect the trigger and rerun against the original build.', followUp: 'What if the monitor shares the same scheduler?' },
  sources: [sources.monitor, sources.ci],
};
