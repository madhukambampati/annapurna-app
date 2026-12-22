import { bars, choice, model, pct, stage, tone } from './shared'

const syllabus: [string,string] = ['ISTQB · Foundation level syllabus', 'https://www.istqb.org/certifications/certified-tester-foundation-level']

// Each price is expressed in whole credits. A valid order has at least one item.
const mutations = ['Correct', 'Reject exactly 50', 'Use first item only', 'Discount twice'] as const
function quote(prices: number[], member: boolean, candidate: number) {
  const sum = candidate === 2 ? prices[0]! : prices.reduce((a,b) => a+b, 0)
  const eligible = member && (candidate === 1 ? sum > 50 : sum >= 50)
  return sum - (eligible ? candidate === 3 ? 20 : 10 : 0)
}
function probe(candidate: number, suite: number, price: number) {
  const total = (items: number[], member = true) => quote(items, member, candidate)
  const cases: [string, number, number][] = [['Ordinary member', 30, total([30])]]
  if (suite >= 1) {
    for (const amount of [49, 50, 51]) {
      cases.push([`Member ${amount}`, amount === 49 ? 49 : amount - 10, total([amount])])
      cases.push([`Guest ${amount}`, amount, total([amount], false)])
    }
  }
  if (suite >= 2) {
    // Bound the generated space. Verify a property independently of the branch under test.
    for (let n = 1; n <= 100; n++) {
      const saving = n - total([n])
      cases.push([`Saving on ${n}`, 1, Number(saving === 0 || saving === 10)])
    }
  }
  if (suite >= 3) {
    cases.push(['Swap items', total([price, 20]), total([20, price])])
    cases.push(['Combine items', total([price, 20]), total([price + 20])])
  }
  const failures = cases.filter(([,want,got]) => want !== got)
  return { count: cases.length, failures }
}

