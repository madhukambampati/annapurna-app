import { bars, choice, model, pct, stage, tone } from './shared'

const guide: [string,string] = ['GOV.UK · Moderated usability testing', 'https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing']
const wcag: [string,string] = ['W3C · WCAG 2.2', 'https://www.w3.org/TR/WCAG22/']

export const onboarding = model({
  id: 'onboarding', sim: 37, title: 'Design the first useful minute', level: 'Beginner', minutes: 16,
  concepts: ['Product discovery', 'User research', 'Problem validation', 'MVP', 'Onboarding', 'CTA wording', 'UX writing', 'Product-led growth', 'Accessibility', 'Feedback analysis'],
  definition: 'Onboarding helps someone understand a product and complete a first useful task. A call to action (CTA) is the wording that invites the next step.',
  purpose: 'A project checker offers two routes. Visitors can inspect a sample or upload a project for review. Help each person choose knowingly and recover from a mistake.',
  analogy: 'A driving school can offer a short demonstration before asking a learner to bring a car. The sign at the entrance should say which option needs a vehicle.',
  mechanics: [
    'Product discovery begins with a problem. Ask people about their last project review, what they tried and where they stopped. Watch a task with permission. Check whether hesitation comes from privacy concerns, a missing file or unclear controls before choosing a solution.',
    'Map the user journey from intent to a useful decision. A minimum viable product (MVP) is the smallest version that can test an important assumption. Start with one fictional sample, one upload route and one useful finding. Product-led growth relies on people experiencing enough value to return or recommend it.',
    'Reduce mental effort with two specific choices. Show privacy consequences before commitment. Reveal advanced settings only when needed. An empty screen should offer a usable next step. An error should name the problem and say how to recover.',
    'Ask participants to show what they would do without coaching. “I expected an example” suggests a label problem. Check whether they picked the wrong path before changing the copy. Include keyboard users, narrow screens and people who have no file.',
    'This exercise replays scripted visitors. A small usability study uncovers barriers. A separate randomized A/B experiment estimates their effect on a larger group.'
  ],
  example: 'A visitor with no file sees “Get started” and “Continue”. Choosing the first opens an upload form. “Try a sample” tells them which route works immediately.',
  mistake: 'A click can reflect confusion. Count activation here only when a visitor reaches the intended report and can name a next action.',
  tradeoff: 'A longer privacy notice can hide the choices. Put the essential consequence next to each action and let the visitor open details. Never hide data transfer behind a vague label.',
  task: 'Try both labels with the same five visitors. Predict who still stops after the wording improves. Inspect the first blocked step and the visitor’s explanation.',
  repair: 'Use explicit actions, visible privacy consequences, accessible controls and a recoverable error. Check that all five scripts can identify a next action. Plan a test with actual volunteers before claiming improvement.',
  controls: [
    choice('copy', 'First screen', 'Get started / Continue', 'Upload my project / Try a sample'),
    choice('privacy', 'Data disclosure', 'After selection', 'Next to each choice'),
    choice('layout', 'Navigation', 'Fixed row, pointer only', 'Wrapping buttons with visible focus'),
    choice('error', 'Unexpected file format', 'Error 17', 'Describe format and keep choices')
  ],
  initial: { copy: 1, privacy: 0, layout: 0, error: 1 },
  broken: { copy: 0, privacy: 0, layout: 0, error: 0 },
  fixed: { copy: 1, privacy: 1, layout: 1, error: 1 },
  run(v) {
    // Each script has an explicit first decision. No behavioural prediction or site tracking.
    const labels = v.copy ? ['Upload my project', 'Try a sample'] : ['Get started', 'Continue']
    const scripts = [
      { intent: 'Explore without a file', path: 'Sample', stops: !v.copy, voice: 'I picked the first action. Why do I need a file?', change: 'Name the sample route in the action itself.' },
      { intent: 'Check a private draft', path: 'Upload', stops: !v.privacy || !v.copy, voice: v.copy ? 'Where will this file go?' : 'Which one uses my file?', change: 'Name the upload and disclose what leaves the device before asking for a choice.' },
      { intent: 'Inspect with keyboard', path: 'Sample', stops: !v.layout, voice: 'Tab skipped both actions.', change: 'Use real buttons with a visible focus indicator.' },
      { intent: 'Try on a narrow phone', path: 'Sample', stops: !v.layout, voice: 'The second choice is off the edge.', change: 'Wrap actions in reading order and check them at 320 CSS pixels.' },
      { intent: 'Retry a rejected file', path: 'Upload', stops: !v.error, voice: 'Error 17. Should I start over?', change: 'Explain the permitted format. Keep the other choices so the visitor can retry.' }
    ]
    const reached = scripts.filter(s => !s.stops).length
    const ok = reached === scripts.length
    const metrics = { 'Scripts finished': `${reached}/5`, 'Blocked': 5 - reached, 'Files sent': 0 }
    const result = ok ? 'Every scripted visitor reached the intended finding. Test the wording with real users next.' : 'A barrier remains. Read the first blocked visitor’s comment, change one setting and replay.'
    return {
      ok, result, metrics,
      frames: [
        stage('Empty state', 'No report yet. Choose a way to begin.', 'Compare what the page promises with what the visitor expects. No file is selected or sent in this exercise.', { 'First action': labels[0]!, 'Second action': labels[1]! }, {
          code: labels.join('  |  ') + (v.privacy ? '\nUpload sends a copy for review.\nThe sample uses no personal file.' : '\nDetails available after selection.')
        }),
        ...scripts.map(({ intent, path, stops, voice, change }, i) => stage(intent, stops ? voice : '“One check is missing. I can open its instructions.”', stops ? change : 'The script reached the intended report and identified an action. This is the first useful outcome.', {
          'Intended route': path, 'Outcome': stops ? 'Blocked' : 'Activated', 'Completed so far': scripts.slice(0, i + 1).filter(s => !s.stops).length
        }, { tone: tone(!stops), ...(i === 4 && { code: v.error ? 'Choose a ZIP file. Other settings are saved.\nChoose another file  |  Try a sample' : 'Error 17' }) })),
        stage('Research notes', result, 'The last two scripts use a direct route or an existing task. Each isolates a different obstacle. These counts describe the scripts only.', metrics, { tone: tone(ok), bars: bars(5, { 'Completed': reached, 'Blocked': 5 - reached }) })
      ],
      table: { headers: ['Task', 'Intended', 'Evidence'], rows: scripts.map(s => [s.intent, s.path, s.stops ? s.voice : 'Named a next action']) }
    }
  },
  questions: [
    { prompt: 'Which empty-state action most clearly helps a visitor with no project?', options: ['Try a sample', 'Continue', 'Start upload'], answer: 0, feedback: ['It names a specific route that needs no file.', 'The visitor must guess what follows.', 'This requires something the visitor lacks.'] },
    { prompt: 'Five participants finish a revised flow. What is the next defensible claim?', options: ['All visitors will succeed', 'Conversion improved by five points', 'These five finished under the observed conditions'], answer: 2, feedback: ['A small study can miss other users and barriers.', 'There is no comparison group or estimated rate change.', 'Report observed behaviour and test the wider effect separately.'] },
    { prompt: 'Someone says “I hate uploading”. What helps validate the problem?', options: ['Remove uploads immediately', 'Observe their last review and ask what stopped them', 'Count longer sessions as success'], answer: 1, feedback: ['Other people may need that route.', 'A concrete task helps separate file availability from a trust concern.', 'Longer sessions can indicate confusion.'] }
  ],
  interview: { prompt: 'How would you test whether two choices are clearer than one?', answer: 'Observe first-time visitors with and without a project. Ask what each choice does before they act. Watch completion and recovery using fictional data. Randomly compare versions with a predefined activation measure and stop for unintended sharing.', followUp: 'What if clicks increase while fewer people understand the report?' },
  sources: [guide, wcag, ['GOV.UK · Understanding user needs', 'https://www.gov.uk/service-manual/user-research/start-by-learning-user-needs'], ['GOV.UK Design System · Buttons', 'https://design-system.service.gov.uk/components/button/']]
})

