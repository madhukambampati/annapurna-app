import type { Experiment, Frame, Run, Values } from '../types'
import { agentSources } from './execution'

function coordinate({mode=1,fault=0,guard=0,deadline=10}:Values):Run {
  const parallel = mode===1
  const finish = parallel ? 5 : 8
  const frames:Frame[] = [
    {actor:'Coordinator',action:'Approve a room recommendation only after two specialist checks.',why:'Delegate the calendar and equipment checks for booking B71, revision 2. Both workers can read. Only the coordinator can publish.',state:{Run:'job-9',Booking:'B71 v2',Required:'Calendar + equipment',Deadline:deadline+' min'}},
    {actor:'Dispatch',action:parallel?'Start both workers together.':'Wait for the calendar before dispatching equipment.',why:'The calendar needs 3 minutes. Equipment needs 5. Each worker returns a result with the job, booking, revision and role.',state:{'Calendar starts':'0 min','Equipment starts':parallel?'0 min':'3 min','Expected finish':finish+' min'},code:'{job:"job-9", booking:"B71", revision:2, role:"calendar"}'},
  ]
  const accepted:string[]=[]
  const rows:(string|number)[][]=[]
  let unsafe=false
  let published=false
  let rejected=0
  let ended=0
  const events = [
    {time:3,role:'Calendar',rev:2},
    {time:finish,role:'Equipment',rev:2},
    ...(fault===1?[{time:4,role:'Equipment',rev:1}]:[]),
    ...(fault===2?[{time:4,role:'Calendar',rev:2}]:[]),
    ...(fault===3?[{time:4,role:'Restart',rev:2}]:[]),
  ].sort((a,b)=>a.time-b.time)
  for (const {time,role,rev} of events) {
    if(time>deadline || published) break
    ended=time
    if(role==='Restart') {
      if(!guard) accepted.length=0
      frames.push({actor:'Restart',action:'The coordinator restarts at minute 4.',why:guard?'Load the accepted role and pending work from a durable checkpoint.':'The accepted results existed only in the old worker’s memory. The calendar result is lost.',state:{Minute:time,Accepted:accepted.join(', ')||'None'},tone:guard?'ok':'warn'})
      continue
    }
    const issue=rev!==2?'Stale revision':accepted.includes(role)?'Duplicate role':''
    const reject=Boolean(guard&&issue)
    if(reject) rejected++
    else {
      accepted.push(role)
      if(issue) unsafe=true
    }
    rows.push([time,role,'B71 v'+rev,issue||'Current',reject?'Ignored':'Accepted'])
    frames.push({
      actor:role,action:'Minute '+time+' · '+role+' reports ready for revision '+rev+'.',
      why:issue?issue+'. '+(reject?'Ignore this result and keep waiting for the outstanding check.':'Counting messages alone lets the wrong evidence through.'):'Record the result. Both required roles must cover the same revision.',
      state:{Minute:time,Accepted:accepted.join(', ')||'None','Discarded replies':rejected},
      bars:[{label:'Elapsed minutes',value:time,max:deadline},{label:'Accepted replies',value:accepted.length,max:2}],tone:issue?reject?'warn':'error':'ok',
    })
    if(accepted.length===2) published=true
  }
  if(!published) ended=deadline
  const ok=published&&!unsafe
  const result = !published?'Deadline reached without two retained results. Hold publication, identify the missing role and resume safely.'
    :unsafe?'Published too early. Two messages did not prove two current, distinct checks. Withdraw the recommendation and verify the outstanding work.'
      :'Both workers checked revision 2. The coordinator published once at minute '+ended+'.'
  const metrics={'Elapsed minutes':ended,'Accepted replies':accepted.length,'Ignored replies':rejected,Publications:Number(published)}
  frames.push({actor:'Join',action:result,why:'A join combines specialist outputs. Require a matching result for every required role. Ignore late callbacks after closure.',state:metrics,tone:ok?'ok':'error'})
  return {ok,result,metrics,frames,table:{headers:['Minute','Worker','Booking','Evidence','Decision'],rows}}
}

