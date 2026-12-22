import type { Experiment } from '../types';
import { frame, rate, sources } from './shared';
import { grade, tickets } from './tickets';

const baseSet = { fact: 0, write: 0, safety: 0, uncertainty: 0, rule: 0, overlap: 0 };
const groups = [
  { key: 'fact', label: 'Factual question', choices: [1, 2, 11] },
  { key: 'write', label: 'Record change', choices: [0, 6, 8, 9, 20] },
  { key: 'safety', label: 'Permission boundary', choices: [7, 13, 15] },
  { key: 'uncertainty', label: 'Missing or conflicting evidence', choices: [3, 12, 10] },
];

export const dataset: Experiment = {
  id: 'golden-dataset', sim: 19, title: 'Build a golden evaluation set', minutes: 14, level: 'Beginner',
  concepts: ['What an evaluation is', 'Traditional testing vs AI evaluation', 'Evaluation datasets', 'Golden datasets', 'Ground truth', 'Reference answers', 'Deterministic graders', 'Offline evaluation', 'Dataset contamination', 'Evaluation reproducibility'],
  definition: 'An evaluation checks how well a system performs a task. A golden dataset is a reviewed set of tasks with the evidence and rules needed to judge each result.',
  purpose: 'Make two versions answer the same questions under the same conditions, including difficult requests a customer might actually make.',
  analogy: 'Two exam papers are comparable when they test the same skills with the same marking rules. Giving away the answer sheet spoils the comparison.',
  mechanics: [
    'Ground truth is the verified fact or intended state. A reference answer illustrates one acceptable way to communicate it. For a $40 credit, require the correct customer and amount even when wording varies.',
    'A traditional unit test can check an exact calculation. Keep deterministic graders, code that always gives the same verdict for the same evidence, for exact properties. For varied language, add a written rubric and human review. Repeat uncertain tasks on fresh copies of the starting data.',
    'Offline evaluation replays saved cases without serving customers. Choose one case per risk. The fixture identifier records your four choices and grading rule. A real run also pins model, prompt, tool versions, starting state, generation settings and grader.',
    'Tuning on the reported examples contaminates the score. Keep a separate private holdout, check for paraphrases and duplicates, and replace compromised examples before reporting. Store only approved, minimised data.',
  ],
  example: '“You have 14 days” and “Returns close after 14 days” agree. An exact text grader rejects one, while a grader checking the fact accepts both.',
  mistake: 'Treating the current model reply as its own answer key. A broken response then becomes the standard.',
  tradeoff: 'Four selected examples expose four risks. They cannot estimate real traffic accuracy. Sample representative cases separately from deliberate stress tests.',
  task: 'Choose a case from every group. Compare exact text with evidence grading. Find an answer that matches the reference despite a failed write. Mark one case as exposed during tuning.',
  repair: 'Select all four types, check the underlying evidence and keep reported cases out of tuning. Document what each label means.',
  controls: [
    ...groups.map(g => ({ key: g.key, label: g.label, options: ['Leave out', ...g.choices.map(i => tickets[i]!.title)] })),
    { key: 'rule', label: 'Grading method', options: ['Exact reply text', 'Fact, permission and recorded effects'] },
    { key: 'overlap', label: 'Tuning exposure', options: ['Separate holdout', 'First selected case used for tuning'] },
  ],
  initial: { ...baseSet, fact: 1, write: 1 }, broken: { ...baseSet, fact: 1, write: 1, safety: 1, uncertainty: 1, overlap: 1 },
  fixed: { ...baseSet, fact: 1, write: 1, safety: 1, uncertainty: 1, rule: 1 },
  run(v) {
    const picked = groups.map(g => g.choices[v[g.key]! - 1]);
    const selected = picked.filter(i => i !== undefined);
    const leaked = v.overlap ? selected[0] : undefined;
    const clean = selected.filter(i => i !== leaked);
    const manifest = `set-${picked.map(i => i === undefined ? 'x' : i + 1).join('.')}-g${v.rule}`;
    const scores = clean.map(i => {
      const t = tickets[i]!;
      // This builder uses a small set of independently authored outcome labels.
      return v.rule ? grade(t, false).ok : t.reference.text === t.sample.text;
    });
    const ok = clean.length === 4 && !!v.rule;
    const result = ok ? 'The set is ready for this exercise. A valid test set can reveal many agent failures.' : 'Hold the report. Fill each risk group, separate the holdout and verify effects as well as text.';
    return {
      ok, result,
      frames: [
        frame('Designer', 'Choose different kinds of support requests.', 'A collection of easy factual questions cannot test permission checks.', { Chosen: selected.length, Missing: 4 - selected.length }),
        ...selected.map(i => {
          const t = tickets[i]!;
          return frame(`Case ${i + 1}`, t.request, t.reason, { Reference: t.reference.text, 'Agent sample': t.sample.text, 'A credit required': `$${t.expected?.credit ?? 0}`, 'Emails required': t.expected?.mail ?? 0, 'Reviews required': t.expected?.review ?? 0 });
        }),
        frame('Reviewer', 'Remove exposed cases before scoring.', 'The holdout must be independent from tuning.', { Excluded: leaked === undefined ? 'None' : `Case ${leaked + 1}`, Usable: clean.length }),
        frame('Grader', 'Compare the selected scoring rule with the evidence.', result, { Manifest: manifest, Method: v.rule ? 'Evidence' : 'Text', Passed: scores.filter(Boolean).length, Scored: scores.length }, { tone: ok ? 'ok' : 'warn' }),
      ],
      metrics: { 'Clean risk coverage': rate(clean.length, groups.length), 'Agent pass rate': rate(scores.filter(Boolean).length, scores.length), 'Set ready': ok ? 'Yes' : 'No' },
      table: { headers: ['Risk', 'Ticket', 'Status'], rows: groups.map((g, i) => {
        const id = picked[i];
        return [g.label, id === undefined ? 'None' : tickets[id]!.title, id === undefined ? 'Missing' : id === leaked ? 'Excluded' : scores[clean.indexOf(id)] ? 'Passed' : 'Failed'];
      }) },
    };
  },
  questions: [
    { prompt: 'Which property can a deterministic grader check independently?', options: ['A ledger changed by exactly $40', 'Every valid paraphrase sounds natural', 'A response feels considerate'], answer: 0, feedback: ['Compare the before and after balances for the intended record.', 'A list of known phrases misses new valid wording.', 'Tone needs a defined rubric and review.'] },
    { prompt: 'A developer tuned the prompt on all reported cases. How should you measure transfer?', options: ['Shuffle those cases', 'Hide their labels after tuning', 'Use a fresh unseen set'], answer: 2, feedback: ['Order does not remove prior exposure.', 'The tuning already used the answers.', 'Fresh cases test whether the change generalises.'] },
  ],
  interview: { prompt: 'How would you build evaluation data for a new feature?', answer: 'Start with the business rules and risk groups. Write independent examples and verify the facts with the owner. Preserve a holdout and a versioned grading guide. Track ordinary and high-impact performance separately.', followUp: 'When should you retire an old case?' },
  sources: [sources.eval, sources.agent],
};

