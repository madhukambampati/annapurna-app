import type { Experiment, Run, Values } from '../types'
import { bar, read, timeout, trace } from './shared'

/** One read-only status request. The backend rejects calls that begin before
 * recovery. Every attempt uses a slice of one end-to-end deadline. */
function retryRun(v: Values): Run {
  const { step, frames } = trace()
  const limit = read(v, 'attempts', 5, 1), wait = read(v, 'wait', 2)
  const cap = read(v, 'timeout', 500, 1), recovery = read(v, 'recover', 1200)
  const budget = 1000
  const rows: (string | number)[][] = []
  let now = 0, ok = false
  const current = () => ({ 'Time used': now + ' ms', 'Time left': (budget - now) + ' ms', Requests: rows.length })
  const bars = () => [bar('Elapsed ms', now, budget), bar('Budget ms', budget, budget)]
  step('Client', 'Request order status', 'A read-only GET can be repeated safely. A single deadline limits the time the user spends waiting.', { state: { ...current(), 'Attempt budget': limit, 'Service recovery': recovery + ' ms', 'Per-call limit': cap + ' ms', Delay: ['None', 'Doubling', 'Jitter'][wait]! }, code: 'GET /orders/18', bars: bars() })
  for (let i = 0; i < limit && now < budget; i++) {
    const start = now
    const busy = start < recovery
    const serverTime = busy ? 50 : 120
    const spent = Math.min(budget - now, cap, serverTime)
    const expired = spent < serverTime
    const response = expired ? 'Timeout' : busy ? '503 busy' : '200 OK'
    now += spent
    rows.push([i + 1, start, spent, response])
    ok = !expired && !busy
    step('Order API', 'Attempt ' + (i + 1) + ' · ' + response,
      expired ? 'The wait ended before a reply arrived. The server can still be working.'
        : busy ? 'This call started during the outage. The server responded that it was temporarily unavailable.'
          : 'The call started after recovery and the reply arrived inside both time limits.',
      { state: { Start: start + ' ms', 'Time waiting': spent + ' ms', Reply: response }, metrics: current(), bars: bars(), tone: ok ? 'ok' : 'warn' })
    if (ok || i + 1 === limit || now >= budget) break
    // A published fixture makes the same jitter sequence reproducible on rewind.
    const base = 100 * 2 ** i
    const requested = wait === 2 ? Math.round(base * [0.8, 0.6, 0.9, 0.7][i]!) : wait === 1 ? base : 0
    const pause = Math.min(requested, budget - now)
    now += pause
    step('Retry scheduler', 'Wait ' + pause + ' ms', now >= budget ? 'The next delay uses the remaining time. Stop at the overall deadline.'
      : wait === 2 ? 'Use a different fraction of each growing delay so clients can spread out.' : wait ? 'Double the delay after each failure to give the server time to recover.' : 'Immediate retries spend attempts while the server may still be unavailable.',
    { state: { 'Planned delay': requested + ' ms', 'Actual delay': pause + ' ms' }, metrics: current(), bars: bars() })
  }
  const result = ok ? 'Order status arrived after ' + rows.length + ' request(s) in ' + now + ' ms.'
    : now >= budget ? 'The one-second deadline expired. Surface a temporary error and stop.' : 'Attempt limit reached. Check the service recovery time and allow at least 120 ms for a healthy reply.'
  step('Client', ok ? 'Display status' : 'Stop sending', result, { state: current(), tone: ok ? 'ok' : 'error' })
  return { frames, ok, result, metrics: current(), table: { headers: ['Attempt', 'Start ms', 'Wait ms', 'Observed'], rows } }
}

