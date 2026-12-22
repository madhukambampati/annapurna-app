import type { Experiment } from '../types';
import { frame, rate, sources } from './shared';

const driftRun = { mix: 60, change: 1, labels: 0, action: 0 };
export const drift: Experiment = {
  id: 'model-drift', sim: 32, title: 'Did the model change or did the world change?', minutes: 17, level: 'Advanced',
  concepts: ['ML lifecycle', 'Model drift', 'Data drift', 'Concept drift', 'Model monitoring', 'Online evaluation', 'Evaluation drift', 'Continuous improvement'],
  definition: 'Drift means a pattern changes over time. Data drift changes which inputs arrive. Concept drift changes the right prediction for similar inputs. Model monitoring checks how well the deployed system still works.',
  purpose: 'Separate a different mix of requests from a change in the rules that make an answer correct.',
  analogy: 'A delivery route can take longer because more orders go to distant areas or because the same roads now have a lower speed limit.',
  mechanics: [
    'A model predicts which orders need manual review. The original sample has 100 orders, 20 express. Its recorded accuracy is 95% on standard orders and 80% on express. Each cohort is a group of similar orders.',
    'Change the share of express orders. Even with unchanged group accuracy the overall rate can move. In the fictional policy change, extra express orders need review. The unchanged model now gets only 50% of express cases right.',
    'Online evaluation checks a sample from service against later confirmed labels. Without labels, a changed input mix is an investigation signal, not proof of lower accuracy. An old evaluation can drift away from live needs too.',
    'The lifecycle runs from collecting permitted examples to training, separate validation, controlled deployment and monitoring. Compare a fresh labelled holdout with old cases before promoting a replacement. Investigate data errors before retraining.',
  ],
  example: 'Out of 80 standard orders the model gets 76 right. Out of 20 express orders it gets 16 right. The combined score is 92/100. A larger express share can lower that score without either group getting worse.',
  mistake: 'Assuming the model weights changed. In this run the deployed version stays frozen until the replacement decision.',
  tradeoff: 'Verification can be delayed and biased toward disputed orders. Sample across groups. The scripted group scores illustrate a mechanism and provide no guarantee that retraining will help.',
  task: 'Keep the original rule and change the express mix. Then keep 20% express and change the rule. Withhold labels and decide which kind of drift you can still see.',
  repair: 'Collect current labels, compare each group and evaluate the revised candidate. Keep the working model if both groups already meet their minimums.',
  controls: [
    { key: 'mix', label: 'Express share of 100 orders', min: 20, max: 80, step: 20, unit: '%' },
    { key: 'change', label: 'Review policy', options: ['Original', 'Extra express reviews'] },
    { key: 'labels', label: 'Verified outcomes', options: ['Delayed', 'Available'] },
    { key: 'action', label: 'Decision to check', options: ['Keep M1', 'Validate candidate M2'] },
  ],
  initial: driftRun, broken: { ...driftRun, mix: 20, labels: 1 }, fixed: { ...driftRun, labels: 1, action: 1 },
  run(v) {
    const express = v.mix!;
    const standard = 100 - express;
    const m1 = v.change ? 50 : 80;
    // M2 learned the changed rule but loses accuracy under the original policy.
    const m2 = v.change ? 90 : 70;
    const chosen = v.action ? m2 : m1;
    const total = (accuracy: number) => (standard * 95 + express * accuracy) / 100;
    const visible = (n: number) => v.labels ? `${n}%` : 'Awaiting labels';
    const ok = !!v.labels && chosen >= 80;
    const result = !v.labels ? 'Hold. The mix is visible but correctness needs verified outcomes.'
      : ok ? 'Both groups meet the local minimum of 80%. Compare on a separate sample before rollout.'
        : 'Hold. Express accuracy misses the 80% requirement. Compare the model with the current rule.';
    return {
      ok, result,
      frames: [
        frame('Training record', 'Freeze the original model and test set.', 'Keep this baseline for comparison.', { Standard: '76 / 80', Express: '16 / 20', Overall: '92%' }),
        frame('Live sample', 'Count new orders by delivery type.', 'Monitor inputs while waiting for verified outcomes.', { Standard: standard, Express: express }, { bars: [{ label: 'Earlier express orders', value: 20, max: 100 }, { label: 'Current express orders', value: express, max: 100 }] }),
        frame('Reviewer', 'Join the sampled predictions to confirmed decisions.', 'Within-group change is hidden by a single average. Check for policy, labelling and data pipeline changes.', { Standard: visible(95), 'Express on M1': visible(m1), 'M1 overall': visible(total(m1)) }),
        frame('Model owner', v.action ? 'Check M2 against the same current cases.' : 'Check M1 against current labels.', result, { 'Minimum per group': '80%', 'Express score': visible(chosen), Overall: visible(total(chosen)) }, { tone: ok ? 'ok' : 'warn', bars: v.labels ? [{ label: 'Standard correct', value: standard * 95 / 100, max: standard }, { label: 'Express correct', value: express * chosen / 100, max: express }] : [] }),
      ],
      metrics: {
        'Data mix changed': express === 20 ? 'No' : 'Yes', 'M1 express change': !v.labels ? 'Unknown' : m1 === 80 ? 'None' : 'Down 30 points',
        'Current M1': visible(total(m1)), 'Selected score': visible(total(chosen)), Decision: ok ? 'Meets minimum' : 'Hold',
      },
      table: { headers: ['Group', 'Orders', 'Original M1', 'Current M1', 'Current M2'], rows: [
        ['Standard', standard, '95%', visible(95), visible(95)], ['Express', express, '80%', visible(m1), visible(m2)], ['All', 100, '92%', visible(total(m1)), visible(total(m2))],
      ] },
    };
  },
  questions: [
    { prompt: 'The mix changes, but the model stays at 95% and 80% in each group. Why can the overall score fall?', options: ['The model was retrained', 'The lower-scoring group is larger', 'Concept drift is proven'], answer: 1, feedback: ['The weights stayed fixed.', 'The overall score weights each group by its size.', 'The group scores alone cannot prove a changed relationship.'] },
    { prompt: 'Labels arrive a week later. What can you measure today?', options: ['Exact current accuracy', 'Which predictions were wrong', 'The mix of input types'], answer: 2, feedback: ['Correctness needs verified outcomes.', 'An input shift cannot label individual errors.', 'Count the order types before labels arrive.'] },
  ],
  interview: { prompt: 'A model score improves offline as live complaints rise. Where do you start?', answer: 'Compare the served version and traffic mix with the evaluation set. Review a current labelled sample by group. Check for stale definitions, training leakage and missing outcomes before retraining.', followUp: 'What if labels arrive only for rejected orders?' },
  sources: [sources.ml, sources.gov],
};

