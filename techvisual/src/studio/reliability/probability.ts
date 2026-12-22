import type { Experiment, Frame, Run } from '../types'
import { bar, check, choose, evalSource, nist, percent, slider } from './helpers'
import { repeated, sampleGroup, wilson95 } from './statistics'

const trials = [slider('success', 'Chance per attempt', 0, 100, '%'), slider('k', 'Group size', 1, 10, 'attempts')]

export const pass: Experiment = {
  id: 'pass-at-k', sim: 24, level: 'Beginner', title: 'Can you trust three good runs?', minutes: 14,
  concepts: ['Pass@k', 'Pass^k', 'Probability fundamentals', 'Independent events', 'Consecutive success probability'],
  definition: 'Probability describes how likely something is. A 75% chance means about 75 successes per 100 attempts over many similar batches. It does not promise three successes in every four.',
  purpose: 'Decide whether a support agent can be trusted every time, or whether you only need one usable draft from several attempts.',
  analogy: 'A photographer can pick one sharp shot from three. A courier needs all three parcels delivered. The same success rate gives different odds for these jobs.',
  mechanics: [
    'Pass@k asks whether at least one of k attempts succeeds. Pass^k asks whether all k succeed. A group with two wins and one loss passes the first test and fails the second.',
    'With independent attempts, knowing one result tells you nothing about another. If each has the same success chance p, multiply p by itself k times for all successes. For at least one, subtract the chance of all failures from 1.',
    'The archive option instead chooses k distinct runs from ten saved results. After each draw there is one fewer record to choose from. It estimates the fraction of qualifying groups in that archive. It cannot validate independence in production.'
  ],
  example: 'At 75% per attempt, three independent successes have chance 0.75 × 0.75 × 0.75 = 42.1875%. At least one succeeds with chance 1 − 0.25³ = 98.4375%.',
  mistake: 'A high Pass@k cannot justify repeating a live payment. You may have no reliable way to select a winner, and the other attempts can still change records.',
  tradeoff: 'These are group probabilities for one task. A benchmark should compute them per task before averaging. Shared outages, unequal difficulty and changing inputs can invalidate a pooled estimate.',
  task: 'Use three independent attempts at 75%. The requirement is that all three work at least 90% of the time. Select the matching metric and find the smallest whole-number single-run rate that passes.',
  repair: 'Use Pass^k, keep three attempts and raise the modeled rate to 97%. In practice, repair defects and measure fresh trials before claiming an improvement.',
  controls: [...trials, choose('archive', 'Evidence', 'Independent, equal chances', 'Ten saved runs, no replacement'), choose('rule','Decision metric','Pass@k · any','Pass^k · all')],
  initial: { success: 75, k: 3, archive: 0, rule: 1 }, broken: { success: 75, k: 3, archive: 0, rule: 0 }, fixed: { success: 97, k: 3, archive: 0, rule: 1 },
  run(v): Run {
    const p = v.success! / 100, k = v.k!, good = Math.round(p * 10)
    const frames: Frame[] = []
    for (let i = 1; i <= k; i++) {
      const { all, any } = v.archive ? sampleGroup(10, good, i) : repeated(p, i)
      frames.push({
        actor: `Group of ${i}`, action: i === 1 ? 'Start with one attempt' : 'Include another attempt',
        why: v.archive ? `Round the rate to ${good} successes in ten. Draw ${i} distinct runs. To win every draw, a successful record must still remain each time.` :
          `All must succeed with chance ${p} raised to ${i}. At least one succeeds unless all ${i} attempts fail.`,
        state: { Evidence: v.archive ? `${good} of 10 saved` : `${v.success}% per run`, 'All fail': percent(1 - any) },
        metrics: { 'Pass@k': percent(any), 'Pass^k': percent(all) },
        bars: [bar('At least one', any * 100, 100), bar('All succeed', all * 100, 100)]
      })
    }
    const { all, any } = v.archive ? sampleGroup(10, good, k) : repeated(p, k)
    const ok = v.rule === 1 && k === 3 && all >= .9 && !v.archive
    const result = !v.rule ? 'Pass@k accepts a single lucky win. The contract requires all three.' :
      v.archive ? 'That describes ten saved runs. Switch to independent attempts for the design target.' :
      k !== 3 ? 'The contract specifies a group of three. Keep its size fixed.' :
      `${percent(all)} chance of three wins ${ok ? 'meets' : 'falls below'} the 90% target.`
    const metrics = { 'Pass@k': percent(any), 'Pass^k': percent(all), 'Some wins, some losses': percent(any - all) }
    frames.push({ actor: 'Release review', action: 'Compare with the contract', state: metrics, why: result, tone: ok ? 'ok' : 'warn' })
    return { frames, metrics, ok, result }
  },
  questions: [
    check('Two independent attempts each have a 50% chance. What is Pass@2?', ['25%', '75%', '100%'], 1,
      ['25% describes both succeeding.', 'Both fail one quarter of the time. The other three quarters have a win.', 'Two misses remain possible.']),
    check('An agent must update every ticket correctly. Which observed group qualifies?', ['Pass, fail, pass', 'Fail, fail, pass', 'Pass, pass, pass'], 2,
      ['The middle failure leaves a ticket unresolved.', 'One success only satisfies Pass@3.', 'All required state changes succeeded.'])
  ],
  interview: { prompt: 'When would you choose Pass@k over Pass^k?', answer: 'When a verifier can safely select one correct candidate, such as code checked against independent tests. For automatic actions I also need consistent outcomes and checks on each side effect.', followUp: 'What happens if the verifier misses an error?' },
  sources: [evalSource, ['Evaluating Large Language Models Trained on Code · pass@k', 'https://arxiv.org/abs/2107.03374']]
}

