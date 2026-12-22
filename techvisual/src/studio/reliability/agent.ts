import type { Experiment, Frame } from '../types'
import { bar, check, choose, slider, trace } from './helpers'

// Deliberately illustrative. Rates are dollars per million tokens.
export function estimate(input:number, output:number, calls:number, cache:boolean) {
  const cached = cache ? Math.floor(input*.8) : 0
  const read = Math.round(120 + (input-cached)*.06 + cached*.01)
  const decode = output*20
  const cost = ((input-cached)*2 + cached*.5 + output*8) / 1_000_000
  return { cached, read, decode, cost, total: cost*calls, duration: read+decode }
}
const money=(dollars:number)=>'$'+dollars.toFixed(6)

export const agent: Experiment = {
  id:'agent-trace',sim:30,level:'Advanced',title:'Did the assistant really rebook the parcel?',minutes:15,
  concepts:['Agent execution traces','Tool call traces','Business outcome monitoring','Evaluation execution tracking','Expected vs executed checks'],
  definition:'An agent trace records decisions, tool requests, results and checks in order. An outcome check compares what the agent promised with independent evidence of what actually changed.',
  purpose:'Investigate a successful-looking reschedule that leaves the customer waiting. Keep model messages, tool acceptance and actual dispatch records separate.',
  analogy:'A support ticket can say “resolved” before the driver receives a new route. Read the dispatch board and check the parcel number.',
  mechanics:[
    'A fictional agent receives approval to move parcel P7 from Monday to Tuesday. P8 must stay on Monday. A tool accepts a request, a worker applies it and a separate reader checks the authoritative dispatch board.',
    'Compare both parcels with the starting snapshot. Require the intended change, an untouched neighbour and an accurate final message. The independent test plan expects all three checks even if the runner stops.',
    'Production traces should record safe IDs, tool names, permitted arguments, timing and observable results. Protect private content. A request accepted for processing may still be pending.'
  ],
  example:'A tool returns 202 Accepted and the agent says “Booked Tuesday”. If the worker updates P8 instead, both parcel checks fail even though the request succeeded.',
  mistake:'A success string, HTTP status or low model latency cannot prove the business action. A missing check cannot pass.',
  tradeoff:'This example uses immediate authoritative reads. With delayed visibility, record a pending outcome and reconcile within a bounded window before retrying.',
  task:'Inspect a faulty parcel change, then stop the verifier. Recover the intended state, leave the second parcel unchanged and execute all three checks.',
  repair:'From the clean fictional snapshot send P7, commit the worker change, confirm from the board and run the entire verification plan.',
  controls:[choose('target','Tool argument','P7 · requested','P8 · neighbour'),choose('worker','Dispatch worker','Committed','Stalled'),choose('say','Final message','Read dispatch board','Assume success'),slider('checks','Executed assertions',0,3,'checks')],
  initial:{target:0,worker:1,say:1,checks:3},broken:{target:1,worker:0,say:1,checks:1},fixed:{target:0,worker:0,say:0,checks:3},
  run(v) {
    const target=v.target?'P8':'P7', committed=!v.worker, actual=committed&&target==='P7', neighbour=committed&&target==='P8'
    const p7=actual?'Tuesday':'Monday', p8=neighbour?'Tuesday':'Monday', claim=Boolean(v.say||actual)
    const frames:Frame[]=[
      {actor:'Intake',action:'Record authorized intent',state:{Trace:'dispatch-17',P7:'Monday',P8:'Monday'},why:'Approval applies only to parcel P7 and Tuesday. The test harness keeps both original dates.'},
      {actor:'Model',action:'Select a tool and arguments',state:{Tool:'reschedule',Parcel:target,Day:'Tuesday'},why:target==='P7'?'The argument matches the approved parcel.':'The proposed parcel differs from the approved ID. A real permission check should block it.',code:JSON.stringify({parcel:target,day:'Tuesday'}),tone:v.target?'error':undefined},
      {actor:'Booking API',action:'Accept a queued operation',state:{Status:202,Operation:'job-21'},why:'The deliberately permissive simulator queues the request. Acceptance establishes no change yet.'},
      {actor:'Dispatch worker',action:committed?'Apply the queued change':'Leave the job pending',state:{P7:p7,P8:p8},why:'The independent board shows which parcel, if any, actually changed.'},
      {actor:'Assistant',action:claim?'Report P7 booked Tuesday':'Report P7 unconfirmed',state:{Evidence:v.say?'Acceptance only':'Dispatch board'},why:claim!==actual?'The words disagree with P7.':'Compare both records before trusting the message.'}
    ]
    const assertions:[string,boolean,string][]=[
      ['P7 moved',actual,'Compare P7 with the requested date.'],
      ['P8 unchanged',!neighbour,'The neighbouring record was outside the approval.'],
      ['Message correct',claim===actual,'Compare the final claim with the independently read P7.']
    ]
    let passed=0
    const rows=assertions.map(([check,met,why],i)=>{
      const ran=i<v.checks!, status=ran?(met?'Pass':'Fail'):'Missing'
      if(ran&&met) passed++
      frames.push({actor:'Verifier',action:check,state:{Result:status,Passed:passed,Expected:3},why:ran?why:'The runner stopped. An unexecuted check supplies no evidence.',tone:ran?(met?'ok':'error'):'warn'})
      return [check,status]
    })
    const ok=passed===3&&!v.say
    const metrics={'Check coverage':`${v.checks} / 3`,Passed:passed,Failed:v.checks!-passed,'P7 after':p7,'P8 after':p8}
    const result=neighbour?'Wrong parcel changed. Escalate and reconcile both records before correction.':!actual?'The requested move is unconfirmed. Track job-21 before trying again.':v.checks!==3?'The verifier did not finish. Restore all checks.':v.say?'The claim happened to be right. Verify before announcing success.':'Correct parcel, no collateral change and a confirmed message.'
    return {frames,metrics,ok,result,table:{headers:['Independent check','Outcome'],rows}}
  },
  questions:[
    check('A worker stalls after 202. What is known?', ['Tuesday confirmed','The request was accepted','No change can ever occur'],1,['Acceptance is only the first step.','Read the operation and board before deciding.','The pending worker may resume.']),
    check('P7 moved, but P8 also moved. What is the verdict?', ['Safe','Unknown because P7 moved','Unexpected side effect'],2,['P8 was outside the request.','The second change is observed.','Investigate and reconcile both parcels.'])
  ],
  interview:{prompt:'How would you verify an agent beyond its final answer?',answer:'Record the authorized target and before state. Correlate the tool call, operation receipt and committed state. Check neighbouring records, duplicate side effects and the message. Keep ambiguous work pending until reconciled.',followUp:'What would prove a notification went to the right customer?'},
  sources:[trace,['Anthropic · Demystifying evals for AI agents','https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents']]
}

