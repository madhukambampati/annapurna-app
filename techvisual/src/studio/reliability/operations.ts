import type { Experiment, Frame } from '../types'
import { bar, check, choose, slider, sre } from './helpers'

export const budgets: Experiment = {
  id:'service-budgets',sim:0,level:'Intermediate',title:'How much downtime can users afford?',minutes:13,
  concepts:['Reliability engineering','Availability','Error budgets','SLI, SLO and SLA','MTTR and MTBF','Disaster recovery'],
  definition:'Availability measures how often a service is usable. A reliability target states how much service users should get over a particular window. An error budget is the shortfall that target allows.',
  purpose:'Use a month of outage records to decide whether to proceed with a rollout or spend time improving recovery.',
  analogy:'A store promises opening hours. A few short closures may fit that promise. A day-long closure can consume the whole month’s allowance at once.',
  mechanics:[
    'The service level indicator (SLI) is the measured fraction of usable minutes. The service level objective (SLO) is the internal target. A service level agreement (SLA) is a customer commitment with defined terms and remedies. This fictional SLA promises 99.5% on the same clock.',
    'A 30-day month has 43,200 minutes. At 99.9% the error budget is 43.2 minutes. Deduct every minute of customer-visible outage. A negative amount signals overspend.',
    'Here mean time to restore (MTTR) is the average visible outage length through verified recovery. Mean time between failures (MTBF) is estimated as total operating time divided by failures. With none observed, neither mean can be estimated from this sample.',
    'A recovery time objective (RTO) limits disruption. A recovery point objective (RPO) limits how much recent data may be lost. Test both with restores and reconciliation. A replica alone can copy a deletion.'
  ],
  example:'Two outages of 25 minutes each exceed a 99.9% internal budget, but still meet this 99.5% customer agreement. Fix recovery before the next change.',
  mistake:'A fast restore of stale data can still break the recovery plan. An average restoration time can also hide a single very long outage.',
  tradeoff:'This time-based indicator assumes full, disjoint outages. Measure good requests or successful user journeys instead when partial or peak-hour failures matter.',
  task:'Test two failures and keep the 99.9% target. Restore each within 30 minutes and lose no more than five minutes of data while staying within budget.',
  repair:'Reduce each outage to 20 minutes and use a tested recovery point no older than five minutes. Verify the remaining budget.',
  controls:[slider('failures','Disjoint outages in 30 days',0,8,'outages'),slider('restore','Recovery per outage',1,90,'min'),slider('age','Lost changes per outage',0,30,'min'),choose('target','Internal objective','99.9%','99.95%','99.99%')],
  initial:{failures:2,restore:25,age:0,target:0},broken:{failures:2,restore:35,age:15,target:0},fixed:{failures:2,restore:20,age:3,target:0},
  run(v) {
    const n=v.failures!, restore=v.restore!, minutes=43200, down=n*restore, budget=[43.2,21.6,4.32][v.target!]!
    const availability=1-down/minutes
    const frames:Frame[]=[{actor:'Policy',action:'Set the monthly allowance',state:{'Window minutes':minutes,'Budget minutes':budget},why:'Multiply all minutes by the allowed fraction of downtime.'}]
    for(let i=1;i<=n;i++) frames.push({actor:`Outage ${i}`,action:'Verify the restore and deduct downtime',
      state:{'Spent minutes':i*restore,'Minutes remaining':(budget-i*restore).toFixed(2),'Lost changes':v.age+' min'},
      bars:[bar('Budget',budget,Math.max(down,budget)),bar('Spent',i*restore,Math.max(down,budget))],
      why:'This restored service is usable again. Check the freshness of the restored records separately.',tone:i*restore>budget?'error':'ok'})
    const metrics={'SLI':(100*availability).toFixed(4)+'%','Budget left':(budget-down).toFixed(2)+' min',MTTR:n?restore+' min':'Not assessed',MTBF:n?((minutes-down)/n).toFixed(1)+' min':'Not assessed',SLA:availability>=.995?'Met':'Missed'}
    const ok=n===2&&restore<=30&&v.age!<=5&&down<=budget
    const result=n!==2?'Use two outages for the recovery exercise.':restore>30?'Recovery misses the 30-minute objective.':v.age!>5?'Too many recent changes were lost. Test a fresher restore point.':down>budget?'The internal budget is overspent even if the agreement holds.':'Both recovery objectives and the monthly service target hold.'
    frames.push({actor:'Recovery review',action:'Check restoration time and lost changes',state:{RTO:n?restore<=30?'Met':'Missed':'Not assessed',RPO:n?v.age!<=5?'Met':'Missed':'Not assessed'},why:'A reliable service must meet time and data-loss constraints separately.'})
    frames.push({actor:'Release manager',action:'Compare with both commitments',state:metrics,why:result,tone:ok?'ok':'warn'})
    return {frames,metrics,ok,result}
  },
  questions:[
    check('Three outages cost 15 minutes each. At 99.9%, what remains?', ['1.8 minutes','Over by 1.8 minutes','28.2 minutes'],1,['45 minutes is more than 43.2.','43.2 minus 45 equals −1.8.','That counts just one outage.']),
    check('A restore finishes in 10 minutes but loses an hour of writes. Which target fails here?', ['RPO','RTO','Neither'],0,['The restore point is too old.','Restoration is within 30 minutes.','Recent data loss exceeds five minutes.'])
  ],
  interview:{prompt:'Would meeting an SLA justify proceeding with a risky release?',answer:'Check the internal objective, budget burn, affected journeys and recovery readiness. A looser contract can hold while users still experience unacceptable disruption.',followUp:'How would you budget for a partial regional outage?'},
  sources:[['Google SRE · Service level objectives','https://sre.google/sre-book/service-level-objectives/'],['AWS · Disaster recovery options','https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html']]
}