export const retries: Experiment = {
  id: 'retry-timeout', sim: 10, title: 'Fit retries inside one deadline', minutes: 14, level: 'Intermediate',
  concepts: ['Timeout management', 'Exponential backoff', 'Jitter', 'Rate limiting', 'Retry strategies', 'HTTP and REST'],
  definition: 'A timeout limits how long a caller waits for one reply. A retry sends another request. A deadline limits the entire operation, including every pause.',
  purpose: 'Choose when to try again so a brief outage can recover without making the customer wait indefinitely.',
  analogy: 'You can call a busy desk three times in succession or leave gaps. Both plans use three calls, but only the second gives the desk time to clear.',
  example: 'An order lookup recovers at 300 milliseconds. Failed calls take 50 ms. With immediate retries, three calls start at 0, 50 and 100 ms. Pauses of 100 and 200 shift them to 0, 150 and 400 ms.',
  mechanics: [
    'HTTP carries a request and a response. A REST service can expose an order as a resource at /orders/18. GET asks to read it. A 503 means temporarily unavailable, while 429 signals too many requests.',
    'Exponential backoff doubles the pause each time. Jitter varies that pause to reduce bursts from many clients retrying together. Respect a server’s Retry-After instruction when present. If it exceeds the budget, stop.',
    'Use measured latency to set a per-attempt cap and check the remaining deadline before each call. Retrying at multiple layers multiplies load. Make one layer responsible and retry writes only when safe.',
  ],
  mistake: 'A 100 ms timeout fails even after recovery if a healthy reply needs 120 ms. More identical attempts cannot fix that.',
  tradeoff: 'Long pauses save load but can miss a deadline. This model uses fixed service times, a 1,000 ms deadline and repeatable jitter fractions of 80%, 60%, 90% and 70%. Real clients vary them independently.',
  task: 'Set recovery to 300 ms. Try three immediate requests, then double the pause. Predict the start of each call and check the timeline.',
  repair: 'Allow at least 120 ms per attempt. Use three attempts with doubling pauses and 300 ms recovery. Look for a 200 reply at 520 ms.',
  controls: [
    { key: 'recover', label: 'Service recovers at', min: 0, max: 1200, step: 50, unit: 'ms' },
    { key: 'timeout', label: 'Per-attempt timeout', min: 50, max: 500, step: 10, unit: 'ms' },
    { key: 'attempts', label: 'Maximum attempts', min: 1, max: 5, unit: 'calls' },
    { key: 'wait', label: 'Pause between calls', options: ['None', 'Double from 100 ms', 'Double with jitter'] },
  ],
  initial: { recover: 0, timeout: 200, attempts: 3, wait: 1 }, broken: { recover: 300, timeout: 200, attempts: 3, wait: 0 },
  fixed: { recover: 300, timeout: 200, attempts: 3, wait: 1 }, run: retryRun,
  questions: [
    { prompt: 'A 50 ms failure, 100 ms pause and another 50 ms failure precede a 200 ms pause. When does attempt three begin?', options: ['300 ms', '400 ms', '520 ms'], answer: 1, feedback: ['Include the two failed calls.', '50 + 100 + 50 + 200 = 400.', '520 includes a 120 ms reply after the start.'] },
    { prompt: 'The server asks you to wait two seconds. You have 300 ms left. What should the client do?', options: ['Retry instantly', 'Wait two seconds inside the same deadline', 'Stop and report a temporary error'], answer: 2, feedback: ['An instant retry ignores the rate limit.', 'Two seconds exceeds the remaining budget.', 'End this attempt. A later authorised request can respect the wait.'] },
  ],
  interview: { prompt: 'Why can a tighter timeout increase load?', answer: 'If callers stop waiting while the server still works, retries overlap the original calls. Inspect tail latency and downstream requests per user action. Cap attempts and the whole deadline.', followUp: 'How would you prevent mobile clients from retrying at the same instant?' },
  sources: [timeout, ['IETF · HTTP semantics and idempotent methods', 'https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2']],
}

function circuit(v: Values): Run {
  const { frames, step } = trace()
  const threshold = read(v, 'threshold', 4), outage = read(v, 'outage', 6)
  const cooldown = read(v, 'cooldown', 3, 1)
  const fallback = read(v, 'cached', 1) === 1
  const rows: (string | number)[][] = []
  let consecutive = 0, nextProbe = 0, calls = 0, blocked = 0, stale = 0, failures = 0
  const stats = () => ({ 'API calls': calls, 'Blocked locally': blocked, 'Provider failures': failures, 'Stale views': stale })
  step('Shop', 'Request one catalogue page each second', 'A circuit breaker watches a downstream service. Closed means normal calls can pass.', { state: { State: threshold ? 'Closed' : 'Off', 'Open after': threshold || 'Disabled', 'Arrivals skipped per trip': cooldown, Fallback: fallback ? 'Cached' : 'Off', 'Available from': outage + ' s' } })
  for (let t = 0; t < 10; t++) {
    const probe = nextProbe > 0 && t === nextProbe
    const pass = nextProbe <= t
    const success = pass && t >= outage
    if (!pass) blocked++
    else {
      calls++
      if (success) { consecutive = 0; nextProbe = 0 }
      else {
        failures++
        consecutive++
        if (threshold && consecutive >= threshold) nextProbe = t + cooldown + 1
      }
    }
    if (!success && fallback) stale++
    const state = !threshold ? 'Off' : nextProbe ? 'Open' : 'Closed'
    const view = success ? 'Fresh' : fallback ? 'Cached · stale' : 'Unavailable'
    const path = !pass ? 'Blocked' : probe ? 'Half-open probe' : 'Ordinary call'
    rows.push([t, path, state, view])
    step('Circuit breaker', t + ' s · ' + path,
      !pass ? 'The open circuit skips this request. Give the dependency time to recover.'
        : success ? probe ? 'The single trial succeeds. Close the circuit and resume ordinary traffic.' : 'The service returns fresh data. Reset the consecutive failure counter.'
          : nextProbe ? 'The failure opens the circuit. Skip ' + cooldown + ' arrival(s), then test recovery.' : 'The request reached the failing provider. Count this failure.',
      { state: { 'After request': state, 'Next probe': nextProbe ? nextProbe + ' s' : '—', 'User sees': view }, metrics: stats(),
        bars: [bar('Sent', calls, 10), bar('Blocked', blocked, 10)], tone: success ? 'ok' : fallback ? 'warn' : 'error' })
  }
  const protectedService = outage < 3 || blocked > 0
  const ok = nextProbe === 0 && protectedService && (!failures || fallback)
  const result = nextProbe ? 'No successful recovery probe yet. Inspect the next probe time.'
    : !protectedService ? 'The provider received the full outage load. Open sooner to shed traffic.'
      : !ok ? 'The shop showed an unavailable page. Enable a clearly labelled cached catalogue for this read.'
        : 'Fresh reads are flowing. ' + blocked + ' request(s) avoided the provider and ' + stale + ' used labelled older data.'
  return { frames, ok, result, metrics: stats(), table: { headers: ['Second', 'Route', 'After', 'Display'], rows } }
}

