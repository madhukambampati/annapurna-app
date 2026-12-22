import type { Experiment, Frame } from '../types'
import { bar, check, choose, percent, slider, sre, trace } from './helpers'
import { distribution } from './statistics'

export const dashboard: Experiment = {
  id: 'observability-dashboard', sim: 28, level: 'Intermediate', title: 'Spot the missing slow requests', minutes: 15,
  concepts: ['Metrics','Dashboards','Alerts','Alert fatigue','Missing telemetry','Latency monitoring','Variance','Outliers','Averages vs percentiles','P50, P95 and P99'],
  definition: 'A metric summarizes measured events. An observability dashboard puts several metrics side by side so you can see whether a service is doing useful work and whether the measurements are complete.',
  purpose: 'Catch slow or failed requests even when the average looks fine. Check the measurement pipeline before trusting a quiet alert.',
  analogy: 'A delivery report that omits the last van may look excellent precisely because that van was delayed.',
  mechanics: [
    'This window contains 100 requests. The last group waits longer. A separate receipt counter says how many were expected. A missing batch removes its timings and error records from the dashboard.',
    'The mean divides total time by observed requests. Variance averages squared distances from that mean across this window. A single unusually slow request, called an outlier, can pull both upward.',
    'Sort observed times. The nearest-rank P95 is the time in position 95 of 100, or position 86 of 90 after rounding up. P50 and P99 use the same rule. A percentile describes this sample. An isolated maximum may sit above P99.',
    'Page someone for action on user harm or missing measurements. Repeated low-value interruptions cause alert fatigue. Tune the rule and send diagnostic details to a dashboard.'
  ],
  example: 'With 92 requests at 100 ms and eight at 900 ms the mean is 164 ms. P95 is 900 ms. Losing the last ten samples hides all eight slow requests.',
  mistake: 'A zero error count with no observations is unknown health. Percentiles from individual servers also cannot simply be averaged to get the fleet percentile.',
  tradeoff: 'Nearest rank is one convention. Real dashboards often approximate percentiles from buckets. Keep bucket boundaries close to the thresholds you act on.',
  task: 'Show how a mean-only alarm misses eight slow requests. Use a P95 alarm and an independent receipt count. Restore the feed and bring P95 to 300 ms or less with zero observed errors.',
  repair: 'Choose the complete feed and P95. Bring slow requests down to 250 ms. The final review checks the entire window.',
  controls: [slider('slow','Slower requests at the end',1,20,'requests'),slider('ms','Slower duration',150,2000,'ms',50),choose('loss','Measurement feed','Complete','Last ten missing','Disconnected'),choose('alert','Latency alert above 300 ms','Mean','P95')],
  initial: {slow:8, ms:900, loss:0, alert:0}, broken: {slow:8, ms:900, loss:1, alert:1}, fixed: {slow:8, ms:250, loss:0, alert:1},
  run(v) {
    const reports = [100,90,0][v.loss!]!
    const observed: number[] = []
    const frames: Frame[] = [], rows: (string|number)[][] = []
    for (let batch = 1; batch <= 10; batch++) {
      const samples = Array.from({length:10}, (_,i) => (batch-1)*10+i >= 100-v.slow! ? v.ms! : 100)
      const received = batch*10 <= reports
      if (received) observed.push(...samples)
      const slow = samples.filter(t => t>100).length
      rows.push([batch,10,received ? 10 : 0,slow,received ? slow : 'Unknown'])
      const d = distribution(observed)
      frames.push({
        actor: `Batch ${batch}`, action: received ? 'Add ten request timings' : 'Ten receipts, no timings',
        state: { 'Expected so far': batch*10, Observed: observed.length, 'Running P95': d ? d.p95+' ms' : 'Not assessed' },
        why: received ? `${slow} slower requests in this batch. Sort all recorded durations before finding a percentile.` : 'The independent receipt count keeps rising. A gap can hide the worst requests.',
        bars: [bar('Observed',observed.length,100),bar('Missing',batch*10-observed.length,100)], tone: received ? undefined : 'warn'
      })
    }
    const d = distribution(observed), failed = observed.filter(t=>t>1000).length
    const metrics = {
      Coverage: percent(reports/100), Mean: d ? d.mean.toFixed(1)+' ms' : 'Not assessed',
      Variance: d ? d.variance.toFixed(1)+' ms²' : 'Not assessed', P50: d ? d.p50+' ms' : 'Not assessed',
      P95: d ? d.p95+' ms' : 'Not assessed', P99: d ? d.p99+' ms' : 'Not assessed', 'Timeout rate': percent(reports ? failed/reports : null)
    }
    const paged = Boolean(d && (v.alert ? d.p95 : d.mean) > 300)
    const ok = !!d && reports === 100 && !failed && v.alert === 1 && !paged
    const result = reports !== 100 ? 'Raise a separate missing-data alert. The incomplete sample cannot clear the service.' :
      failed ? 'Some responses missed the one-second client deadline. Check timeouts even if the percentile passes.' :
      !v.alert ? 'Use the required P95 alarm. The mean can hide a slow tail.' : paged ? 'P95 exceeds 300 ms. Investigate the slower requests.' : 'All receipts matched, P95 met the target and no response missed the one-second deadline.'
    frames.push({actor:'On call', action:'Compare the alert with the evidence', state:{ 'Latency alert': !d ? 'Not assessed' : paged ? 'Raised' : 'Quiet', 'Receipt alert': reports<100 ? 'Raised':'Quiet', 'Client deadline':'1,000 ms' },
      why:result, metrics, tone:ok ? 'ok':'error'})
    return {ok,frames,metrics,result,table:{headers:['Batch','Expected','Reported','Actual slower','Reported slower'],rows}}
  },
  questions: [
    check('Of 100 times, 99 are 80 ms and one is 4,000 ms. What is nearest-rank P99?', ['80 ms','4,000 ms','2,040 ms'],0,['Position 99 is still 80 ms. Check the maximum too.','That is position 100.','Nearest rank picks one observed time.']),
    check('Only 90 of 100 samples arrived. The visible error rate fell. What comes first?', ['Celebrate recovery','Check which records are missing','Disable alarms'],1,['The remaining ten could be failures.','Compare receipts and telemetry by batch before accepting the drop.','You would hide the evidence gap.'])
  ],
  interview: { prompt:'Why report tail latency with coverage?', answer:'A few slow requests may be invisible in the mean, and missing slow observations can bias even a high percentile. Check an independent count, timeouts and P95 together.',followUp:'When would P99 hide real harm?' },
  sources: [sre, ['NIST · Measures of scale','https://www.itl.nist.gov/div898/handbook/eda/section3/eda352.htm']]
}

