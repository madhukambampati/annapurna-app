import type { Experiment, Frame, Run, Values } from '../types'
import { classification } from './statistics'
import { bar, check, classificationSource, percent, slider } from './helpers'

function matrix(tp: number, fp: number, fn: number, tn: number): Run {
  const { accuracy, precision, recall, f1 } = classification(tp,fp,fn,tn)
  const total = tp + tn + fp + fn
  const metrics = { Accuracy: percent(accuracy), Precision: percent(precision), Recall: percent(recall), F1: percent(f1) }
  const ok = fn === 0 && tp > 0 && tn + fp > 0 && precision !== null && precision >= .5
  const result = !tp && !fn ? 'No real duplicates were tested. Recall is unknown.' :
    !tn && !fp ? 'There were no valid requests to test false alarms.' :
    fn ? `${fn} duplicates would reach the ledger. Review the missed rows.` :
    ok ? 'Both kinds of request were tested. All duplicates were caught and at least half of alerts were real.' :
    'More than half the alerts were false. Look for a better signal.'
  const frames: Frame[] = [
    { actor: 'Auditor', action: 'Label requests independently', state: { Requests: total, Duplicates: tp+fn, Valid: tn+fp }, why: 'Reconcile against the ledger to create a reference answer before reading the alerts.' },
    { actor: 'Alerts', action: 'Inspect the flagged column', state: { 'True positives': tp, 'False positives': fp, Precision: percent(precision) }, why: 'Of the flagged requests, what fraction were actually duplicates?', bars: [bar('Real alerts',tp,total),bar('False alarms',fp,total)] },
    { actor: 'Ledger', action: 'Check the unflagged column', state: { 'False negatives': fn, 'True negatives': tn, Recall: percent(recall) }, why: 'Count missed duplicates too. They belong in the denominator for recall.' },
    { actor: 'Quality review', action: 'Compare the summaries', state: metrics, why: result, tone: ok ? 'ok' : 'warn' }
  ]
  return { frames, ok, metrics, result, table: {
    headers: ['Ledger truth','Flagged','Allowed','Total'],
    rows: [['Duplicate',tp,fn,tp+fn],['Valid',fp,tn,fp+tn],['Total',tp+fp,fn+tn,total]]
  } }
}

export function duplicateCounts(v: Values) {
  const duplicates = v.duplicates!
  const tp = Math.round(duplicates * v.capture! / 100)
  const fp = Math.min(100 - duplicates, v.false!)
  return { tp, fp, fn: duplicates - tp, tn: 100 - duplicates - fp }
}

export const confusion: Experiment = {
  id: 'confusion-matrix', sim: 26, level: 'Beginner', title: 'Where did the duplicate orders go?', minutes: 12,
  concepts: ['Confusion matrix', 'Accuracy', 'Precision', 'Recall', 'F1 score'],
  definition: 'A confusion matrix counts decisions in four groups by comparing what a system predicted with what actually happened. Here “positive” means a duplicate order was flagged.',
  purpose: 'Find a dangerous type of mistake that a high percentage of correct decisions can hide.',
  analogy: 'A ticket inspector can stop a copied ticket, stop a valid ticket, let a copy through or admit a valid holder. Each action needs a check against the booking list.',
  mechanics: [
    'True positives and true negatives are correct flags and correct passes. False positives are false alarms. False negatives are missed duplicates. Accuracy counts both kinds of correct decision divided by all requests.',
    'Precision divides correct flags by all flags. Recall divides correct flags by all real duplicates. When there are no flags, precision has no denominator. When there are no duplicates, recall has none.',
    'F1 balances precision and recall. Divide twice the true positives by twice the true positives plus all mistakes. A zero denominator is shown as unassessed. True negatives never enter this particular score.'
  ],
  example: 'Out of 100 requests, five are duplicates. Allowing everything gives 95% accuracy and 0% recall. Five customers could pay twice.',
  mistake: 'Reading down the flagged column tells you precision. To find the missed duplicates, read across the real duplicates row.',
  tradeoff: 'An F1 score treats both types of error symmetrically. Inspect actual customer harm and workload before choosing a policy.',
  task: 'Test 100 requests. Include valid orders and duplicates. Catch every duplicate and keep at least half the alerts useful.',
  repair: 'Move five missed duplicates into correct flags. Try five false alarms, then a sixth, and compare the decisions.',
  controls: [slider('duplicates','Real duplicates in 100',0,100,'orders'),slider('capture','Share caught, rounded to orders',0,100,'%'),slider('false','False alarms, capped by valid count',0,100,'orders')],
  initial: { duplicates: 5, capture: 80, false: 2 }, broken: { duplicates: 5, capture: 0, false: 0 }, fixed: { duplicates: 5, capture: 100, false: 5 },
  run(v) {
    const {tp,fp,fn,tn} = duplicateCounts(v)
    return matrix(tp,fp,fn,tn)
  },
  questions: [
    check('Four correct flags, two false alarms and two misses. What is F1?', ['50%', '66.67%', '80%'], 1, ['The numerator counts correct flags twice.', '8 divided by 12 is two thirds.', 'Both types of error count.']),
    check('The system never flags anything. What is its precision?', ['Unknown', '100%', 'Always zero'], 0, ['There are no flagged requests to evaluate.', 'No false alarms without flags gives no evidence of precision.', 'Zero correct flags out of zero is undefined.'])
  ],
  interview: { prompt: 'How can a detector improve accuracy while harming users?', answer: 'On rare duplicates it can stop flagging suspicious orders and remove many false alarms. More duplicate charges may escape. I would compare recall, false alarms and the cost of missed cases on a fixed cohort.', followUp: 'How could delayed labels distort this matrix?' },
  sources: [classificationSource]
}

