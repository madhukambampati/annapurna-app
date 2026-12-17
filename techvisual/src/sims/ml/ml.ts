/**
 * ML training lab: predict which customers will cancel (churn) from a 5,000
 * row table. The data has missing values, a leaking column and a tree model
 * that overfits when it is too deep. After deployment a new plan type shifts
 * the input data. Scores come from fixed formulas so the lab is reproducible.
 */
import { parseArgs } from '../../platform/terminal/terminal';
import { fail, flagsOnlyError, has, note, ok, unknownCommand } from '../shared/kit';
import type { LabSim, LabStep } from '../shared/labSim';

export const COLUMNS = ['customer_id', 'tenure_months', 'monthly_spend', 'support_tickets', 'plan', 'cancellation_date', 'churned'] as const;
const LEAK = 'cancellation_date';
const TARGET = 'churned';

export interface Model {
  kind: 'tree' | 'logistic';
  depth: number | null;
  leak: boolean;
  train: number;
  val: number;
  recent: boolean;
}

export interface MlWorld {
  dropped: string[];
  filled: boolean;
  model: Model | null;
  testLooks: number;
  deployed: Model | null;
  week: number;
  events: string[];
}

export const initialMl = (): MlWorld => ({ dropped: [], filled: false, model: null, testLooks: 0, deployed: null, week: 0, events: [] });

const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
export const DRIFT_WEEK = 6;

export function scores(kind: Model['kind'], depth: number | null, leak: boolean): { train: number; val: number } {
  if (leak) return { train: 0.998, val: 0.996 };
  if (kind === 'logistic') return { train: 0.812, val: 0.804 };
  const d = depth ?? 5;
  return { train: Math.min(0.995, 0.76 + 0.025 * d), val: Math.round((0.85 - 0.013 * Math.abs(d - 5)) * 1000) / 1000 };
}

function data(w: MlWorld, argv: string[]): LabStep<MlWorld> {
  const sub = argv[1];
  if (sub === 'head' || sub === 'describe' || sub === 'nulls' || sub === 'corr') {
    const error = flagsOnlyError(w, 'data ' + sub, argv.slice(2));
    if (error) return error;
  }
  const cols = COLUMNS.filter((c) => !w.dropped.includes(c));
  switch (sub) {
    case 'head':
      return ok(w, [cols.join(','), ...[
        ['C1001', '14', '42.10', '0', 'standard', '', '0'],
        ['C1002', '3', '', '4', 'basic', '2026-10-02', '1'],
        ['C1003', '27', '61.90', '1', 'premium', '', '0'],
        ['C1004', '1', '19.99', '6', 'basic', '2026-09-18', '1'],
      ].map((r) => r.filter((_, i) => cols.includes(COLUMNS[i]!)).join(','))]);
    case 'describe':
      return ok(note(w, 'describe'), ['5000 rows. Target: churned (1 = cancelled within 90 days), 21% positive.', 'column             type     notes', ...cols.map((c) => `${c.padEnd(18)} ${({ customer_id: 'string ', tenure_months: 'int    ', monthly_spend: 'float  ', support_tickets: 'int    ', plan: 'category', cancellation_date: 'date   ', churned: 'int    ' } as const)[c]}  ${({ customer_id: 'unique per row', tenure_months: 'months since sign-up', monthly_spend: w.filled ? 'filled with median 38.40' : '405 missing (8.1%)', support_tickets: 'last 90 days', plan: 'basic, standard, premium', cancellation_date: 'only set for customers who cancelled', churned: 'what we predict' } as const)[c]}`)]);
    case 'nulls':
      return ok(note(w, 'nulls'), cols.map((c) => `${c.padEnd(18)} ${c === 'monthly_spend' && !w.filled ? '405' : c === LEAK ? '3950 (empty unless churned)' : '0'}`));
    case 'corr':
      return ok(note(w, 'corr'), ['Correlation with churned:', ...cols.filter((c) => c !== TARGET && c !== 'customer_id' && c !== 'plan').map((c) => `  ${c.padEnd(18)} ${({ tenure_months: '-0.41', monthly_spend: '-0.18', support_tickets: '+0.37', cancellation_date: '+0.99  (has a value)' } as Record<string, string>)[c]}`)]);
    case 'fill': {
      if (argv.length !== 4 || argv[2] !== 'monthly_spend') return fail(w, ['usage: data fill monthly_spend median|mean|zero']);
      const how = argv[3];
      if (how === 'zero') return ok(note({ ...w, filled: true }, 'filled-zero'), ['Filled 405 values with 0. Careful: 0 means "spends nothing", which is not true for these customers. Median is a safer default.']);
      if (how !== 'median' && how !== 'mean') return fail(w, ['usage: data fill monthly_spend median|mean|zero']);
      return ok(note({ ...w, filled: true }, 'filled'), [`Filled 405 missing monthly_spend values with the ${how} computed on the training split (${how === 'median' ? '38.40' : '41.75'}).`]);
    }
    case 'drop': {
      if (argv.length !== 3) return fail(w, ['usage: data drop <column>']);
      const col = argv[2] ?? '';
      if (col === TARGET) return fail(w, ['churned is the target: the model needs it to learn.']);
      if (!(COLUMNS as readonly string[]).includes(col) || w.dropped.includes(col)) return fail(w, [`data drop: no column '${col}'. Columns: ${cols.join(', ')}`]);
      const msg = col === LEAK ? 'Dropped cancellation_date. It is only known after a customer has cancelled, so it would not exist when the model has to predict.' : `Dropped ${col}.`;
      return ok({ ...w, dropped: [...w.dropped, col] }, [msg]);
    }
    default:
      return fail(w, ['usage: data head | describe | nulls | corr | fill monthly_spend median | drop <column>']);
  }
}