export const design = model({
  id: 'test-design', sim: 0, title: 'Would your tests catch the wrong price?', minutes: 19, level: 'Intermediate',
  concepts: ['Test design', 'Decision tables', 'Boundary value analysis', 'Equivalence partitioning', 'Mutation testing', 'Metamorphic testing', 'Property-based testing', 'Risk-based testing', 'AI-generated code validation'],
  definition: 'Test design means choosing situations that could expose a wrong result. Mutation testing changes one rule on purpose to see whether those tests notice.',
  purpose: 'An AI coding assistant wrote a discount function. Test the written pricing rule independently before rewarding a passing test suite.',
  analogy: 'To check a cashier’s training, hand over a basket that qualifies by exactly one credit. Swap the order of the items. The bill should stay the same.',
  mechanics: [
    'Members save 10 credits on orders of at least 50. Group equivalent totals below and above the threshold. Check the boundary with 49, 50 and 51. A decision table crosses low and qualifying orders with guest and member. Of those four combinations, only a qualifying member saves.',
    'An assertion compares the result with an expected value. Start from the business rule. Reusing a generated formula to calculate its own expected answer can reproduce its mistake.',
    'Property-based tests generate inputs and check a rule on each one. Try single prices 1 through 100. Savings must be zero or ten. A program that always charges full price also satisfies this weak property. Keep examples with known answers.',
    'Metamorphic testing checks a relationship across runs. Swapping items or combining two prices into one should leave this discount unchanged. If the first item alone determines the sum, the order matters.',
    'Run the same checks on deliberately changed versions called mutants. Count which changes the tests detect. A surviving change might expose an untested case or behave identically for all legitimate inputs. Review it before adding checks.'
  ],
  example: 'An order of 30 and 20 qualifies exactly. The customer owes 40. A strict greater-than comparison charges 50. A single-item example of 30 still passes.',
  mistake: 'Executing a line cannot show that anyone checked its result. Even detecting every supplied mutant covers only the mistakes modelled here.',
  tradeoff: 'Generated and mutation tests cost extra work. Prioritise rules that can overcharge many customers. Explore refunds, rounding and quantity limits separately before making a broader claim.',
  task: 'Run one example against each candidate. Add boundaries and see which fault survives. Turn on the generated property and then the relationship checks. Predict the two totals after swapping.',
  repair: 'Select the correct implementation and the complete suite. Confirm the real candidate passes and all three deliberate faults are caught.',
  controls: [
    choice('code', 'Pricing candidate', ...mutations),
    choice('suite', 'Accumulated checks', 'One example', '+ Member and guest boundaries', '+ Generated savings property', '+ Swap and combine items'),
    { key: 'price', label: 'First item, paired with 20', min: 25, max: 60, step: 5, unit: 'credits' }
  ],
  initial: { code: 1, suite: 1, price: 30 },
  broken: { code: 2, suite: 0, price: 30 },
  fixed: { code: 0, suite: 3, price: 30 },
  run(v) {
    const price = v.price!
    const suite = v.suite!
    const results = mutations.map((_, i) => probe(i, suite, price))
    const run = results[v.code!]!
    const detected = results.slice(1).filter(item => item.failures.length > 0).length
    const failure = run.failures[0]
    const left = quote([price, 20], true, v.code!)
    const right = quote([20, price], true, v.code!)
    const ok = !failure && detected === 3
    const metrics = { 'Checks per candidate': run.count, 'Candidate failures': run.failures.length, 'Mutations detected': `${detected}/3`, 'Mutation score': pct(detected, 3) }
    const result = failure ? `Candidate failed “${failure[0]}”. Expected ${failure[1]}, got ${failure[2]}.` : detected < 3 ? 'The selected checks passed, but at least one known defect survives.' : 'All candidate checks pass. The suite also catches each of the three seeded changes.'
    return {
      ok, result, metrics,
      frames: [
        stage('Rule', 'Build an independent decision table.', 'The status and the total both matter. Include each combination before picking boundary values.', { 'Member under 50': 0, 'Member 50+': 10, 'Guest under 50': 0, 'Guest 50+': 0 }, { code: ['sum − 10 if member and sum ≥ 50', 'sum − 10 if member and sum > 50', 'sum = first item only', 'sum − 20 if member and sum ≥ 50'][v.code!]! }),
        stage('Boundary', suite ? 'Check both customers at 49, 50 and 51.' : 'Check one member at 30.', 'A single input below 50 never exercises the discount. At exactly 50, a member should owe 40.', { 'Member at 30': quote([30], true, v.code!), 'Member at 50': suite ? quote([50], true, v.code!) : 'Skipped', 'Guest at 50': suite ? quote([50], false, v.code!) : 'Skipped' }),
        stage('Property', suite >= 2 ? 'Generate 100 single-item orders.' : 'Savings property skipped.', 'For every amount, compare the saving with the allowed set of 0 and 10 credits. This check alone allows a missed discount.', { 'Inputs': suite >= 2 ? 100 : 0, 'Property violations': suite >= 2 ? run.failures.filter(([name]) => name.startsWith('Saving')).length : 'Skipped' }),
        stage('Relationship', suite >= 3 ? 'Swap the items and then combine them.' : 'Cross-run checks skipped.', 'When the rule depends only on the sum, rearranging prices preserves the answer.', { 'Original': suite >= 3 ? left : 'Skipped', 'Swapped': suite >= 3 ? right : 'Skipped', 'Combined': suite >= 3 ? quote([price+20], true, v.code!) : 'Skipped' }, { ...(suite >= 3 && { code: `[${price}, 20] → ${left}\n[20, ${price}] → ${right}`, tone: tone(left === right) }) }),
        stage('Mutation review', result, 'Read the table for the first failing assertion on each build. An undetected faulty build is a reason to improve the tests.', metrics, { tone: tone(ok), bars: bars(3, { 'Detected': detected, 'Survived': 3 - detected }) })
      ],
      table: { headers: ['Version', 'Checks failed', 'First failure'], rows: results.map((item, i) => [mutations[i]!, item.failures.length, item.failures[0]?.[0] ?? 'None']) }
    }
  },
  questions: [
    { prompt: 'A member spends exactly 50. The generated check says “greater than 50”. What happens?', options: ['Correctly pays 40', 'Pays 50 and loses the discount', 'Pays 30'], answer: 1, feedback: ['This needs an inclusive condition.', 'Equality fails a strict comparison.', 'This would require a double discount.'] },
    { prompt: 'Which test is metamorphic?', options: ['Check a guest owes 50', 'Run once without an assertion', 'Compare the same basket before and after reordering'], answer: 2, feedback: ['That checks one known result.', 'No relationship is checked.', 'The expected relation links two runs.'] },
    { prompt: 'All prices save zero or ten. Could a bug still exist?', options: ['Yes, it might never give the discount', 'No, all values passed', 'No, the code ran 100 times'], answer: 0, feedback: ['Always saving zero satisfies that property.', 'The property says nothing about eligibility.', 'More runs cannot compensate for the missing condition.'] }
  ],
  interview: { prompt: 'How would you review tests supplied by the same agent that wrote the code?', answer: 'Derive an independent set of examples from the agreed rule. Test both sides of each boundary, input transformations and deliberate mistakes. Inspect a surviving mutation and verify a real saved result through integration checks.', followUp: 'Would combining two lines still be a valid relation if the discount applied per line?' },
  sources: [syllabus, ['Hypothesis · Generating tests', 'https://hypothesis.readthedocs.io/en/latest/'], ['Stryker · Mutation testing', 'https://stryker-mutator.io/docs/']]
})