export const riskCases = [
  [98,1], [86,1], [81,0], [77,1], [66,0], [57,0], [44,1], [36,0], [29,0], [12,0]
] as const

export const threshold: Experiment = {
  id: 'precision-recall', sim: 27, level: 'Intermediate', title: 'How many alerts can a reviewer handle?', minutes: 12,
  concepts: ['Precision', 'Recall', 'Risk-based evaluation', 'Severity-weighted metrics'],
  definition: 'A threshold is a boundary for action. Requests with risk scores at or above it go to review. Lowering the boundary can catch more duplicates and also send more valid orders for review.',
  purpose: 'Choose a boundary that protects customers within the available review capacity. Quantify the cost of misses and unnecessary holds separately.',
  analogy: 'A bank can ask about every unusual payment. Calling about every purchase would overwhelm staff and delay routine shopping.',
  mechanics: [
    'Ten fictional orders have a risk score and an independent ledger verdict. Each is assigned to exactly one cell of a confusion matrix. A higher score suggests more risk, but is not a calibrated probability.',
    'Each false alarm costs one point. Multiply missed duplicates by the agreed severity, then add false alarms. Compare candidate boundaries on the same orders.',
    'This simulated release requires zero missed duplicates, a review queue within capacity and at most three false alarms. Hard safety rules can override the lowest average penalty.'
  ],
  example: 'At 80, the scores 98, 86 and 81 go to review. Two alerts are real out of three, but the scores 77 and 44 are missed. That gives two catches out of four real duplicates.',
  mistake: 'Optimizing only precision can leave most affected users unprotected. A classifier that never flags an order cannot demonstrate precision.',
  tradeoff: 'Severity scores reflect policy choices. Validate a chosen threshold on fresh, representative data before relying on it. A short queue can still have unacceptable delays.',
  task: 'Find the highest whole-number threshold that catches all four duplicates with seven review slots. Then cut the slots to six and explain the conflict.',
  repair: 'Review scores of 44 and above with at least seven slots. If capacity is six, improve the signal or add safe capacity instead of hiding a miss.',
  controls: [slider('cutoff','Review score at least',0,100,'points'), slider('penalty','Harm per miss',1,30,'points'),slider('slots','Available review slots',1,10,'orders')],
  initial: { cutoff: 80, penalty: 8, slots: 7 }, broken: { cutoff: 90, penalty: 8, slots: 7 }, fixed: { cutoff: 44, penalty: 8, slots: 7 },
  run(v) {
    let tp = 0, fp = 0, fn = 0
    const rows: (string|number)[][] = []
    const frames: Frame[] = riskCases.map(([score,duplicate],i) => {
      const flag = score >= v.cutoff!
      if (flag) { if (duplicate) tp++; else fp++ }
      else if (duplicate) fn++
      const label = flag ? (duplicate ? 'Caught' : 'False alarm') : duplicate ? 'Missed' : 'Correct pass'
      rows.push([i+1,score,duplicate ? 'Duplicate' : 'Valid',label])
      return { actor: `Order ${i+1}`, action: label, state: { Score: score, 'In review': tp+fp, 'Misses so far': fn, 'Penalty so far': fn*v.penalty!+fp },
        why: `${score} ${flag ? 'meets' : 'falls below'} the ${v.cutoff} threshold. The ledger confirms ${duplicate ? 'a duplicate' : 'a valid request'}.`, tone: flag === Boolean(duplicate) ? 'ok' : 'warn',
        bars: [bar('Caught',tp,4), bar('Review load',tp+fp,10)] }
    })
    const { precision, recall } = classification(tp,fp,fn,10-tp-fp-fn)
    const ok = !fn && tp+fp <= v.slots! && fp<=3
    const metrics = { Precision: percent(precision), Recall: percent(recall), Penalty: fn*v.penalty!+fp, 'Review slots': `${tp+fp} / ${v.slots}` }
    const result = fn ? `${fn} duplicates escaped. Inspect their scores.` : tp+fp > v.slots! ? 'Review capacity exceeded. Check the lowest duplicate score against available slots.' : fp > 3 ? 'Too many false alarms. Raise the boundary without excluding 44.' : 'All four duplicates caught within capacity and the false alarm limit.'
    frames.push({ actor: 'Queue manager', action: 'Apply the safety policy', why: result, state: metrics, tone: ok ? 'ok' : 'error' })
    return { frames, metrics, ok, result, table: { headers: ['Order','Score','Ledger','Decision'], rows } }
  },
  questions: [
    check('A boundary catches 3 of 4 duplicates with 2 false alarms. What is precision?', ['75%','60%','50%'],1,['That is recall.', '3 real alerts out of 5 alerts is 60%.','Divide catches by alerts, not by all errors plus catches.']),
    check('At 8 points a miss, which policy costs less?', ['One miss, no false alarms','Two misses, no false alarms','No misses, three false alarms'],2,['One miss costs 8.','Two misses cost 16.','Three false alarms cost 3 in this policy.'])
  ],
  interview: { prompt: 'How do you pick a threshold with limited reviewers?', answer: 'Estimate missed harm, review volume and queue delay at several boundaries. Apply hard safety limits first. If none work, provide capacity or change the model, then retest on unseen cases.', followUp: 'What happens to precision if duplicates become much rarer?' },
  sources: [classificationSource, ['scikit-learn · Tuning the decision threshold', 'https://scikit-learn.org/stable/modules/classification_threshold.html']]
}