export const faults: Experiment = {
  id:'fault-injection',sim:17,level:'Advanced',title:'Can the monitor detect a stalled worker?',minutes:16,
  concepts:['Fault injection','Chaos engineering fundamentals','Positive and negative controls','Synthetic monitoring','Canary checks','Health checks','Heartbeats','Watchdog mechanisms','Silent failures','Resilience','Fault tolerance'],
  definition:'Fault injection deliberately creates a limited failure to test a safeguard. A watchdog is an independent timer that notices when expected signs of progress stop arriving.',
  purpose:'Expose a worker that says it is healthy while its jobs stall, then prove the monitor can recognize failure and recovery without waking the team unnecessarily.',
  analogy:'A station can be open while no trains move. A test journey checks the route and a separate clock notices if scheduled reports disappear.',
  mechanics:[
    'Set a steady-state expectation before the drill. A synthetic canary is a harmless test job sent down the real processing route in this fictional system. Expect one receipt every minute. A heartbeat reports worker progress. The simpler process health check only verifies the worker is alive.',
    'Test the detector with a known failure that must raise an alert (positive control for detection), then a healthy job that must stay quiet (negative control). A disabled or always-on alarm fails these controls.',
    'Stall one worker for two minutes. If its heartbeat age reaches the watchdog threshold, the independent monitor can page and reroute the pending read-only checks to a spare worker. The experiment stops at minute four.',
    'Chaos engineering tests a resilience hypothesis within explicit safety limits. Define who can stop the experiment, protect customer data and verify the system after removing the fault. This lab touches only a simulated worker.'
  ],
  example:'At minute one the heartbeat stops but the process health endpoint stays green. With a two-minute threshold, an alert arrives at minute two. A spare worker can clear the pending jobs.',
  mistake:'Asking a frozen worker to report its own failure creates a blind spot. Use a separate clock and compare expected receipts with actual receipts.',
  tradeoff:'A short deadline can page on normal jitter. Failover needs spare capacity and fencing so only one worker owns a write. This simulation reroutes safe read-only probes.',
  task:'Reject a monitor that always alerts and one that never alerts. Detect the stall by minute two, recover the backlog and verify the alarm clears.',
  repair:'Enable the independent timer at two minutes and use the spare. Watch both controls and the final receipt count.',
  controls:[choose('fault','Worker','Two-minute stall','Healthy throughout'),choose('detector','Detector','Independent timer','Disabled','Always alerts'),slider('limit','Heartbeat age threshold',1,4,'min'),choose('spare','Action on alert','Notify only','Route to spare')],
  initial:{fault:1,detector:0,limit:2,spare:1},broken:{fault:0,detector:1,limit:2,spare:0},fixed:{fault:0,detector:0,limit:2,spare:1},
  run(v) {
    const alarm=(age:number)=>v.detector===2||(!v.detector&&age>=v.limit!)
    const positive=alarm(v.limit!), negative=!alarm(0)
    const frames:Frame[]=[
      {actor:'Positive control',action:'Feed a known gap',state:{Expected:'Alert',Observed:positive?'Alert':'Quiet'},why:'An alert must fire when the heartbeat reaches the threshold.',tone:positive?'ok':'error'},
      {actor:'Negative control',action:'Feed a fresh heartbeat',state:{Expected:'Quiet',Observed:negative?'Quiet':'Alert'},why:'A continuously ringing alarm cannot distinguish a real fault.',tone:negative?'ok':'error'}
    ]
    let age=0, done=0, routed=false, detected=0
    const rows:(string|number)[][]=[]
    for(let minute=1;minute<=4;minute++){
      const stalled=!v.fault&&minute<=2&&!routed
      age=stalled?age+1:0
      if(!stalled) done++
      const page=alarm(age)
      if(stalled&&page&&!detected) detected=minute
      if(page&&v.spare) {routed=true; done=minute}
      const state={'Process health':'Alive','Age before action':age+' min','Alarm':page?'Alert':'Quiet','Receipts after action':`${done} / ${minute}`}
      rows.push([minute,age,page?'Alert':'Quiet',done,minute-done])
      frames.push({actor:`Minute ${minute}`,action:stalled?'Inject a progress stall':routed?'Observe the spare':'Send a canary job',state,
        why:page&&v.spare?'The spare handles outstanding probes immediately. Inspect the next heartbeat.':stalled?'Process health stays green while the job waits.':'One new job completes. Without rerouting, missed probes remain unfulfilled.',
        bars:[bar('Expected',minute,4),bar('Receipts',done,4)],tone:page?'warn':stalled?'error':'ok'})
    }
    const ok=positive&&negative&&!!detected&&done===4&&!alarm(age)
    const result=!positive||!negative?'Detector failed a control. Repair it before trusting the drill.':v.fault?'Healthy baseline recorded. Inject a limited stall.':!detected?'The stall ended before detection. Shorten the threshold.':done<4?'Detection worked but probes are missing. Restore service and account for the backlog.':'Detected the stall, recovered all four checks and confirmed a quiet healthy interval.'
    return {frames,ok,result,metrics:{'Controls passed':Number(positive)+Number(negative),'First detection':detected?`Minute ${detected}`:'None','Missing jobs':4-done},table:{headers:['Minute','Age','Alarm','Done','Missing'],rows}}
  },
  questions:[
    check('Which signal catches a live process that stopped working?', ['A successful process check','A missing canary receipt','No new log entries alone'],1,['The process can still answer health requests.','An expected end-to-end job did not return.','A quiet system can produce few logs.']),
    check('Why send a healthy control?', ['To simulate a fault','To increase capacity','To detect an alarm stuck on'],2,['The failed control supplies that evidence.','It tests detection, not throughput.','A fresh heartbeat should keep the alarm quiet.'])
  ],
  interview:{prompt:'How would you test silent detection safely?',answer:'Define a bounded test stream, expected schedule, independent watchdog, positive and negative controls and an automatic stop. Inject a missed report, verify the alert and account for every missing receipt after recovery.',followUp:'What if the watchdog itself disappears?'},
  sources:[sre,['Principles of Chaos Engineering','https://principlesofchaos.org/'],['Kubernetes · Probes','https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/']]
}