const rollout = { mode: 1, share: 10, flag: 1, defect: 1, metric: 0, response: 0 };
export const canary: Experiment = {
  id: 'canary', sim: 34, title: 'Roll out an assistant without risking every order', minutes: 18, level: 'Production',
  concepts: ['Model deployment', 'Feature flags', 'Canary deployments', 'Shadow testing', 'A/B testing', 'Rollback strategies', 'Production incident management', 'Online evaluation'],
  definition: 'A deployment makes a version available to serve requests. A canary exposes a small group first so a team can compare its outcomes with the stable version.',
  purpose: 'Catch a model returning successful network responses while sending support cases to the wrong queue.',
  analogy: 'Try a new dispatch rule in one district. Count packages that reached the right destination before expanding.',
  mechanics: [
    'A feature flag routes requests without a new deployment. Shadow testing copies selected inputs to an isolated candidate but suppresses its replies and writes. A canary serves a small share. An A/B test randomly assigns users to compare outcomes under a planned design.',
    'The replay has two windows of 1,000 fictional requests. The stable build misroutes 1 in 100. The candidate misroutes either 1 or 10 in 100. All return a normal network response. Use the observed business error rate, with at least 100 candidate requests and a 2% ceiling.',
    'On a breach, stop the candidate, pin the previous compatible model and prompt, confirm recovery, then repair already misrouted tickets. Turning a flag off cannot reverse earlier side effects.',
    'An incident owner records affected IDs, timeline and follow-up controls. Confirm the repaired version on saved cases before restarting small. The exercise validates an observed, healthy candidate with the outcome check and rollback protection armed.',
  ],
  example: 'With 10% traffic, the defective build mishandles 10 of its 100 requests. All 100 responses still look healthy to a network monitor.',
  mistake: 'Promoting a model from its response status alone. A completed request may deliver the wrong outcome.',
  tradeoff: 'Shadow traffic needs isolated tools, privacy review and spare capacity. A small canary may miss rare failures. This two-window example uses fixed counts and makes no statistical claim about A/B significance.',
  task: 'Compare shadow and canary exposure under the same defect. Switch to outcome monitoring. Observe how a rollback changes the second window and explain what still needs manual repair.',
  repair: 'Correct the routing rule, enable the feature for a sample, use business outcomes and arm automatic stop. Confirm the candidate meets the limit before widening exposure.',
  controls: [
    { key: 'mode', label: 'Deployment strategy', options: ['Shadow replay', 'Canary', 'A/B · fixed split in replay'] },
    { key: 'share', label: 'Candidate sample', min: 10, max: 50, step: 10, unit: '%' },
    { key: 'flag', label: 'Candidate flag', options: ['Off', 'On'] },
    { key: 'defect', label: 'Candidate', options: ['Repaired', 'Wrong queue defect'] },
    { key: 'metric', label: 'Compare against 2% limit', options: ['Network errors', 'Misrouted cases'] },
    { key: 'response', label: 'On breach', options: ['Keep running', 'Stop candidate'] },
  ],
  initial: rollout, broken: { ...rollout, share: 50 }, fixed: { ...rollout, defect: 0, metric: 1, response: 1 },
  run(v) {
    const sample = v.flag ? v.share! * 10 : 0;
    const exposed = v.mode ? sample : 0;
    const strategy = ['Shadow', 'Canary', 'A/B'][v.mode!]!;
    const policy = [
      'Copies are isolated. The stable service controls every customer reply.',
      'Route a small share to the candidate. Hold the share steady while checking for harm.',
      'Replay a fixed split representing random assignment by customer. Compare groups before declaring any winner.',
    ][v.mode!]!;
    const errors = sample * (v.defect ? 10 : 1) / 100;
    const alert = !!v.metric && errors > sample * 0.02;
    const stopped = !!(alert && v.response);
    const first = (1000 - exposed) / 100 + (v.mode ? errors : 0);
    const second = stopped ? 10 : first;
    const ok = !!(sample && !v.defect && v.metric && v.response);
    const result = !sample ? 'Candidate off. There is no release evidence.' : stopped ? 'Contained. Reconcile affected tickets and fix the candidate before retrying.'
      : alert ? 'Breach detected. The candidate is still running.' : ok ? 'Sample meets the limit with protection armed. Continue a guarded rollout.'
        : 'Hold. Verify actual routing outcomes, repair any defect and arm the stop rule.';
    return {
      ok, result,
      frames: [
        frame('Traffic flag', strategy + ' sample', policy, { Candidate: sample, 'Candidate served': exposed, 'Stable served': 1000 - exposed }),
        frame('Router', 'Compare received responses and correct routing.', 'A successful response can still send an order to the wrong team.', { 'Network errors': 0, 'Candidate mistakes': errors, 'Live mistakes': first }, { bars: [{ label: 'Stable mistakes per 100', value: 1, max: 100 }, { label: 'Candidate per 100', value: sample ? errors * 100 / sample : 0, max: 100 }].slice(0, sample ? 2 : 1) }),
        frame('Monitor', 'Check the selected signal.', 'Apply the threshold to candidate traffic, not the blended total.', { Signal: rate(v.metric ? errors : 0, sample), Limit: '2%', Alert: !sample ? 'No sample' : alert ? 'Yes' : 'No' }),
        frame('Stable comparison', 'Compare errors with the stable service.', v.mode === 2
          ? 'The group difference describes this sample. Check a planned sample size and statistical uncertainty before drawing a conclusion.'
          : v.mode === 1 ? 'Stop on harm before widening exposure.' : 'Assess routing quality offline before serving replies.', {
          'Stable error rate': '1%', 'Candidate error rate': rate(errors, sample),
          'Excess per 100': sample ? errors * 100 / sample - 1 : 'Unknown',
        }),
        frame('Incident owner', stopped ? 'Stop the candidate and verify the next window.' : 'Observe the next window.', result, { 'Second sample': stopped ? 0 : sample, 'Live mistakes before': first, 'Live mistakes after': second }, { tone: ok ? 'ok' : stopped ? 'warn' : 'error' }),
      ],
      metrics: { Strategy: strategy, 'Candidate error rate': rate(errors, sample), 'Customer requests served by candidate': exposed * (stopped ? 1 : 2), 'Live misroutes in both windows': first + second, 'Candidate stopped': stopped ? 'Yes' : 'No' },
      table: { headers: ['Window', 'Candidate attempts', 'Candidate served', 'All live misroutes'], rows: [[1, sample, exposed, first], [2, stopped ? 0 : sample, stopped ? 0 : exposed, second]] },
    };
  },
  questions: [
    { prompt: 'A shadow candidate misroutes ten cases. How many customer routes did it control?', options: ['Zero', 'Ten', 'One hundred'], answer: 0, feedback: ['It only scored isolated copies.', 'The shadow errors never controlled live tickets.', 'A sample size is different from served traffic.'] },
    { prompt: 'After rollback, customer tickets remain in the wrong queue. What next?', options: ['Ignore them', 'Reconcile affected tickets and verify recovery', 'Turn the defective version on again'], answer: 1, feedback: ['Earlier effects persist.', 'Repair historical effects separately from future routing.', 'Reintroducing the known defect risks more harm.'] },
  ],
  interview: { prompt: 'When would you choose a shadow test instead of a canary?', answer: 'Use an isolated shadow when even a small exposure is risky and recorded outcomes can score the candidate. A canary is still useful for genuine interactions once the offline checks, write guards and recovery plan pass.', followUp: 'Which actions must be disabled in a shadow replay?' },
  sources: [sources.release, sources.ml],
};