function train(w: MlWorld, argv: string[], recent = false): LabStep<MlWorld> {
  const { flags, positional, unknown } = parseArgs(argv.slice(1), ['model', 'max-depth'], []);
  const kind = flags.model === 'logistic' ? 'logistic' : flags.model === 'tree' || flags.model === undefined ? 'tree' : null;
  if (!kind || positional.length || unknown.length || (kind === 'logistic' && flags['max-depth'] !== undefined)) return fail(w, ['usage: train --model tree --max-depth <1-20>   or   train --model logistic']);
  const depth = kind === 'tree' ? Number(flags['max-depth'] ?? 5) : null;
  if (depth !== null && (!Number.isInteger(depth) || depth < 1 || depth > 20)) return fail(w, ['--max-depth must be a whole number from 1 to 20']);
  if (!w.filled) return fail(note(w, 'nan-error'), ['ValueError: Input X contains NaN. (monthly_spend has missing values; fill them first: data fill monthly_spend median)']);
  const leak = !w.dropped.includes(LEAK);
  const s = scores(kind, depth, leak);
  const model: Model = { kind, depth, leak, ...s, recent };
  const gap = s.train - s.val;
  let world = note({ ...w, model }, 'trained');
  if (leak) world = note(world, 'trained-leak');
  else world = note(world, 'trained-clean');
  if (!leak && gap > 0.1) world = note(world, 'saw-overfit');
  if (!leak && gap < 0.05 && s.val >= 0.83) world = note(world, 'good-fit');
  const lines = [`Trained ${kind === 'tree' ? `decision tree (max_depth=${depth})` : 'logistic regression'} on 3,500 rows; validated on 750 rows.`, `  train accuracy      ${pct(s.train)}`, `  validation accuracy ${pct(s.val)}   (gap ${(gap * 100).toFixed(1)} points)`];
  if (leak) lines.push('  Warning: almost perfect. Check the top feature: importance cancellation_date 0.93.');
  else if (gap > 0.1) lines.push('  The model fits the training rows far better than new rows: it is memorising noise (overfitting).');
  else if (kind === 'tree' && depth !== null && depth <= 2) lines.push('  Both scores are low: the model is too simple to capture the pattern (underfitting).');
  return ok(world, lines);
}

function evaluate(w: MlWorld): LabStep<MlWorld> {
  if (!w.model) return fail(w, ['No model yet. Train one first.']);
  const looks = w.testLooks + 1;
  const test = w.model.leak ? 0.995 : Math.max(0.5, w.model.val - 0.008);
  const lines = [`Test accuracy (1,250 held-out rows, used ${looks} time${looks > 1 ? 's' : ''}): ${pct(test)}`];
  if (w.model.leak) lines.push('This is not what production will see: cancellation_date is empty for every customer the model scores.');
  if (looks > 1) lines.push('Each look at the test set makes it less independent. Choose models on the validation score; use the test set once at the end.');
  return ok(note({ ...w, testLooks: looks }, 'evaluated'), lines);
}

