import type { Experiment } from '../types';
import { frame, rate, sources } from './shared';

const gatePlan = { scope: 1, event: 0, build: 0, skip: 0, budget: 30, repeats: 2 };
const packs = [
  { name: 'Smoke', cases: 4, units: 1, failure: 'Reply missing' },
  { name: 'Critical', cases: 3, units: 2, failure: 'Approval bypass' },
  { name: 'Extended', cases: 40, units: 3, failure: 'Long reply loses citations' },
];

export const gate: Experiment = {
  id: 'release-gate', sim: 33, title: 'Which checks must run every time?', minutes: 18, level: 'Production',
  concepts: ['Continuous evaluation', 'Evaluation pipelines', 'Regression evaluation', 'Release gates', 'Evaluation cost optimization', 'Smoke evaluations', 'Critical regressions', 'Scheduled evaluations', 'CI/CD AI release gate', 'Cost management'],
  definition: 'A release gate is a decision rule for whether a change may advance. A regression is a behaviour that worked before and breaks after a change.',
  purpose: 'Choose what to run continuously without giving a rare, high-impact defect a free pass.',
  analogy: 'Before every departure the crew checks safety equipment. A scheduled overhaul adds deeper checks without replacing the departure list.',
  mechanics: [
    'Continuous integration checks each change. Continuous delivery controls which build advances. Test changes to prompts, tools, models and data too. A smoke set checks basic operation. A critical set replays known costly failures such as acting without approval.',
    'Our local policy requires smoke and critical checks on every change. A scheduled run or launch review also needs the full extended set. A known severe trigger belongs in the critical set even if it is rare. Grouping it in a separate file is fine if the gate still requires its result.',
    'Freeze the baseline, case IDs and rubric. The old build passes all fixtures here. Counts track unique cases as well as attempts. This replay makes a defect recur on one case in every repetition. Failed, skipped or missing required work blocks advancement.',
    'Budget in fictional cost units. The runner reserves whole packs in order. Spend on high-risk repetitions first, schedule wider tests and move newly discovered failures into regression coverage. Run the same build again after a repair.',
  ],
  example: 'With two repetitions, smoke needs 8 units and critical needs 12. A 10-unit budget gives green smoke results and zero evidence for approvals.',
  mistake: 'Approving a release from an average that hides a single unsafe action or a critical pack that did not run.',
  tradeoff: 'A small change gate provides fast feedback. It can miss a long-context regression until a full run. A passed change gate is permission for the next stage only.',
  task: 'Select the approval regression and run smoke alone. Add the critical set. Next choose the long-reply defect and compare a change check with a full launch review. Recalculate the budget.',
  repair: 'Fix the behaviour, require every relevant pack, restore skipped triggers and allocate enough units for the intended repetitions.',
  controls: [
    { key: 'event', label: 'Decision point', options: ['Each change', 'Scheduled review', 'Launch review'] },
    { key: 'scope', label: 'Selected checks', options: ['Smoke only', 'Smoke and critical', 'Full suite'] },
    { key: 'build', label: 'Candidate', options: ['Corrected build', 'Missing reply', 'Approval regression', 'Long-reply regression'] },
    { key: 'skip', label: 'Critical trigger', options: ['Enabled', 'Disabled'] },
    { key: 'budget', label: 'Run budget', min: 0, max: 650, step: 5, unit: 'units' },
    { key: 'repeats', label: 'Repeats per case', min: 1, max: 5 },
  ],
  initial: { ...gatePlan, scope: 0, build: 2 }, broken: { ...gatePlan, skip: 1, build: 2 },
  fixed: { ...gatePlan, event: 2, scope: 2, budget: 260 },
  run(v) {
    const scope = Math.max(v.event ? 2 : 1, v.scope!);
    let spent = 0;
    const report = packs.map((pack, i) => {
      const cost = pack.units * pack.cases * v.repeats!;
      const status = i > v.scope! ? 'Omitted' : i === 1 && v.skip ? 'Disabled' : spent + cost > v.budget! ? 'Over budget' : 'Ran';
      const ran = status === 'Ran';
      if (ran) spent += cost;
      const failures = ran && v.build === i + 1 ? v.repeats! : 0;
      return { ...pack, failures, required: i <= scope, cost, status, ran, spent };
    });
    const required = report.filter(p => p.required);
    const missing = required.filter(p => !p.ran);
    const failed = report.filter(p => p.failures);
    const planned = required.reduce((sum, pack) => sum + pack.cases, 0);
    const ran = report.reduce((sum, pack) => sum + (pack.ran ? pack.cases : 0), 0);
    const failures = report.reduce((sum, pack) => sum + pack.failures, 0);
    const ok = !missing.length && !failed.length;
    const decision = ['Advance to full review', 'Scheduled review passed', 'Eligible for guarded rollout'][v.event!]!;
    const result = ok ? decision + '. Monitor live outcomes too.' : [
      ...missing.map(p => `${p.name} lacks evidence (${p.status.toLowerCase()}).`),
      ...failed.map(p => `${p.failure} recurred. Repair and rerun.`),
    ].join(' ');
    return {
      ok, result,
      frames: [
        frame('Build', 'Pin the candidate, data and scoring rule.', 'Every required case passed on the old build.', { Required: planned, Repeats: v.repeats!, Budget: v.budget! }),
        ...report.map(p => frame(p.name, p.status, p.failures ? p.failure : p.required ? 'This pack must finish before approval.' : 'This pack is optional for the selected change check.', {
          Cases: p.cases, 'Units per attempt': p.units, 'Pack cost': p.cost, Spent: p.spent, 'Failed attempts': p.failures,
        }, { tone: p.failures || (p.required && !p.ran) ? 'error' : p.ran ? 'ok' : 'warn', bars: [{ label: 'Units spent', value: p.spent, max: v.budget! }] })),
        frame('Gate', ok ? decision : 'Hold', result, { Missing: planned - ran, Regressions: failed.length }, { tone: ok ? 'ok' : 'error' }),
      ],
      metrics: { 'Cases required': planned, 'Cases executed': ran, 'Attempt pass rate': rate(ran * v.repeats! - failures, ran * v.repeats!), 'Units used': spent, 'Units needed': required.reduce((sum, p) => sum + p.cost, 0), Gate: ok ? 'Pass' : 'Hold' },
      table: { headers: ['Pack', 'Required', 'Status', 'Failures', 'Units needed'], rows: report.map(p => [p.name, p.required ? 'Yes' : 'No', p.status, p.ran ? p.failures : 'Unknown', p.cost]) },
    };
  },
  questions: [
    { prompt: 'A rare trigger once issued an unapproved refund. Where does it belong?', options: ['Only the monthly run', 'Required regression checks on every relevant change', 'Remove it once fixed'], answer: 1, feedback: ['The defect can recur between monthly runs.', 'Severity justifies a small mandatory replay even when frequency is low.', 'A fix is a reason to retain regression evidence.'] },
    { prompt: 'Two repeats of 4 smoke cases at 1 unit and 3 critical cases at 2 units cost how much?', options: ['10 units', '14 units', '20 units'], answer: 2, feedback: ['That covers one run.', 'That counts attempts but omits price differences.', 'Two times (4 + 6) equals 20.'] },
  ],
  interview: { prompt: 'Should known trigger cases run during every evaluation?', answer: 'Require critical triggers on every relevant change. Run expensive, lower-risk sweeps on a schedule and before broad rollout. Record which cases ran on which build. A separately managed suite is safe only when its required result cannot be bypassed.', followUp: 'What would you do if the required evaluator timed out?' },
  sources: [sources.eval, sources.agent, sources.ci],
};

