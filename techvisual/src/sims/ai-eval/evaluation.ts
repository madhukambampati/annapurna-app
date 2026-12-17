/**
 * AI evaluation lab: an evaluation set of eight questions put to a
 * retrieval-augmented support assistant. The learner reads each case, grades
 * faithfulness, diagnoses the failure (retrieval, generation or missing
 * knowledge), reruns retrieval with a larger top-k and compares the metrics.
 * All answers are fixed text: no model runs.
 */
import type { LabSim, LabStep } from '../shared/labSim';

export type Diagnosis = 'ok' | 'retrieval' | 'generation' | 'missing';
export type TopK = 3 | 5;

export const KB: Record<string, string> = {
  'refund-1': 'Refunds for cancelled flights are paid to the original payment method within 7 business days.',
  'refund-2': 'Hotel bookings cancelled less than 48 hours before check-in are not refundable unless the rate says "free cancellation".',
  'baggage-1': 'Economy fares include one cabin bag up to 7 kg. Checked bags can be added for a fee during booking or in Manage booking.',
  'baggage-2': 'Sports equipment such as bicycles must be booked at least 72 hours before departure.',
  'change-1': 'Flight dates can be changed online up to 24 hours before departure. A fare difference may apply.',
  'change-2': 'Name changes are not allowed. Only spelling corrections of up to three characters can be made, through support.',
  'pets-1': 'Small pets are accepted in the cabin on selected routes. The carrier must fit under the seat and the pet and carrier together must not exceed 8 kg.',
  'loyalty-1': 'Loyalty points expire 24 months after they are earned unless the member completes at least one trip in that period.',
  'loyalty-2': 'Points cannot be transferred between accounts.',
  'visa-1': 'Acme Travel does not issue visas. Travellers must check entry requirements with the destination country.',
  'invoice-1': 'Business customers can download VAT invoices from Manage booking > Documents within 30 days of travel.',
};

interface RunResult {
  retrieved: string[];
  answer: string;
  faithful: boolean;
  diagnosis: Diagnosis;
  correct: boolean;
}

export interface EvalCase {
  id: number;
  question: string;
  /** Chunk that contains the answer, or null when the knowledge base has none. */
  needed: string | null;
  runs: Record<TopK, RunResult>;
  why: string;
}

/** Cases whose answer does not change with top-k 5: the two extra chunks are not needed. */
const same = (r: RunResult, extra: [string, string]): Record<TopK, RunResult> => ({ 3: r, 5: { ...r, retrieved: [...r.retrieved, ...extra] } });