const spanId = (n:number) => (24000+n).toString(16).padStart(16,'0')
const traceId = '91b25a913e5a4d0499240f0218dc0a10'

export const distributed: Experiment = {
  id:'distributed-trace',sim:29,level:'Intermediate',title:'Follow one checkout across services',minutes:14,
  concepts:['Distributed tracing','OpenTelemetry fundamentals','Trace IDs','Correlation IDs','Spans','Structured logging','Logging','Error monitoring'],
  definition:'A trace follows one request across services. Each timed operation is a span. A log records one event. Structured logs give events named fields so you can find related work.',
  purpose:'Find how much parallel work really delays a checkout and recover a broken trace when IDs stop travelling with requests.',
  analogy:'A parcel tracking number connects scans at several depots. Each depot also has its own receipt number. A purchase may need several different parcels.',
  mechanics:[
    'The trace ID links spans from one request. A span ID identifies an operation and its parent ID connects it to the caller. A separate order correlation ID can connect different traces, including a retry.',
    'OpenTelemetry provides conventions and tools to collect and export signals. Instrumented callers pass context to the next service, for example in an HTTP traceparent header. Here one service deliberately loses it.',
    'Checkout spends 20 ms before starting stock and tax lookups together, then 10 ms assembling a reply. It waits for the longer branch up to a 400 ms deadline. The simulated tax service may keep running after a timeout.'
  ],
  example:'Stock takes 160 ms and tax takes 200 ms. The user waits 20 + 200 + 10 = 230 ms. Adding both parallel durations would double count overlapping work.',
  mistake:'A short parent does not prove that all child work finished. Client deadlines can end waiting without cancelling the remote operation.',
  tradeoff:'Full traces can be expensive. Sampling may omit failures. Keep sensitive payloads out of attributes, and correlate with independent request counters.',
  task:'Break propagation to tax. Compare the two trace IDs and the order ID. Reconnect the trace and finish checkout within 330 ms.',
  repair:'Carry context into both lookups. Keep each branch at or below 300 ms and verify the parent response.',
  controls:[slider('stock','Stock lookup',50,350,'ms',10),slider('tax','Tax lookup',50,650,'ms',10),choose('drop','Tax call context','Propagated','Lost at boundary')],
  initial:{stock:160,tax:200,drop:0},broken:{stock:160,tax:540,drop:1},fixed:{stock:160,tax:260,drop:0},
  run(v) {
    const stock=v.stock!, tax=v.tax!, lost=Boolean(v.drop)
    const wait=Math.min(400,Math.max(stock,tax)), timing=wait+30
    const timeout=tax>400, ok=!lost && timing<=330
    const other='62524befc96640d299240f0218dc0a11'
    const entries=[
      {id:1,name:'checkout',at:0,end:timing,parent:'root',trace:traceId,detail:'The parent waits for both operations, bounded by its deadline.'},
      {id:2,name:'stock',at:20,end:20+stock,parent:spanId(1),trace:traceId,detail:'Stock availability starts after 20 ms of preparation.'},
      {id:3,name:'tax',at:20,end:20+tax,parent:lost?'root':spanId(1),trace:lost?other:traceId,detail:lost?'Tax begins a different trace. Order O-24 still links the logs.':'Tax overlaps stock. Both have the checkout parent.'}
    ]
    const rows=entries.map(e=>[e.name,e.at,e.end,e.end-e.at,e.parent,e.trace.slice(0,8)])
    const frames:Frame[]=entries.map(e=>({
      actor:e.name,action:`Inspect span at ${e.at} ms`,state:{Span:spanId(e.id),Parent:e.parent,'Trace ID':e.trace,'Order ID':'O-24'},
      why:e.detail,code:JSON.stringify({event:'span.start',service:e.name,trace_id:e.trace,span_id:spanId(e.id),order:'O-24',at_ms:e.at},null,2),
      bars:[bar('Start offset',e.at,700),bar('Finish offset',e.end,700)],tone:lost&&e.id===3?'warn':undefined
    }))
    const metrics={'Trace count':lost?2:1,'User wait':timing+' ms','Parent status':timeout?504:200,'Branch waited on':stock===tax?'Both':stock>tax?'Stock':'Tax'}
    const result=lost?'Lost context split one request into two traces. Restore propagation and recheck timing.':timeout?'The parent returned an error while tax continued. Inspect the tax dependency.':ok?'A single trace connects all three spans and the customer wait is within budget.':'Checkout succeeded but exceeded the timing budget.'
    frames.push({actor:'Gateway',action:`Respond at ${timing} ms`,state:metrics,why:result,tone:ok?'ok':'warn'})
    if(20+tax>timing) frames.push({actor:'Tax',action:`Finish late at ${20+tax} ms`,state:{'Wait ended at':'420 ms','Late by':(tax-400)+' ms'},why:'The client has left. Cancelling downstream work requires explicit support.',tone:'warn'})
    return {ok,result,metrics,frames,table:{headers:['Span','Start ms','End ms','Length ms','Parent','Trace prefix'],rows}}
  },
  questions:[
    check('Stock takes 250 ms and tax 200 ms. What is the total wait?', ['480 ms','250 ms','280 ms'],2,['The lookups overlap.','Include 30 ms of parent work.','20 + max(250,200) + 10 = 280.']),
    check('Which field can connect retries that start separate traces?', ['Order correlation ID','Span ID','Duration'],0,['The same order can have many requests.','Each operation has its own span.','Equal timings can be coincidental.'])
  ],
  interview:{prompt:'How would you diagnose an apparently missing dependency?',answer:'Compare the caller and service logs using a safe order ID. Check context propagation, sampling and export health. A second root with matching time and order can point to lost context.',followUp:'How would you keep personal details out of a trace?'},
  sources:[trace,['W3C · Trace Context','https://www.w3.org/TR/trace-context/']]
}