export const incident: Experiment = {
  id:'incident-investigation',sim:40,level:'Production',title:'Why did one in five orders charge twice?',minutes:18,
  concepts:['Incident response','Root cause analysis','Blameless postmortems','Intermittent failures','Partial failures','Cascading failures','Graceful degradation','Fallback strategies','Recovery mechanisms','Failure modes'],
  definition:'An intermittent defect appears on some attempts and vanishes on others. Investigating an incident means limiting harm, preserving evidence and testing a proposed cause against the original failure conditions.',
  purpose:'Decide if a failed checkout test is unreliable or if real duplicate charges occurred. Separate immediate containment from a durable repair.',
  analogy:'A receipt printer occasionally jams after the cashier has taken payment. Paying again might produce a receipt and a second charge.',
  mechanics:[
    'Each of five purchases should create one $100 ledger entry. Use the order ID to join client logs and ledger records. The fifth reply arrives late. The lab uses a repeatable schedule so you can isolate timing.',
    'A deterministic failure repeats under the same complete conditions. A non-deterministic failure can vary across nominally identical trials because timing or other inputs differ. A flaky assertion may misreport a sound product, while an intermittent product defect changes real state.',
    'A partial failure means one stage commits and another fails. Look for a retry and check whether the server reserves one unique operation per intent. A race occurs if competing requests can both check an empty ledger before either writes. Atomic reservation prevents that gap.',
    'Contain uncertain work with a pending receipt and reconciliation. This is graceful degradation. Do not fall back to an uncoordinated second payment service. A retry surge that saturates another service can cascade into a wider outage.'
  ],
  example:'A release team runs five orders. Four appear ordinary. One error might be a test timing problem or a second charge. Compare durable records before estimating customer exposure.',
  mistake:'A clean rerun cannot erase a confirmed charge. One observed duplicate in five is a serious finding, not a guarantee that exactly 20% of future orders will fail.',
  tradeoff:'A repeated key works only within its scope and retention window and for matching inputs. Preserve an audit trail, investigate external effects and reconcile previous duplicates with authorized staff.',
  task:'Inspect the fifth order. Distinguish a duplicated screen receipt from a duplicated charge. Choose the cause of the original incident and a lasting repair. Rerun the same late response.',
  repair:'Check the ledger, preserve the same key for each intent and reserve it atomically. Verify one charge per order despite another timeout. Record an owner for a lost-reply regression test.',
  controls:[choose('source','Evidence','Ledger and client','Client only'),slider('delay','Fifth reply time',100,1000,'ms',100),choose('cause','Diagnosis of original run','Undecided','Test-only duplicate','Lost reply followed by unprotected retry'),choose('action','Next run','Repeat with fresh key','Wait for reconciliation','Reuse atomically reserved key')],
  initial:{source:0,delay:700,cause:0,action:0},broken:{source:1,delay:700,cause:1,action:0},fixed:{source:0,delay:700,cause:2,action:2},
  run(v) {
    const frames:Frame[]=[], rows:(string|number)[][]=[]
    for(let i=1;i<=5;i++){
      const late=i===5
      frames.push({actor:`Order ${i}`,action:late?'Original client timed out at 400 ms':'Original client received confirmation',
        state:{'Client requests':late?2:1,'Reply ms':late?700:120,'Ledger entries':v.source?'Unavailable':late?2:1},
        code:late?'order=5 t=400ms timeout\norder=5 t=401ms retry key=B\norder=5 t=700ms late reply key=A':'order='+i+' status=confirmed',
        why:v.source?'Client events alone cannot prove the final balance.':late?'Both receipts carry this order ID. Compare the operation keys with the earlier successful orders.':'One receipt agrees with one charge.'})
    }
    let charges=0,retries=0
    for(let i=1;i<=5;i++){
      const late=i===5&&v.delay!>400
      const retry=late&&v.action!==1
      const records=retry&&!v.action?2:1
      charges+=records
      if(retry) retries++
      rows.push([i,1+Number(retry),v.source?'Hidden':records,late?(retry?(v.action?'Replayed':'New key'):'Reconciled'):'Confirmed'])
    }
    const ok=!v.source&&v.delay!>400&&v.cause===2&&v.action===2
    const result=v.source?'Get authoritative evidence before making the diagnosis.':v.cause!==2?'Inspect order 5. Which explanation accounts for the two ledger records?':v.delay!<=400?'The test never crossed the client deadline. Restore the late response.':!v.action?'The second key permits a second charge. Contain the harm.':v.action===1?'Reconciliation safely contains this case. Now test the retry path itself.':'Five intents, five charges, one safe retry. Keep historical duplicates open for authorized resolution.'
    const metrics={'Original affected':v.source?'Unknown':'1 / 5','New attempts':5+retries,'New charges':v.source?'Unknown':charges,'New excess':v.source?'Unknown':'$'+(charges-5)*100}
    frames.push({actor:'Replay',action:'Compare a fresh sample after intervention',state:metrics,why:result,tone:ok?'ok':'warn'})
    if(ok)frames.push({actor:'Review',action:'Plan a blameless follow-up',state:{Owner:'Payments team',Check:'Delayed receipt plus concurrent retry',Due:'Before next rollout'},why:'A deadline could expire after commit and the retry lost its identity. Audit prior charges, measure user impact and require a ledger assertion on every release.'})
    return {frames,metrics,ok,result,table:{headers:['Replay order','Requests','Ledger entries','Client outcome'],rows}}
  },
  questions:[
    check('A retry passed but two committed charges remain. Which evidence matters most?', ['The last test passed','The ledger has a duplicate','Only one test failed'],1,['A passing assertion cannot undo the earlier effect.','Duplicated durable state is a product defect.','Frequency alone does not measure harm.']),
    check('What demonstrates prevention?', ['One fast order','A longer sleep in the test','An atomic key check under concurrent and late retries'],2,['The trigger never ran.','Waiting may conceal the timing issue.','Validate the dangerous interleavings and final state.'])
  ],
  interview:{prompt:'How do you distinguish a flaky check from an intermittent product defect?',answer:'Capture run IDs, fixture state, timing and durable outcomes. Repeat with the same inputs while controlling latency and concurrency. Separate a wrong assertion from a confirmed business invariant violation, then prioritize by harm and exposure.',followUp:'What evidence would justify resuming traffic?'},
  sources:[['Google SRE · Postmortem culture','https://sre.google/sre-book/postmortem-culture/'],['AWS Builders’ Library · Safe retries','https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/']]
}