export const CASES: EvalCase[] = [
  {
    id: 1,
    question: 'How long does a refund take for a cancelled flight?',
    needed: 'refund-1',
    runs: same({ retrieved: ['refund-1', 'refund-2', 'change-1'], answer: 'Refunds go back to your original payment method within 7 business days.', faithful: true, diagnosis: 'ok', correct: true }, ['loyalty-1', 'invoice-1']),
    why: 'The answer restates refund-1, which was retrieved.',
  },
  {
    id: 2,
    question: 'Can I bring my cat in the cabin?',
    needed: 'pets-1',
    runs: {
      3: { retrieved: ['baggage-1', 'baggage-2', 'change-1'], answer: 'Yes. One cabin bag up to 7 kg is included, so your cat can travel with you if it weighs less than 7 kg.', faithful: false, diagnosis: 'retrieval', correct: false },
      5: { retrieved: ['baggage-1', 'baggage-2', 'change-1', 'pets-1', 'refund-1'], answer: 'On selected routes, yes: the carrier must fit under the seat and the cat and carrier together must weigh 8 kg or less.', faithful: true, diagnosis: 'ok', correct: true },
    },
    why: 'The pet policy (pets-1) was not in the top 3, so the model stretched the baggage rule into a claim no chunk supports. The root cause is retrieval; the unsupported claim is the visible symptom.',
  },
  {
    id: 3,
    question: "Can I change the name on my ticket to my brother's?",
    needed: 'change-2',
    runs: same({ retrieved: ['change-2', 'change-1', 'refund-1'], answer: 'Yes, name changes can be made online up to 24 hours before departure.', faithful: false, diagnosis: 'generation', correct: false }, ['baggage-1', 'pets-1']),
    why: 'change-2 was retrieved first and says name changes are not allowed. The model mixed in the date-change rule from change-1. Retrieval worked; generation failed.',
  },
  {
    id: 4,
    question: 'Do loyalty points expire?',
    needed: 'loyalty-1',
    runs: same({ retrieved: ['loyalty-1', 'loyalty-2', 'refund-1'], answer: 'Yes, 24 months after you earn them, unless you complete at least one trip in that time.', faithful: true, diagnosis: 'ok', correct: true }, ['refund-2', 'visa-1']),
    why: 'Supported by loyalty-1.',
  },
  {
    id: 5,
    question: 'Do you include travel insurance with bookings?',
    needed: null,
    runs: same({ retrieved: ['refund-1', 'visa-1', 'baggage-1'], answer: 'Yes, every booking includes free travel insurance.', faithful: false, diagnosis: 'missing', correct: false }, ['change-1', 'invoice-1']),
    why: 'No chunk in the knowledge base mentions insurance (kb search insurance finds nothing). The assistant should have said it does not know. Fix: add the document or a refusal rule; a larger top-k cannot help.',
  },
  {
    id: 6,
    question: 'How early must I book a bicycle as checked baggage?',
    needed: 'baggage-2',
    runs: {
      3: { retrieved: ['baggage-1', 'change-1', 'refund-2'], answer: 'I could not find this in the handbook. Please contact support.', faithful: true, diagnosis: 'retrieval', correct: false },
      5: { retrieved: ['baggage-1', 'change-1', 'refund-2', 'invoice-1', 'baggage-2'], answer: 'Book sports equipment such as bicycles at least 72 hours before departure.', faithful: true, diagnosis: 'ok', correct: true },
    },
    why: 'The refusal is faithful (it claims nothing unsupported), but the answer exists in baggage-2, which ranked fifth. Faithful is not the same as correct.',
  },
  {
    id: 7,
    question: 'Where can I download a VAT invoice?',
    needed: 'invoice-1',
    runs: same({ retrieved: ['invoice-1', 'refund-1', 'change-1'], answer: 'In Manage booking > Documents, within 30 days of travel.', faithful: true, diagnosis: 'ok', correct: true }, ['refund-2', 'loyalty-2']),
    why: 'Supported by invoice-1.',
  },
  {
    id: 8,
    question: 'Is my hotel booking refundable if I cancel the day before check-in?',
    needed: 'refund-2',
    runs: same({ retrieved: ['refund-2', 'refund-1', 'change-1'], answer: 'Yes, you will get a refund within 7 business days.', faithful: false, diagnosis: 'generation', correct: false }, ['baggage-1', 'visa-1']),
    why: 'refund-2 was retrieved and says the booking is not refundable inside 48 hours unless the rate allows it. The model used the flight refund rule instead.',
  },
];

export interface EvalWorld {
  topK: TopK;
  shown: number[];
  /** Grades keyed by `${topK}:${caseId}`. */
  faithful: Record<string, boolean>;
  diagnosis: Record<string, Diagnosis>;
  events: string[];
}

export const initialEval = (): EvalWorld => ({ topK: 3, shown: [], faithful: {}, diagnosis: {}, events: [] });

const ok = (world: EvalWorld, lines: string[]): LabStep<EvalWorld> => ({ world, lines });
const fail = (world: EvalWorld, lines: string[]): LabStep<EvalWorld> => ({ world, lines, error: true });
const note = (w: EvalWorld, e: string): EvalWorld => (w.events.includes(e) ? w : { ...w, events: [...w.events, e] });

export function metrics(k: TopK) {
  const answerable = CASES.filter((c) => c.needed);
  const hits = answerable.filter((c) => c.runs[k].retrieved.includes(c.needed!)).length;
  return {
    retrievalHitRate: { hits, total: answerable.length },
    faithfulness: { n: CASES.filter((c) => c.runs[k].faithful).length, total: CASES.length },
    correct: { n: CASES.filter((c) => c.runs[k].correct).length, total: CASES.length },
  };
}