export const streak: Experiment = {
  id: 'consecutive-success', sim: 25, level: 'Intermediate', title: 'When failures travel together', minutes: 13,
  concepts: ['Conditional probability', 'Correlated failures', 'Consecutive success probability', 'Workflow reliability'],
  definition: 'Conditional probability is the chance of an outcome once you know something else. When one failure makes another more likely, failures are positively correlated.',
  purpose: 'Check whether retrying a stalled support agent is useful and estimate the chance of completing a whole workflow.',
  analogy: 'Buying three train tickets gives you three reservations. If all trains cross the same closed bridge, every reservation can fail together.',
  mechanics: [
    'In this model a whole group sometimes shares one outcome. Otherwise every run draws independently. The shared percentage is the chance of using that first mode. Either mode preserves the single-run success rate.',
    'If the shared fraction is r, all k succeed with probability r × p + (1 − r) × pᵏ. After a failure, another attempt succeeds with probability (1 − r) × p. Positive dependence here increases the chances of both perfect streaks and total failure.',
    'An ordered workflow is different. Multiply the chance of reaching each step by the chance of passing it given that you reached it. This chain rule works even without independence. Measure those conditional rates separately.'
  ],
  example: 'At 75% success and 100% shared outcomes, there is a 75% chance of three wins and a 25% chance of three losses. Repeating alone has no benefit.',
  mistake: 'Raising an average step score to a power ignores different step difficulties and shared dependencies.',
  tradeoff: 'The two-mode model is illustrative. A real timeout may persist for minutes. Stratify by provider and outage window, then test that a fallback really is independent.',
  task: 'After a failure the next run must have at least a 60% recovery chance. Test a fully shared dependency. Then test an isolated alternative. Keep at least two runs and the whole workflow above 50%.',
  repair: 'Reduce shared failures to 10%. Keep 75% per run and ensure the final write succeeds in at least 90% of cases that reach it.',
  controls: [...trials, slider('shared','Groups sharing an outcome',0,100,'%'), slider('write','Write succeeds after lookup',0,100,'%')],
  initial: { success: 75, k: 3, shared: 0, write: 90 }, broken: { success: 75, k: 3, shared: 100, write: 90 }, fixed: { success: 75, k: 3, shared: 10, write: 90 },
  run(v): Run {
    const p = v.success! / 100, shared = v.shared! / 100, k = v.k!, write = v.write! / 100
    const { all, any, afterFailure, afterSuccess } = repeated(p, k, shared)
    const flow = p * write
    const ok = k >= 2 && afterFailure !== null && afterFailure >= .6 && flow > .5
    const metrics = { 'All runs': percent(all), 'At least one': percent(any), 'Retry after failure': percent(afterFailure), 'Lookup then write': percent(flow) }
    const frames: Frame[] = [
      { actor: 'Run group', action: 'Choose the dependency', state: { Shared: percent(shared), Independent: percent(1 - shared) }, why: 'In shared mode the entire group inherits a single result. Otherwise attempts are fresh draws.' },
      { actor: 'Recovery', action: 'Condition on the first result', state: { 'Next win after failure': percent(afterFailure), 'Next win after success': percent(afterSuccess) }, why: 'A shared result cannot change on retry. If the first result is impossible, the conditional rate has no denominator.' }
    ]
    for (let i = 1; i <= k; i++) {
      const group = repeated(p, i, shared)
      frames.push({ actor: `Attempt ${i}`, action: 'Weigh the two ways to get a streak', state: { 'All win': percent(group.all), 'All fail': percent(1 - group.any) },
        bars: [bar('Shared wins',shared * p), bar('Independent wins',(1 - shared) * p ** i)],
        why: 'The shared contribution stays constant. The independent contribution shrinks with each extra required success.' })
    }
    frames.push({ actor: 'Separate workflow', action: 'Look up, then write', state: { 'Lookup passes': percent(p), 'Write given lookup': percent(write), 'Both steps': percent(flow) },
      why: 'Multiply the two rates. A failed lookup prevents the write from starting.', tone: ok ? 'ok' : 'warn' })
    return { frames, ok, metrics, result: k < 2 ? 'Include a retry.' : afterFailure === null ? 'The model never fails. Recovery is untested.' :
      afterFailure < .6 ? 'Too few recoveries. Check how much dependency is shared.' : flow <= .5 ? 'Fewer than or exactly half finish both steps.' : 'Recovery and workflow targets both hold in this model.' }
  },
  questions: [
    check('If every run uses one shared outcome, how often does a retry recover after an observed failure?', ['Never', '75%', 'Always'], 0,
      ['A shared failure persists throughout the group.', '75% is the initial chance in the example.', 'Retrying cannot change this dependency.']),
    check('80% reach a write. Of those, 90% finish. What fraction finish overall?', ['90%', '72%', '85%'], 1,
      ['That excludes earlier failures.', '80 of 100 reach it. 72 finish.', 'Averaging ignores the two required stages.'])
  ],
  interview: { prompt: 'How would you check whether retries are independent?', answer: 'Compare observed recovery after a failure with the overall success rate for the same tasks and time windows. Check shared traces and outages. Similar rates alone cannot prove independence.', followUp: 'How could a shared identity provider break two fallback regions?' },
  sources: [evalSource, ['MIT OpenCourseWare · Introduction to probability', 'https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/']]
}