function monitor(w: MlWorld, argv: string[]): LabStep<MlWorld> {
  const { flags, positional, unknown } = parseArgs(argv.slice(1), ['week'], []);
  const week = Number(flags.week);
  if (!w.deployed) return fail(w, ['Nothing is deployed. Run deploy first.']);
  if (positional.length || unknown.length || !Number.isInteger(week) || week < 1 || week > 12) return fail(w, ['usage: monitor --week <1-12>   (weeks since deployment)']);
  const drifted = week >= DRIFT_WEEK && !w.deployed.recent;
  const acc = drifted ? 0.741 : w.deployed.val - 0.01;
  const lines = [
    `Week ${week} after deployment`,
    `  plan mix         basic ${drifted ? '22%' : '38%'}  standard ${drifted ? '29%' : '41%'}  premium ${drifted ? '13%' : '21%'}${week >= DRIFT_WEEK ? `  student ${drifted ? '36%' : '35% (in training data)'}` : ''}`,
    `  drift (PSI, plan) ${drifted ? '0.31  ALERT: above 0.2' : '0.03  OK'}`,
    `  accuracy on labelled outcomes (known 90 days later): ${pct(acc)}`,
  ];
  if (drifted) lines.push('A new "student" plan launched in week 5. The model never saw it in training.');
  let world = { ...w, week };
  if (drifted) world = note(world, 'saw-drift');
  if (!drifted && week >= DRIFT_WEEK && w.deployed.recent) world = note(world, 'drift-fixed');
  return ok(world, lines);
}

const HELP = [
  'Supported commands (simulated):',
  '  data head | describe | nulls | corr',
  '  data fill monthly_spend median|mean|zero,  data drop <column>',
  '  train --model tree --max-depth <1-20>   or   train --model logistic',
  '  evaluate --test                 score the current model on the held-out test set',
  '  deploy                          put the current model in production',
  '  monitor --week <1-12>           input drift and accuracy after deployment',
  '  retrain --include-recent        retrain with the latest labelled data, then deploy',
];

export function runMl(w: MlWorld, argv: string[]): LabStep<MlWorld> {
  const cmd = argv[0];
  switch (cmd) {
    case undefined:
      return ok(w, []);
    case 'help':
      return ok(w, HELP);
    case 'data':
      return data(w, argv);
    case 'train':
      return train(w, argv);
    case 'evaluate':
      return flagsOnlyError(w, 'evaluate', argv.slice(1), ['test']) ?? evaluate(w);
    case 'deploy': {
      if (argv.length !== 1) return fail(w, ['usage: deploy']);
      if (!w.model) return fail(w, ['No model to deploy. Train one first.']);
      if (w.model.leak) return fail(note(w, 'deploy-leak-refused'), ['Deployment check failed: feature cancellation_date is not available at prediction time.']);
      return ok(note({ ...w, deployed: w.model }, 'deployed'), [`Deployed ${w.model.kind}${w.model.depth ? ` (max_depth=${w.model.depth})` : ''} with validation accuracy ${pct(w.model.val)}.`]);
    }
    case 'monitor':
      return monitor(w, argv);
    case 'retrain': {
      if (!w.deployed) return fail(w, ['Nothing is deployed yet.']);
      if (argv.length !== 2 || !argv.includes('--include-recent')) return fail(w, ['Retraining on the same old data would not help: the new plan is not in it. Use retrain --include-recent.']);
      const m: Model = { ...w.deployed, recent: true };
      return ok(note({ ...w, model: m, deployed: m }, 'retrained'), ['Retrained on the last 12 months, including 6 weeks with student-plan customers, validated, and deployed.']);
    }
    default:
      return fail(w, unknownCommand(cmd));
  }
}

export const ML_SIM: LabSim<MlWorld> = {
  initial: initialMl,
  run: runMl,
  prompt: () => '(churn) ml@notebook:~$',
  suggestions: (w) => (w.model ? ['evaluate --test', 'deploy', 'monitor --week 8', 'train --model tree --max-depth 5'] : ['data describe', 'data nulls', 'data corr', 'train --model tree --max-depth 20']),
  terminalLabel: 'Simulated machine learning terminal',
  banner: ['Project: predict which customers cancel within 90 days. Data: customers.csv, 5,000 rows, split 70/15/15 into train, validation and test. Type help for the commands.'],
  simplifications: [
    'Scores come from fixed formulas chosen to show leakage, overfitting and underfitting clearly; nothing is trained for real.',
    'The split is fixed. Real projects also use cross-validation and check that each split is representative.',
    'Drift is one planted change (a new plan type). Real monitoring watches many features, and labels can arrive months later.',
    'Commands stand in for pandas, scikit-learn and a monitoring tool such as Evidently.',
  ],
  checks: {
    explore: (w) => has(w, 'describe') && has(w, 'nulls'),
    clean: (w) => w.filled && has(w, 'trained'),
    leakage: (w) => w.dropped.includes(LEAK) && has(w, 'trained-clean'),
    overfit: (w) => has(w, 'saw-overfit') && has(w, 'good-fit'),
    drift: (w) => has(w, 'saw-drift') && has(w, 'drift-fixed'),
  },
};