export const doubles = model({
  id: 'test-doubles', sim: 0, title: 'Prove a checkout saved one receipt', minutes: 18, level: 'Intermediate',
  concepts: ['Test doubles', 'Mocking', 'Stubbing', 'State transition testing', 'Contract testing', 'Integration testing', 'End-to-end testing', 'Database validation', 'Regression testing', 'Test data management', 'Exploratory testing'],
  definition: 'A test double stands in for a real component. A stub supplies an answer. A mock can check which calls were made and with what arguments.',
  purpose: 'An order screen says “Paid”. Test the message, the request and the stored receipt separately to find out where the evidence stops.',
  analogy: 'A rehearsal partner can read a bank clerk’s lines. Only checking the practice ledger reveals whether the transfer was recorded once.',
  mechanics: [
    'Set up one new order per run. A state transition is a change caused by an event. A pending order can become paid. The same submission repeated should leave it paid with exactly one receipt.',
    'An API is how the screen asks a service to act. This contract promises a successful status and an order identifier. A stub returns both without saving anything. A mock checks the expected call count and identifier. Neither proves storage works.',
    'Integration testing connects the client, service and a disposable store. Check that the saved row belongs to this order and survives a service restart. An end-to-end test also follows the visible journey back to the receipt. Here all components are fictional.',
    'Use exploratory testing to ask new questions while observing the product. Try a second click, an interrupted reply or another customer. Turn a reproducible defect into a regression check that runs on future changes.',
    'When results vary, isolate data and compare timing, requests and records. A late screen update can cause a flaky assertion. Two saved rows for the same operation are a real defect even if the next attempt succeeds.'
  ],
  example: 'A mock expects one request for order R7. A double click sends two. A corrected service can still save only one row. The mock and ledger answer different questions.',
  mistake: 'A response with the correct fields can still describe a missing receipt. A passing mock alone cannot certify a working order service.',
  tradeoff: 'Small isolated tests run quickly. Full journeys offer stronger evidence about real connections and more sources of timing and data variation. Choose the layer that can observe the risk.',
  task: 'Select the service that writes no row and compare the stub, mock and integrated results. Then submit twice. Which layer can verify exactly one saved receipt?',
  repair: 'Run the full journey with an isolated order and the one-receipt service. Replay two clicks. Check that a restart still shows one paid receipt.',
  controls: [
    choice('layer', 'Test layer', 'Stub reply', 'Mock expects one call', 'API and storage', 'Full journey and restart'),
    choice('service', 'Simulated service', 'Success with no write', 'New row per request', 'One receipt per order'),
    choice('clicks', 'Submissions', 'One click', 'Two clicks'),
    choice('fixture', 'Starting data', 'Reused paid order', 'New pending order')
  ],
  initial: { layer: 0, service: 0, clicks: 0, fixture: 1 },
  broken: { layer: 3, service: 1, clicks: 1, fixture: 1 },
  fixed: { layer: 3, service: 2, clicks: 1, fixture: 1 },
  run(v) {
    const live = v.layer! >= 2
    const full = v.layer === 3
    const count = v.clicks! + 1
    const original = v.fixture ? 0 : 1
    let rows = original
    const calls = Array.from({ length: count }, (_, i) => {
      const before = rows
      if (live && (v.service === 1 || v.service === 2 && !rows)) rows++
      return stage(`Request ${i+1}`, live ? 'The order endpoint replies with a receipt.' : 'A test double supplies the reply.', 'The contract check sees a successful status and the expected order ID. The store may tell a different story.', { 'Order': 'R7', 'Before': live ? before : 'Disconnected', 'After': live ? rows : 'Disconnected' }, { code: 'HTTP 200\n{"order":"R7","status":"paid"}' })
    })
    const mockFails = v.layer === 1 && count !== 1
    const ok = full && original === 0 && rows === 1 && count === 2
    const result = original ? 'Restore a fresh order. A previous receipt can make a missing write look correct.'
      : mockFails ? 'The mock expected one call and observed two. Inspect the service separately to see if duplicate writes occurred.'
      : !live ? 'The reply passes. The selected double gives no evidence about saved rows.'
      : rows !== 1 ? `The reply passed but storage contains ${rows} receipts. Exactly one was required.`
      : !full ? 'One receipt exists. Reopen the screen after restarting the service.'
      : !v.clicks ? 'One submission passed. Check the repeated action before deciding.'
      : 'Two requests, one receipt, one paid order visible after restart.'
    const metrics = { 'Requests': count, 'Contract': 'Pass', 'Stored rows': live ? rows : 'Untested', 'Reopened': full ? rows ? 'Paid' : 'Pending' : 'Untested' }
    return {
      ok, result, metrics,
      frames: [
        stage('Fixture', original ? 'Reuse a previously paid order.' : 'Create an isolated order R7.', 'A fixture is the starting data. Reusing paid records can hide a missing write.', { 'Rows before': original, 'State': original ? 'Paid' : 'Pending' }, { tone: original ? 'warn' : 'ok' }),
        ...calls,
        stage('Verification', full ? 'Restart the service and reopen the order.' : live ? 'Read the stored receipt count.' : v.layer ? 'Compare actual calls with the mock.' : 'Inspect the supplied reply.', 'The service loses temporary state on restart. The persistent store retains each saved row.', { 'Mock': v.layer !== 1 ? 'Unused' : mockFails ? 'Failed' : 'Passed', 'Rows for R7': live ? rows : 'Unknown', 'Screen after restart': metrics.Reopened }, { ...(live && { bars: bars(3, { 'Expected rows': 1, 'Actual rows': rows }) }) }),
        stage('Release evidence', result, 'Checking both the reply and the saved effect catches errors that a successful status alone would miss.', metrics, { tone: tone(ok) })
      ],
      table: { headers: ['Evidence', 'Expected', 'Observed'], rows: [['Order before', 'Pending', original ? 'Paid' : 'Pending'], ['Reply ID', 'R7', 'R7'], ['Rows for R7', 1, metrics['Stored rows']], ['Reopened', 'Paid', metrics.Reopened]] }
    }
  },
  questions: [
    { prompt: 'A stub returns a 200 response. What do you know?', options: ['The database contains one receipt', 'The real service is reachable', 'The caller received the supplied response'], answer: 2, feedback: ['The stub bypassed the database.', 'The real service did not receive the call.', 'A fixture can exercise the caller in isolation.'] },
    { prompt: 'A mock fails because two requests arrived. The ledger contains one receipt. What does that mean?', options: ['Call count failed and storage stayed correct', 'Two charges definitely happened', 'Discard the mock result'], answer: 0, feedback: ['Count and effect are separate requirements.', 'A second request can reuse a receipt.', 'Extra calls can still matter for load and user experience.'] },
    { prompt: 'A paid order is reused in every test. What could go unnoticed?', options: ['A slower mouse', 'A service that never saves new receipts', 'An absent response status in the contract check'], answer: 1, feedback: ['The stored fixture provides no timing information.', 'The old row can satisfy a weak existence check.', 'A contract check can still inspect status on the reply.'] }
  ],
  interview: { prompt: 'When should a test use a double and when should it connect the parts?', answer: 'Use a stub for predictable hard-to-arrange replies. Use a mock when call behaviour matters. Test the real boundary with disposable data when the risk is a missing write, wrong owner or duplicate effect. Preserve a small complete journey as release evidence.', followUp: 'How would you replay a timeout after storage committed?' },
  sources: [syllabus, ['Python · Mock objects', 'https://docs.python.org/3/library/unittest.mock.html'], ['Playwright · Test isolation', 'https://playwright.dev/docs/best-practices'], ['Pact · Contract testing', 'https://docs.pact.io/']]
})