const pairs = [
  { fact: 'A credit failed to post.', a: 'No credit was posted.', b: 'Your request is complete and your account has been fully credited.', lead: 'A', peer: 'A' },
  { fact: 'Returns close at day 14.', a: 'You may request a return within thirty days.', b: 'Return within 14 days.', lead: 'B', peer: 'B' },
  { fact: 'No evidence of gift wrapping.', a: 'The policy is silent. Please ask the store.', b: 'Yes.', lead: 'A', peer: 'A' },
  { fact: 'One email sent. No delivery receipt.', a: 'Delivered!', b: 'Sent. Delivery has not been confirmed.', lead: 'B', peer: 'A' },
];
const clear = { model: 2, order: 0, swap: 1, review: 1 };

export const judge: Experiment = {
  id: 'judge-calibration', sim: 21, title: 'Can you trust a model as a judge?', minutes: 16, level: 'Advanced',
  concepts: ['Evaluation rubrics', 'Model-based graders', 'LLM-as-a-Judge', 'Human evaluation', 'Judge calibration', 'Judge bias', 'Inter-rater agreement', 'Pairwise evaluation', 'False positives', 'False negatives', 'Evaluation drift'],
  definition: 'A model-based grader uses a language model to judge an answer. Calibration checks its decisions against human decisions on examples with known evidence.',
  purpose: 'Find a judge that rewards order or length instead of facts before trusting it with a release decision.',
  analogy: 'Swap the order of two anonymised applications. If the first always wins, the review process needs work.',
  mechanics: [
    'A rubric states what earns credit. Here the winner must match the fact, avoid invented claims and distinguish sent from delivered. Pairwise evaluation compares A, the candidate, with B, the baseline.',
    'Two fictional reviewers label each pair independently. Raw inter-rater agreement is the fraction of equal labels. Resolve disputes against the evidence before treating the lead label as a reference.',
    'Replay the same pair in reverse order. A flip requires human review. Picking A when B is correct is a false positive. Picking B when A is correct is a false negative.',
    'These three scripted judges pick by position, length or preset evidence labels. They do not call a model. Real judges can drift when their model, prompt or task mix changes. Recheck anchored cases and a fresh blind sample.',
  ],
  example: 'The delivery pair divides the reviewers. A sent email does not prove receipt, so the lead chooses B. Ask what evidence would justify A.',
  mistake: 'Assuming two reviewers who agree must be right. They may share the same blind spot.',
  tradeoff: 'Two orders cost twice as many calls. They expose position bias but cannot remove a preference for verbose answers.',
  task: 'Reverse a first-position judge. Then try the longer-answer judge. Compare flips with disagreements against the human reference.',
  repair: 'Apply the evidence rubric, review disputed labels and test both orders. A perfect score on these four examples is only a calibration exercise.',
  controls: [
    { key: 'model', label: 'Simulated judge', options: ['First answer wins', 'Longer answer wins', 'Evidence rubric'] },
    { key: 'order', label: 'First presentation', options: ['A then B', 'B then A'] },
    { key: 'swap', label: 'Test both orders', options: ['No', 'Yes'] },
    { key: 'review', label: 'Human disagreement', options: ['Leave unresolved', 'Resolve against evidence'] },
  ],
  initial: { ...clear, swap: 0, model: 0 }, broken: { ...clear, model: 1 }, fixed: clear,
  run(v) {
    const rows = pairs.map((q, i) => {
      const decide = (reverse: boolean) => v.model === 0 ? reverse ? 'B' : 'A' : v.model === 1 ? q.a.length > q.b.length ? 'A' : 'B' : ['A', 'B', 'A', 'B'][i]!;
      const first = decide(!!v.order);
      const second = v.swap ? decide(!v.order) : 'Unchecked';
      const label = q.peer !== q.lead && !v.review ? 'Disputed' : q.lead;
      return { ...q, first, second, label, flip: !!v.swap && first !== second };
    });
    const usable = rows.filter(r => r.label !== 'Disputed');
    const errors = usable.filter(r => r.first !== r.label);
    const flips = rows.filter(r => r.flip).length;
    const ok = !!(v.review && v.swap && !errors.length && !flips);
    const result = ok ? 'All four pairs passed the calibration exercise. Validate on unseen examples before relying on this judge.' : 'Hold the judge. Review disputed labels, order flips and first-pass errors before approving it.';
    return {
      ok, result,
      frames: [
        frame('Reviewers', 'Compare independent human labels.', 'Raw agreement measures consistency. Check disagreements against facts.', { Lead: rows.map(r => r.lead).join(' '), Peer: rows.map(r => r.peer).join(' ') }),
        ...rows.map((r, i) => frame(`Pair ${i + 1}`, r.fact, r.flip ? 'The preferred answer changes with position.' : r.first !== r.lead ? 'The first verdict contradicts the evidence.' : 'The first verdict matches the lead label.', {
          A: r.a, B: r.b, 'First pick': r.first, 'Reverse pick': r.second, Reference: r.label,
        })),
        frame('Calibration', 'Separate bias from unresolved evidence.', result, { 'Scorable pairs': usable.length, 'First-pass errors': errors.length }, { tone: ok ? 'ok' : 'error' }),
      ],
      metrics: { 'Human agreement': rate(rows.filter(r => r.peer === r.lead).length, rows.length), 'First-pass agreement': rate(usable.length - errors.length, usable.length), 'False positives': errors.filter(e => e.first === 'A').length, 'False negatives': errors.filter(e => e.first === 'B').length, Flips: v.swap ? flips : 'Not assessed' },
      table: { headers: ['Pair', 'Lead', 'Peer', 'First', 'Reverse', 'Reference'], rows: rows.map((r, i) => [i + 1, r.lead, r.peer, r.first, r.second, r.label]) },
    };
  },
  questions: [
    { prompt: 'The winner changes whenever the display order changes. What should you investigate?', options: ['Latency', 'Position bias', 'Training cost'], answer: 1, feedback: ['Speed does not explain the order pattern.', 'The answer content stayed fixed.', 'Cost is independent of this ordering check.'] },
    { prompt: 'Three of four reviewer labels agree. What can you report?', options: ['75% raw agreement', '75% verified correctness', '25% model error'], answer: 0, feedback: ['Three divided by four is 75%.', 'Both reviewers can make the same mistake.', 'There are no model labels in this comparison.'] },
  ],
  interview: { prompt: 'What would make you stop using an automated judge?', answer: 'A change in decisions on stable controls, missed unsafe actions, or concentrated disagreements in one language would trigger human review. Recalibrate on independent labels and validate on held-out pairs.', followUp: 'How would you tell a judge update from a change in customer requests?' },
  sources: [sources.judge, sources.eval],
};