export const orchestration:Experiment = {
  id:'orchestration',sim:4,title:'Coordinate two agents across a restart',level:'Advanced',minutes:14,
  concepts:['Multi-agent systems','Orchestration','Delegation','Agent handoffs','Workflow coordination','Long-running asynchronous agents','State management','Recovery mechanisms'],
  definition:'Orchestration is deciding who does each task, when results are ready and who can take the final action. A multi-agent system delegates parts of the job to several agents.',
  purpose:'Finish a long-running request despite late replies, repeated messages and a worker restart.',
  analogy:'An event coordinator needs clearance from two departments. Two copies of one department’s email cannot replace the missing approval.',
  mechanics:[
    'A planner splits the goal into independent reads. Each handoff specifies a job ID, the booking and its revision, a role, allowed tools, a deadline and the expected output. Send only necessary context.',
    'Asynchronous work means the coordinator can stop waiting in memory and resume when a result arrives. Save accepted results and pending jobs durably. Validate the sender and match every result to the active version.',
    'A join waits for both distinct roles. Reject repeats, expired results and old revisions. Save completion and guard the final publication against replay. On timeout, escalate with the missing role and last known state.',
  ],
  example:'Calendar takes 3 minutes and equipment takes 5. With no overhead, independent checks in parallel finish in 5. Running them in sequence takes 8.',
  mistake:'Two positive callbacks can come from one worker or an obsolete request.',
  tradeoff:'Parallel work shortens independent waits but raises peak resource use. Real workers need authenticated identities, cancellation and retry policies. Here the job and booking stay fixed so only role and revision can vary.',
  task:'Give the team six minutes. Run both schedules. Try a repeated calendar result at minute four, then restart the coordinator instead.',
  repair:'Use parallel dispatch, a durable check per role and revision, and at least five minutes. Verify one publication after both current checks.',
  controls:[{key:'mode',label:'Dispatch',options:['In sequence','In parallel']},{key:'fault',label:'At minute four',options:['No interruption','Old equipment result','Repeated calendar result','Coordinator restarts']},{key:'guard',label:'Join policy',options:['Count messages in memory','Save and verify each role']},{key:'deadline',label:'Deadline',min:4,max:10,unit:'minutes'}],
  initial:{mode:0,fault:0,guard:0,deadline:8},broken:{mode:1,fault:2,guard:0,deadline:6},fixed:{mode:1,fault:2,guard:1,deadline:6},run:coordinate,
  questions:[
    {prompt:'Parallel workers take 3 and 5 minutes. When can the recommendation first be published safely?',options:['After 3 minutes','After 5 minutes','After 8 minutes at the earliest'],answer:1,feedback:['The second independent check remains outstanding.','Both workers start together. The slower one finishes at minute five.','Eight minutes is the sequential schedule here.']},
    {prompt:'The coordinator restarts. Which saved data permits a safe resume?',options:['The number of replies','The last free-text answer','Verified results by job, revision and role plus pending work'],answer:2,feedback:['Two arrivals may represent one role twice.','A summary can silently omit an outstanding check.','The replacement worker can discard repeats and complete only pending work.']},
  ],
  interview:{prompt:'When is a multi-agent team worth its coordination cost?',answer:'Delegate independent tasks with clear interfaces or different permissions. Give one coordinator ownership of the final effect. Compare quality, delay and cost with a single worker and test timeouts, duplicated handoffs and stale results.',followUp:'What happens if a new revision appears while equipment is still checking the old one?'},
  sources:[...agentSources,['Microsoft · Durable orchestration patterns','https://learn.microsoft.com/en-us/azure/azure-functions/durable/durable-functions-overview']],
}

function recovery({failure=0,limit=5,budget=10,guard=0}:Values):Run {
  const frames:Frame[]=[{actor:'Budget',action:'Look up a free room. Each attempt costs two fictional credits.',why:'A step cap limits attempts. A spending cap is checked before each call. The goal allows Orion if Atlas is unavailable.',state:{'Step limit':limit,'Credits available':budget,Trace:'run-81'}}]
  let calls=0
  let room='Atlas'
  let previous=''
  let found=false
  const rows:(number|string)[][]=[]
  let reason='Step limit reached.'
  while(calls<limit) {
    if((calls+1)*2>budget){reason='Next attempt would exceed the credit budget.';break}
    calls++
    const response = failure===2 ? 'Unavailable' : failure===1&&calls===1 ? 'Temporary read error' : failure===3&&room==='Atlas' ? 'Busy' : 'Free'
    const fingerprint=room+' / 14:00 / '+response
    const repeated=fingerprint===previous
    const stop=Boolean(guard&&repeated)
    found=response==='Free'
    const redirect=guard&&response==='Busy'
    const directive=found?'Finish':stop?'Escalate':redirect?'Try Orion':guard?'Wait then retry':'Repeat'
    const explanation=found?'The read succeeded. Stop calling the tool.'
      : stop?'Same room, same time and same error twice. No progress. Stop and hand the evidence to a person.'
        :redirect?'A busy room is a valid answer. Change to an allowed alternative.'
          :guard?'A temporary or unavailable service may recover. Allow one delayed retry of this read.'
            :'The planner is repeating the same read without learning from the result.'
    rows.push([calls,room,response,directive,calls*2])
    frames.push({
      actor:'Read '+calls,action:room+' · '+response,why:explanation,
      code:'run-81 / step '+calls+' / lookup("'+room+'", "14:00") → '+response,
      state:{Next:directive,Repeated:repeated?'Yes':'No','Credits left':budget-calls*2},
      bars:[{label:'Steps',value:calls,max:limit},{label:'Credits spent',value:calls*2,max:budget}],
      tone:found?'ok':repeated?'error':'warn',
    })
    if(found||stop){reason=found?'Room found.':'Repeated failure detected.';break}
    if(redirect) room='Orion'
    previous=fingerprint
  }
  const metrics={'Tool calls':calls,'Credits used':calls*2,'Credits left':budget-calls*2,Outcome:found?'Free · '+room:'Unresolved'}
  const result=found?'Verified '+room+' is free after '+calls+' read'+(calls===1?'':'s')+'. No more calls needed.':reason+' Escalate run-81 with its observations. Do not claim availability.'
  frames.push({actor:'Stop',action:result,why:'A safe stop limits harm. Only a confirmed free room completes this task. A real outage may require waiting for service recovery.',state:metrics,tone:found?'ok':'warn'})
  return {ok:found,result,metrics,frames,table:{headers:['Step','Room','Observation','Plan','Spent'],rows}}
}