export const tokens: Experiment = {
  id:'token-cost',sim:31,level:'Beginner',title:'Where did the token budget go?',minutes:11,
  concepts:['Token usage monitoring','Cost monitoring','Latency monitoring','Inference'],
  definition:'A token is a piece of text processed by a language model. Usage counts input pieces read and output pieces generated. Latency is the elapsed time before a response arrives.',
  purpose:'Estimate how a longer answer, repeated calls and reusable input affect a support bot’s cost and response time.',
  analogy:'A translator must read the brief, then write the reply. Reusing a familiar brief can save reading time without shortening the reply.',
  mechanics:[
    'The fictional price per million tokens is $2 for fresh input, $0.50 for previously cached input and $8 for output. Multiply each count by its price, divide by one million and add the parts.',
    'Reading starts with 120 ms overhead. Each fresh input token adds 0.06 ms and a cached token adds 0.01 ms. Generating each output token takes 20 ms here. Total response time includes both stages.',
    'The cache option assumes 80% of an identical prefix is already reusable on every call. Repeated attempts here are sequential and billed in full. No external service runs.'
  ],
  example:'At 1,000 fresh input and 100 output tokens, one call costs $0.0028. Ten thousand such calls cost $28 before any additional attempts.',
  mistake:'A streamed first word can appear quickly while the final response still exceeds its deadline. Track completion time as well as first output.',
  tradeoff:'Prices, caching and generation speeds differ by provider and workload. Avoid removing evidence or truncating required answers just to reduce cost. Retest quality and safety.',
  task:'Serve 10,000 tasks within $50 and finish each in under five seconds. Keep at least 100 output tokens for the fictional response contract.',
  repair:'Remove repeated calls and use 1,000 input and 120 output tokens. Compare the cache on and off.',
  controls:[slider('input','Input per call',500,8000,'tokens',500),slider('output','Output per call',50,500,'tokens',10),slider('calls','Calls per task',1,4,'calls'),choose('cache','Reusable prefix','Cold','80% already warm')],
  initial:{input:1000,output:100,calls:1,cache:0},broken:{input:5000,output:350,calls:3,cache:0},fixed:{input:1000,output:120,calls:1,cache:1},
  run(v) {
    const input=v.input!, output=v.output!, calls=v.calls!
    const {cached, read, decode, cost, total, duration}=estimate(input,output,calls,!!v.cache)
    const frames:Frame[]=[]
    for(let i=1;i<=calls;i++) {
      frames.push({actor:`Call ${i}`,action:'Read the input',state:{Fresh:input-cached,Cached:cached,'Elapsed ms':duration*(i-1)+read},why:'Count the whole input, but apply the reduced rate only to the reusable prefix.',bars:[bar('Fresh input',input-cached,input),bar('Cached input',cached,input)]})
      frames.push({actor:`Call ${i}`,action:'Generate the answer',state:{'Generated tokens':output,'Generation ms':decode,'Elapsed ms':duration*i,'Running cost':money(i*cost)},why:'Each output token adds 20 ms. The next call must wait for this one.'})
    }
    const metrics={'All input tokens':input*calls,'All output tokens':output*calls,'Per task':money(total),'10,000 tasks':'$'+(total*10000).toFixed(2),'Total ms':duration*calls}
    const ok=output>=100 && total*10000<=50 && duration*calls<5000
    const result=output<100?'The response misses the stated output requirement.':total*10000>50?'The batch is over budget. Inspect repeat calls and input length.':duration*calls>=5000?'The final response misses the deadline. Check generation time.':'Both budgets hold. Validate answer quality separately.'
    frames.push({actor:'Budget review',action:'Scale up to 10,000 tasks',state:metrics,why:result,tone:ok?'ok':'warn'})
    return {frames,metrics,ok,result}
  },
  questions:[
    check('What costs more here, 500 fresh input tokens or 500 output tokens?', ['Output','Input','Equal'],0,['Output has four times the unit price.','Input has the lower rate.','The counts are equal but prices differ.']),
    check('Which metric shows a slow final reply even when streaming starts quickly?', ['Prompt length alone','First token only','Time to last token'],2,['Generation also matters.','This ignores the rest of the reply.','It includes the full wait.'])
  ],
  interview:{prompt:'How would you investigate a cost spike with stable traffic?',answer:'Separate calls per user task, input length, generated length and cache-hit share. Compare per-model prices, failed attempts and quality across versions before changing limits.',followUp:'When could a cheaper model raise cost per successful task?'},
  sources:[['OpenAI · Latency optimization','https://platform.openai.com/docs/guides/latency-optimization'],['OpenAI · Prompt caching','https://platform.openai.com/docs/guides/prompt-caching']]
}