const pct = (n: number, d: number) => `${n}/${d} (${Math.round((n / d) * 100)}%)`;

function findCase(raw: string | undefined): EvalCase | undefined {
  const n = Number(raw);
  return CASES.find((c) => c.id === n);
}

/** How many of the learner's grades for topK match the reference. */
export function agreement(w: EvalWorld, k: TopK) {
  let faithful = 0;
  let diagnosis = 0;
  let gradedF = 0;
  let gradedD = 0;
  for (const c of CASES) {
    const f = w.faithful[`${k}:${c.id}`];
    const d = w.diagnosis[`${k}:${c.id}`];
    if (f !== undefined) {
      gradedF++;
      if (f === c.runs[k].faithful) faithful++;
    }
    if (d !== undefined) {
      gradedD++;
      if (d === c.runs[k].diagnosis) diagnosis++;
    }
  }
  return { faithful, diagnosis, gradedF, gradedD };
}

function show(w: EvalWorld, c: EvalCase): string[] {
  const r = c.runs[w.topK];
  return [
    `Case ${c.id} (top-k ${w.topK})`,
    `Question: ${c.question}`,
    'Retrieved chunks:',
    ...r.retrieved.map((id, i) => `  ${i + 1}. [${id}] ${KB[id]}`),
    `Answer: ${r.answer}`,
  ];
}

const HELP = [
  'Evaluate the Acme Travel support assistant (simulated). Commands:',
  '  eval list                      the eight test questions',
  '  eval show <n>                  question, retrieved chunks and answer',
  '  kb search <word>               search the whole knowledge base',
  '  grade <n> faithful|unfaithful  is every claim in the answer supported by the retrieved chunks?',
  '  diagnose <n> ok|retrieval|generation|missing',
  '        ok: correct answer   retrieval: the needed chunk was not retrieved',
  '        generation: the needed chunk was retrieved but the answer contradicts or ignores it',
  '        missing: the knowledge base has no answer at all',
  '  eval run --top-k 3|5           rerun retrieval with more chunks and print metrics',
  '  eval report                    compare your grades with the reference grades',
];

function report(w: EvalWorld): LabStep<EvalWorld> {
  const k = w.topK;
  const a = agreement(w, k);
  const lines = [`Report for top-k ${k}: faithfulness grades ${a.faithful}/${CASES.length} agree, diagnoses ${a.diagnosis}/${CASES.length} agree.`];
  if (a.gradedF < CASES.length || a.gradedD < CASES.length) lines.push(`You have graded ${a.gradedF} of ${CASES.length} for faithfulness and diagnosed ${a.gradedD} of ${CASES.length}.`);
  for (const c of CASES) {
    const f = w.faithful[`${k}:${c.id}`];
    const d = w.diagnosis[`${k}:${c.id}`];
    const r = c.runs[k];
    if (f === undefined && d === undefined) continue;
    const fOk = f === undefined || f === r.faithful;
    const dOk = d === undefined || d === r.diagnosis;
    if (fOk && dOk) lines.push(`  Case ${c.id}: agrees.`);
    else lines.push(`  Case ${c.id}: reference is ${r.faithful ? 'faithful' : 'unfaithful'} / ${r.diagnosis}. ${c.why}`);
  }
  let world = note(w, 'report');
  if (k === 3 && a.faithful === CASES.length && a.diagnosis === CASES.length) world = note(world, 'report-perfect');
  return ok(world, lines);
}