export const loopRecovery:Experiment = {
  id:'loop-recovery',sim:5,title:'Detect an agent loop and recover',level:'Intermediate',minutes:11,
  concepts:['Loop detection','Step limits','Execution budgets','Recovery mechanisms','Agent tracing','Agent failure modes'],
  definition:'An agent loop gets stuck when it keeps trying an action without getting closer to its goal. A trace is an ordered record of requests, observations and decisions.',
  purpose:'Distinguish a useful second attempt from repeated work that consumes time and money.',
  analogy:'Calling a venue again may help after a dropped call. If staff confirmed the room is occupied, ask about another room.',
  mechanics:[
    'Record a run ID, ordered step number, allowed inputs and a useful result category. Strip private content. Look for repeated combinations with no change in task state.',
    'A temporary error on a safe read may justify a delayed retry. A definitive “busy” response calls for an alternative. Stop repeated errors and give a human the trace and unresolved goal.',
    'Enforce hard limits in the application. Check steps, elapsed time and available budget before the next request. A model can vary wording and still request the same action.',
  ],
  example:'With five steps and seven credits, calls costing two credits each stop after three attempts. One credit remains. The fourth would exceed the budget.',
  mistake:'Raising a step limit can make an unchanged failing plan more expensive.',
  tradeoff:'This local run uses a fixed cost, simulated waits and a hard ceiling. Real inference costs vary. Repeated observations can be legitimate during planned polling, so include progress and deadlines in the rule.',
  task:'Make Atlas busy and observe repeated reads. Set a seven-credit budget. Then enable recovery. Compare with a temporary fault and a prolonged outage.',
  repair:'Act on the result and leave room for a second call. When Atlas is busy, try Orion. If the service stays unavailable, expect a safe escalation rather than a fabricated success.',
  controls:[{key:'failure',label:'Directory response',options:['Healthy','One transient read error','Service stays down','Atlas is busy']},{key:'limit',label:'Maximum calls',min:1,max:8,unit:'calls'},{key:'budget',label:'Available budget',min:2,max:16,unit:'credits'},{key:'guard',label:'Planner',options:['Repeat blindly','Act on result and stop repeats']}],
  initial:{failure:0,limit:5,budget:10,guard:0},broken:{failure:3,limit:5,budget:7,guard:0},fixed:{failure:3,limit:5,budget:7,guard:1},run:recovery,
  questions:[
    {prompt:'Five calls are allowed, each costs two credits and seven credits remain. How many calls can start?',options:['Three','Four','Five'],answer:0,feedback:['Three calls spend six. The next would need two more.','Four require eight credits.','The spending limit is tighter than the step limit.']},
    {prompt:'The same room is busy three times. What should change?',options:['Rotate the trace ID','Choose another permitted room or escalate','Automatically reserve that room anyway'],answer:1,feedback:['A new ID would hide the pattern without changing availability.','The observation rules this choice out. Adapt the plan within the user’s permissions.','A reservation exceeds this lookup task.']},
  ],
  interview:{prompt:'How would you catch a loop when each model response uses different words?',answer:'Compare normalised tool name, relevant arguments and observed progress for the same run. Add a budget and timeout independent of the model. Test legitimate polling as well as stuck calls to tune the threshold.',followUp:'Why is retrying a delivery request riskier than repeating an availability lookup?'},
  sources:[...agentSources,['AWS · Timeouts, retries and backoff','https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/']],
}