export const funnel = model({
  id: 'conversion-funnel', sim: 38, title: 'Did more people reach a useful result?', level: 'Intermediate', minutes: 20,
  concepts: ['Product analytics', 'Conversion funnels', 'Activation', 'User engagement', 'Day seven retention', 'A/B experimentation', 'Guardrails'],
  definition: 'A funnel counts how many people move through a series of steps. Conversion is the fraction who reach a chosen outcome.',
  purpose: 'Compare two report flows. Find out how extra clicks, missing records and repeat visits can change the apparent winner.',
  analogy: 'Count people entering a library, borrowing a book and returning next week. Counting every book as another person would inflate readership.',
  mechanics: [
    'An A/B experiment assigns each eligible visitor to one version by chance. Keep returning visitors in the same group. Here both groups have the same size. Give everyone a full day to complete the task and seven days for follow-up.',
    'A click starts a report. Activation requires a first completed review within one day. Applying a suggestion measures deeper engagement. Day-seven retention here is the share of activated people who complete another review on day seven.',
    'Compare activation across everyone assigned, including exits. Compare returns per assigned visitor as a separate guardrail. Retention among those who activated can reflect a different mix of people in each version.',
    'For this fictional decision, require a planned sample of 5,000 per version and an approximate 95% interval for the activation gain entirely above zero. Also hold if returns per assigned visitor decline. The latter is a simple operational threshold. It carries no statistical guarantee.',
    'The interval uses two independent proportions and enough successes and failures for a normal approximation. The Wald method used here takes 1.96 times the standard error as the margin. Looking repeatedly and stopping at a favourable result changes the error rate. Choose the sample size before running a real experiment.'
  ],
  example: 'Version A activates 30 in every 100 assigned. B activates 34. A four percentage point gain can coexist with lower retention. The counts below are fictional, and no visits are tracked.',
  mistake: 'Counting repeated events as different people inflates the numerator. Dropping people who left shrinks the denominator. Both can create an apparent improvement.',
  tradeoff: 'Waiting for a return visit delays a decision. For costly changes, guard against a short-lived novelty effect. Collect only the aggregate evidence needed under an appropriate privacy policy.',
  task: 'Keep the assigned groups fixed. Count exits incorrectly and compare the report with the original ledger. Try counting repeat events, then check what happens when few people return.',
  repair: 'Count distinct people against all assignments. Choose 5,000 per group and a variant with at least 15 returns per 100 assigned. Check the uncertainty interval and the return guardrail before recommending a pilot.',
  controls: [
    choice('sample', 'People assigned per version', '100', '1,000', '5,000'),
    choice('measure', 'Version B report', 'Drop 20 exits per 100', 'Count repeat reviews', 'One outcome per person'),
    { key: 'returns', label: 'B returns on day seven per 100 assigned', min: 5, max: 25, step: 1, unit: 'visitors', hint: 'Only activated visitors can return in this exercise.' }
  ],
  initial: { sample: 0, measure: 2, returns: 16 },
  broken: { sample: 2, measure: 0, returns: 10 },
  fixed: { sample: 2, measure: 2, returns: 16 },
  run(v) {
    const n = [100, 1000, 5000][v.sample!]!
    const b = v.returns!
    const counts = (per100: number) => n / 100 * per100
    const recorded = v.measure === 0 ? 80 : 100
    const events = v.measure === 1 ? 42 : 34
    const clean = v.measure === 2
    const margin = 1.96 * Math.sqrt((30 * 70 + 34 * 66) / n)
    const lower = 4 - margin
    const interval = clean ? `${lower.toFixed(2)} to ${(4 + margin).toFixed(2)} pp` : 'Withheld'
    const ok = clean && n === 5000 && lower > 0 && b >= 15
    const result = !clean ? 'Repair the report. The measured totals disagree with the assignment ledger.'
      : n < 5000 ? 'Wait for the planned sample. Keep the same decision window.'
      : b < 15 ? 'Hold. Activation increased but returns per assignment declined.'
      : 'The fictional pilot rule passes. Monitor longer-term outcomes and privacy before expanding.'
    const metrics = { 'B reported activation': pct(events, recorded), 'B verified activation': '34%', 'Gain interval': interval, 'B returns per assigned': pct(b, 100) }
    const steps = [['Assigned', 100, 100], ['Started', 55, 70], ['Activated', 30, 34], ['Applied a change', 22, 23], ['Returned on day seven', 15, b]] as const
    return {
      ok, result, metrics,
      frames: [
        stage('Assignment ledger', 'Randomly allocate once before showing the design.', 'These supplied group totals are a worked example. Each person stays in one group.', { 'A assigned': n, 'B assigned': n, 'Window': '7 days' }),
        stage('Activation', 'Compare people who started with people who finished.', 'Extra clicks do not guarantee a useful result. Count one completed review per assigned visitor.', { 'A activation': '30%', 'B activation': '34%', 'Gain': '4 percentage points' }, { bars: bars(n, { 'A started': counts(55), 'A finished': counts(30), 'B started': counts(70), 'B finished': counts(34) }) }),
        stage('Report audit', 'Reconcile B with the original assignments.', v.measure === 0 ? 'Lost exits shrink the denominator.' : v.measure === 1 ? 'Eight repeat completions per hundred inflate the numerator.' : 'Both counts reconcile. Proceed to the comparison.', { 'Counted outcomes': counts(events), 'Reported group': counts(recorded), 'Reported rate': pct(events, recorded) }, { tone: tone(clean), code: `${counts(events)} ÷ ${counts(recorded)} = ${pct(events, recorded)}` }),
        stage('Return visits', 'Check day-seven retention and the guardrail.', 'Returning and applying a change are separate outcomes after activation. Only the guardrail uses everyone assigned.', { 'A retained': '50%', 'B retained': pct(b, 34), 'A returns per assigned': '15%', 'B returns per assigned': pct(b, 100) }, { bars: bars(n, { 'A returned': counts(15), 'B returned': counts(b) }), tone: tone(b >= 15) }),
        stage('Decision', result, 'The range is in percentage points (pp). Resolve counting errors before interpreting an interval. An inconclusive interval can include both benefit and harm.', metrics, { tone: tone(ok), ...(clean && { code: `4 ± 1.96 × √((30 × 70 + 34 × 66) ÷ ${n}) pp` }) })
      ],
      table: { headers: ['Verified ledger', 'A people', 'B people'], rows: steps.map(([label, a, value]) => [label, counts(a), counts(value)]) }
    }
  },
  questions: [
    { prompt: 'B has 34 activations and 100 assigned. Twenty exits disappear. What happens to reported activation?', options: ['It stays 34%', 'It rises to 42.5%', 'It falls to 14%'], answer: 1, feedback: ['The ledger stays at 34%. The incomplete report divides by fewer people.', '34 divided by 80 is 42.5%. Nobody gained value from the missing rows.', 'The lost rows were exits, so activations stay at 34.'] },
    { prompt: 'A has 30 activated and 15 of them return, out of 100 assigned. What is retention among activated visitors?', options: ['15%', '30%', '50%'], answer: 2, feedback: ['This uses everyone assigned.', 'This is the activation rate.', '15 of the 30 activated people returned.'] },
    { prompt: 'A button attracts more clicks but fewer people return per assignment. The return guardrail forbids a loss. Decide.', options: ['Hold and investigate the decline', 'Ship because clicks increased', 'Drop exits and recalculate'], answer: 0, feedback: ['Check the full journey and ask why people left.', 'Clicks are an intermediate step.', 'Excluding exits biases the comparison.'] }
  ],
  interview: { prompt: 'How do you protect a product decision from a tracking error?', answer: 'Define unique assignment and outcome windows in advance. Reconcile event counts to an independent ledger, investigate missing exits and duplicates, report uncertainty and check return and harm thresholds before recommending rollout.', followUp: 'Why might conditioning on activation change the people compared?' },
  sources: [['statsmodels · Intervals for two independent proportions (Wald difference)', 'https://www.statsmodels.org/stable/generated/statsmodels.stats.proportion.confint_proportions_2indep.html'], ['Microsoft Research · Diagnosing sample ratio mismatch', 'https://www.microsoft.com/en-us/research/articles/diagnosing-sample-ratio-mismatch-in-a-b-testing/'], guide]
})