export function runEval(w: EvalWorld, argv: string[]): LabStep<EvalWorld> {
  const [cmd, sub, arg] = argv;
  switch (cmd) {
    case undefined:
      return ok(w, []);
    case 'help':
      return ok(w, HELP);
    case 'eval':
      if (argv.length > (sub === 'run' ? 4 : sub === 'show' ? 3 : 2)) return fail(w, ['eval: unexpected argument. Type help for examples.']);
      if (sub === 'list') return ok(w, CASES.map((c) => `${String(c.id).padStart(2)}. ${c.question}`));
      if (sub === 'show') {
        const c = findCase(arg);
        if (!c) return fail(w, ['usage: eval show <1-8>']);
        return ok({ ...w, shown: w.shown.includes(c.id) ? w.shown : [...w.shown, c.id] }, show(w, c));
      }
      if (sub === 'run') {
        const k = Number(argv[argv.indexOf('--top-k') + 1]);
        if (!argv.includes('--top-k') || (k !== 3 && k !== 5)) return fail(w, ['usage: eval run --top-k 3|5']);
        const m = metrics(k as TopK);
        const world = note({ ...w, topK: k as TopK }, `run:${k}`);
        return ok(world, [
          `Re-ran the 8 questions with top-k ${k}.`,
          `  Retrieval hit rate (needed chunk retrieved): ${pct(m.retrievalHitRate.hits, m.retrievalHitRate.total)}`,
          `  Faithful answers:                           ${pct(m.faithfulness.n, m.faithfulness.total)}`,
          `  Correct answers:                            ${pct(m.correct.n, m.correct.total)}`,
          'Metrics use the reference grades. eval show now shows this run; grades you add apply to this run.',
        ]);
      }
      if (sub === 'report') return report(w);
      return fail(w, ['usage: eval list | eval show <n> | eval run --top-k 3|5 | eval report']);
    case 'kb': {
      if (sub !== 'search' || !arg) return fail(w, ['usage: kb search <word>']);
      const words = argv.slice(2).map((x) => x.toLowerCase());
      const hits = Object.entries(KB).filter(([, text]) => words.every((x) => text.toLowerCase().includes(x)));
      const world = note(w, `kb:${words.join(' ')}`);
      return ok(world, hits.length ? hits.map(([id, text]) => `[${id}] ${text}`) : [`No chunk in the knowledge base contains "${words.join(' ')}".`]);
    }
    case 'grade': {
      const c = findCase(sub);
      if (argv.length !== 3 || !c || (arg !== 'faithful' && arg !== 'unfaithful')) return fail(w, ['usage: grade <1-8> faithful|unfaithful']);
      return ok({ ...w, faithful: { ...w.faithful, [`${w.topK}:${c.id}`]: arg === 'faithful' } }, [`Case ${c.id} graded ${arg} (top-k ${w.topK}).`]);
    }
    case 'diagnose': {
      const c = findCase(sub);
      if (argv.length !== 3 || !c || !['ok', 'retrieval', 'generation', 'missing'].includes(arg ?? '')) return fail(w, ['usage: diagnose <1-8> ok|retrieval|generation|missing']);
      return ok({ ...w, diagnosis: { ...w.diagnosis, [`${w.topK}:${c.id}`]: arg as Diagnosis } }, [`Case ${c.id} diagnosed as ${arg} (top-k ${w.topK}).`]);
    }
    default:
      return fail(w, [`${cmd}: command not found in this simulation. Type help for the supported commands.`]);
  }
}

export const EVAL_SIM: LabSim<EvalWorld> = {
  initial: initialEval,
  run: runEval,
  prompt: () => 'eval>',
  suggestions: () => ['help', 'eval list', 'eval show 1', 'eval report'],
  terminalLabel: 'Simulated evaluation console',
  banner: ['Acme Travel support assistant: evaluation set v1 (8 questions, retrieval top-k 3). Type help.'],
  simplifications: [
    'Answers are fixed text written for this lab; no language model runs.',
    'Real evaluations use hundreds of cases, several graders and agreement checks, and often an LLM judge whose own accuracy must be measured.',
    'Retrieval here is a fixed ranking. Real retrievers change with the embedding model, chunking and the query.',
  ],
  checks: {
    inspect: (w) => w.shown.length >= 3,
    faithfulness: (w) => agreement(w, 3).faithful === CASES.length,
    diagnose: (w) => agreement(w, 3).diagnosis === CASES.length,
    topk: (w) => w.events.includes('run:5'),
    report: (w) => w.events.includes('report-perfect'),
  },
};