export const breaker: Experiment = {
  id: 'circuit-breaker', sim: 11, title: 'Protect a shop during an outage', minutes: 13, level: 'Intermediate',
  concepts: ['Circuit breakers', 'Graceful degradation', 'Fallback strategies', 'Caching', 'Cascading failures'],
  definition: 'A circuit breaker temporarily stops calls to a failing dependency. A fallback gives the user a safe alternative while the service recovers.',
  purpose: 'Slow calls can occupy every worker and spread a failure across services. Rejecting some calls locally leaves capacity for other work.',
  analogy: 'A station closes the entrance to a crowded platform. Staff let one passenger through to check conditions before reopening.',
  example: 'After two failed catalogue calls the shop skips two arrivals. A trial call checks recovery. While waiting it shows an older catalogue with a visible warning.',
  mechanics: [
    'Closed allows calls and counts consecutive failures. Open skips calls. Half-open admits one probe here. Success clears the count. A failed probe restarts the waiting period.',
    'A cache keeps a copy of earlier data. It can preserve a browsing experience during an outage. Revalidate the current price and stock at checkout. Never show a cached receipt as proof of a new purchase.',
    'Monitor how many calls failed remotely, how many the breaker blocked and how many views were stale. A healthy-looking page can hide a broken dependency.',
  ],
  mistake: 'A blocked call never reached the provider. Counting it as a successful provider response hides the incident.',
  tradeoff: 'This shop requires a labelled fallback, at least one blocked call for outages of three seconds or longer and recovery by second nine. Other systems use time windows, minimum volumes and several trial calls.',
  task: 'Make the service unavailable for four seconds. Compare disabled protection with a threshold of two. Find the first half-open call and inspect the user view.',
  repair: 'Open after two failures, skip two arrivals and serve a labelled cached page. At second four verify a successful probe and resumed fresh reads.',
  controls: [
    { key: 'outage', label: 'Outage duration', min: 0, max: 6, unit: 'seconds' },
    { key: 'threshold', label: 'Open after', options: ['Breaker off', '1 failure', '2 failures', '3 failures', '4 failures'] },
    { key: 'cooldown', label: 'Skip while open', min: 1, max: 3, unit: 'arrivals' },
    { key: 'cached', label: 'Fallback', options: ['Unavailable page', 'Labelled cached catalogue'] },
  ],
  initial: { outage: 0, threshold: 2, cooldown: 2, cached: 1 }, broken: { outage: 4, threshold: 0, cooldown: 2, cached: 0 },
  fixed: { outage: 4, threshold: 2, cooldown: 2, cached: 1 }, run: circuit,
  questions: [
    { prompt: 'Calls at seconds 0 and 1 fail. The breaker skips two arrivals. When is the first probe?', options: ['Second 2', 'Second 3', 'Second 4'], answer: 2, feedback: ['Second 2 is the first blocked call.', 'Second 3 is still blocked.', 'Seconds 2 and 3 are skipped before the probe at 4.'] },
    { prompt: 'Which fallback is reasonable for a store?', options: ['Show a dated catalogue and verify prices before charging', 'Confirm payment from cache', 'Treat blocked calls as fresh'], answer: 0, feedback: ['The date communicates the limitation and checkout verifies financial data.', 'A cached response belongs to an earlier payment.', 'No new provider response exists.'] },
  ],
  interview: { prompt: 'How can a breaker delay recovery?', answer: 'An open breaker does not learn the provider recovered until a probe is allowed. Tune the delay against recovery time, measure blocked traffic and test failed probes.', followUp: 'What happens if every server probes at the same time?' },
  sources: [['Azure Architecture Center · Circuit breaker', 'https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker'], timeout],
}