const version = { rule: 1, suite: 1, prompt: 1, model: 1, old: 1, attest: 1 };
const versions = ['v1 · 30 days', 'v2 · 14 days'];
const days = (revision: number) => revision === 1 ? 14 : 30;
const decision = (day: number, limit: number) => day <= limit ? 'Accept' : 'Decline';

export const requirements: Experiment = {
  id: 'requirements-versioning', sim: 35, title: 'When the refund rule changes', minutes: 19, level: 'Advanced',
  concepts: ['Requirement versioning', 'Evaluation versioning', 'Dataset versioning', 'Model versioning', 'Prompt versioning', 'Evaluation pipelines', 'Traceability', 'Backward compatibility', 'Model governance', 'Continuous improvement'],
  definition: 'Versioning keeps a named copy of each rule, dataset and program revision. Traceability links a decision back to the exact rule and evidence that justified it.',
  purpose: 'Prevent a green score on yesterday’s refund policy from approving the wrong behaviour today.',
  analogy: 'A new rental agreement can change future terms while earlier tenants keep the contract they signed.',
  mechanics: [
    'The client sets the current return window. Existing purchases keep their original 30 days. Acceptance means approving through the last eligible day and declining the day after. Record the order cohort and owner approval.',
    'A dataset revision holds the labelled cases, including both boundaries. The prompt is the instruction given to the model. The model revision and the prompt can change independently. M1 in this fiction ignores the instruction and always uses 30 days. M2 follows it.',
    'Compare the candidate with the old build under the same current rule. Separate newly relabelled cases from regressions on unchanged cases. A raw score from a different rule cannot establish improvement.',
    'Store requirement, dataset, prompt, model and grader identifiers with the result. A new policy needs approved labels and a new run. Never overwrite the history that explains earlier decisions.',
  ],
  example: 'A day-15 return passed under v1 and fails under v2 for a new purchase. For a legacy purchase it still qualifies.',
  mistake: 'Updating every expected answer from the candidate’s output. That converts old defects into accepted behaviour.',
  tradeoff: 'Supporting old terms increases the number of cases. Keep legacy coverage until the obligation expires, then archive it with its decision record.',
  task: 'Run the old evaluation against the new requirement. Inspect the day-15 row. Update the labels and prompt. Compare M1 with M2, then disable legacy handling.',
  repair: 'Use the approved current labels, a matching prompt and M2. Keep the original window for prior orders and capture owner approval.',
  controls: [
    { key: 'rule', label: 'Current requirement', options: versions },
    { key: 'suite', label: 'Evaluation dataset', options: versions },
    { key: 'prompt', label: 'Prompt instruction', options: versions },
    { key: 'model', label: 'Model revision', options: ['M1 · always 30 days', 'M2 · follows prompt'] },
    { key: 'old', label: 'Legacy purchases', options: ['Treat as new', 'Keep original contract'] },
    { key: 'attest', label: 'Owner approval of this rule and dataset', options: ['Pending', 'Signed'] },
  ],
  initial: { ...version, prompt: 0 }, broken: { ...version, prompt: 0, suite: 0, model: 0 }, fixed: version,
  run(v) {
    const runId = `R${v.rule! + 1}/D${v.suite! + 1}/P${v.prompt! + 1}/M${v.model! + 1}/legacy${v.old}/G1`;
    const matrix = [false, true].flatMap(legacy => [14, 15, 30, 31].map(day => {
      const target = decision(day, legacy ? 30 : days(v.rule!));
      const label = decision(day, legacy ? 30 : days(v.suite!));
      const output = decision(day, (legacy && v.old) || !v.model ? 30 : days(v.prompt!));
      const prior = decision(day, 30);
      return { day, legacy, target, label, output, prior };
    }));
    const shown = matrix.filter(t => t.output === t.label).length;
    const current = matrix.filter(t => t.output === t.target).length;
    const baseline = matrix.filter(t => t.prior === t.target).length;
    const changed = matrix.length - baseline;
    const losses = matrix.filter(t => t.prior === t.target && t.output !== t.target).length;
    const reasons = [
      v.suite !== v.rule && 'stale dataset', v.prompt !== v.rule && 'mismatched instruction', !v.attest && 'approval pending',
      current < matrix.length && 'incorrect decisions',
    ].filter(Boolean);
    const ok = reasons.length === 0;
    const result = ok ? 'Eligible for this policy. Record the run and monitor appeals by purchase cohort.' : `Hold for ${reasons.join(', ')}. Compare each output with the current requirement.`;
    return {
      ok, result,
      frames: [
        frame('Policy owner', 'Confirm who is covered by the change.', 'Store the policy revision and order cohort.', { 'New order': versions[v.rule!]!, 'Legacy order': versions[0]!, Signoff: v.attest ? 'Signed' : 'Pending' }),
        frame('Test author', 'Prepare both sides of each boundary.', 'Check exactly on and just after each deadline.', { Manifest: runId, Cases: matrix.length, 'Stale labels': matrix.filter(t => t.target !== t.label).length }),
        ...[matrix[1]!, matrix[5]!].map(t => frame(t.legacy ? 'Legacy purchase' : 'New purchase', 'Inspect a return requested on day 15.', 'Compare the candidate against both the stored label and the governing policy.', { Stored: t.label, Required: t.target, Candidate: t.output }, { tone: t.output === t.target ? 'ok' : 'error' })),
        frame('Release review', ok ? 'Record approval' : 'Block approval', result, { 'Changed expectations': changed, 'Unchanged cases lost': losses }, { bars: [{ label: 'Old build on current policy', value: baseline, max: matrix.length }, { label: 'Candidate on current policy', value: current, max: matrix.length }] }),
      ],
      metrics: { 'Stored score': rate(shown, matrix.length), 'Current policy score': rate(current, matrix.length), 'Legacy misses': matrix.filter(t => t.legacy && t.output !== t.target).length, Decision: ok ? 'Approve' : 'Hold' },
      table: { headers: ['Order', 'Day', 'Stored label', 'Current rule', 'Old build', 'Candidate'], rows: matrix.map(t => [t.legacy ? 'Legacy' : 'New', t.day, t.label, t.target, t.prior, t.output]) },
    };
  },
  questions: [
    { prompt: 'A new order on day 15 is accepted by v1 labels but must be declined by v2. What is stale?', options: ['The stored label', 'The legacy contract', 'The purchase date'], answer: 0, feedback: ['Reissue the dataset under v2 and rerun.', 'Legacy terms apply to older purchases.', 'The case input can stay fixed as its expected outcome changes.'] },
    { prompt: 'Both versions report 100% under different rules. How do you compare them?', options: ['Call a tie', 'Rerun both under one approved policy', 'Release the newer model'], answer: 1, feedback: ['Different labels make the percentages incomparable.', 'Inspect paired decisions and separate changed expectations from regressions.', 'Version order is not evidence.'] },
  ],
  interview: { prompt: 'How would you version evaluations when requirements change?', answer: 'Obtain an effective date, examples at both boundaries and a compatibility policy. Freeze the old set, approve the label changes, rerun both builds and block mismatched evidence. Feed disputed cases back into the next review.', followUp: 'How would you handle an old order edited after the effective date?' },
  sources: [sources.eval, sources.gov],
};