export const uncertainty: Experiment = {
  id: 'sample-uncertainty', sim: 0, level: 'Advanced', title: 'How much evidence is enough?', minutes: 13,
  concepts: ['Sample size', 'Confidence intervals', 'Statistical significance', 'Success rate', 'Failure rate'],
  definition: 'A sample is a set of observations. Its success rate counts successes divided by all observed attempts. A confidence interval shows how uncertain that estimate is under stated assumptions.',
  purpose: 'Separate a promising pilot from evidence strong enough to clear a preselected release threshold.',
  analogy: 'Judging a railway by four departures gives one delayed train a large vote. Over hundreds of representative trips, one delay matters less.',
  mechanics: [
    'Each group of four contributes the chosen number of wins to a fictional tally. The sample size is the total number of individual trials. Failure rate equals one minus success rate because each trial here either passed or failed.',
    'The Wilson method estimates an interval for an unknown success probability from independent, equally likely trials. Across many such experiments the method aims to include the true rate about 95% of the time. Exact coverage varies.',
    'For a fixed reference rate, a two-sided score test at the 5% level finds a statistically significant difference when the reference lies outside this 95% interval. A release needs the entire interval above the target and no severe defect. A significant difference can point down too.'
  ],
  example: '3 wins in 4 and 300 in 400 both give 75%. The second interval is narrower because there are many more independent observations.',
  mistake: 'Checking repeatedly until a result passes changes the false alarm rate. Set the sample size and target before collecting data.',
  tradeoff: 'Intervals cannot fix biased sampling, missing failures or repeated copies of one run. A large sample can detect a practically tiny effect. Compare business impact separately.',
  task: 'Keep 75% observed success and a fixed 70% target. Compare 4 and 400 independent attempts. Then test whether a severe defect should block release.',
  repair: 'Test 400 independent attempts, use the original 70% target, and investigate and fix the severe defect before recording a clean rerun.',
  controls: [slider('wins','Successes per four in the tally',0,4,'wins'), slider('groups','Groups of four observations',1,150,'groups'), slider('target','Fixed reference rate',50,95,'%'), choose('severe','Severe side effect','None observed','One duplicate transfer')],
  initial: { wins: 3, groups: 1, target: 70, severe: 0 }, broken: { wins: 3, groups: 100, target: 70, severe: 1 }, fixed: { wins: 3, groups: 100, target: 70, severe: 0 },
  run(v): Run {
    const n = v.groups! * 4, good = v.wins! * v.groups!, p = good/n, target = v.target!/100
    const { low, high } = wilson95(good, n)
    const direction = low > target ? 'Higher' : high < target ? 'Lower' : 'Inconclusive'
    const ok = !v.severe && low > target
    const metrics = { 'Sample size': n, Success: percent(p), '95% interval': `${percent(low)} to ${percent(high)}`, 'Score test': direction }
    const result = v.severe ? 'Block for the duplicate transfer even if the rate looks good.' : ok ? 'The lower bound clears the target. Check how cases were sampled before shipping.' : 'The interval does not sit entirely above the target.'
    return { ok, result, metrics, frames: [
      { actor: 'Tally', action: 'Count outcomes', state: { Wins: good, Losses: n - good, 'Failure rate': percent(1-p) }, why: 'Every trial contributes once, including failures.' },
      { actor: 'Estimate', action: 'Calculate the Wilson interval', state: { Low: percent(low), High: percent(high), Width: percent(high-low) }, why: 'Compare both bounds. A wide range signals limited precision.', bars: [bar('Lower bound',low),bar('Observed',p),bar('Upper bound',high),bar('Target',target)] },
      { actor: 'Test', action: 'Locate the reference rate', state: { Reference: percent(target), Difference: direction }, why: 'An interval overlapping the target leaves both improvement and shortfall plausible. It does not prove equality.' },
      { actor: 'Review', action: 'Check for unacceptable harm', state: { 'Duplicate transfers': v.severe! }, why: result, tone: ok ? 'ok' : 'error' }
    ] }
  },
  questions: [
    check('Which result supports a rate above 70% using this rule?', ['Interval 69–92%', 'Interval 71–79%', 'Interval 61–69%'], 1, ['It includes a shortfall.', 'Even the lower bound exceeds the target.', 'This suggests a lower rate.']),
    check('What can make a narrow interval misleading?', ['Recording failures', 'A fixed sample plan', 'Copying one success 400 times'], 2, ['Failures belong in the sample.', 'A fixed plan helps control false alarms.', 'One observation supplies no new evidence when duplicated.'])
  ],
  interview: { prompt: 'Why might a 95% accurate agent be unsafe?', answer: 'The remaining errors may concentrate on a rare, irreversible transfer. I would inspect error severity and critical subsets, report intervals and block any unauthorized transfer.', followUp: 'What would you do if only three high-risk cases ran?' },
  sources: [nist]
}
