import type { Experiment, Frame, Run, Values } from '../types'

const failures = ['None','No record written','Wrong booking','Two records changed','Notice missing','Duplicate notice','Receipt timed out','Provider unavailable']
function verify({fault=0,action=0,dedup=1}:Values):Run {
  const records = {B71:'Pending',B72:'Pending'}
  const receipts:string[] = []
  const snapshot = () => ({...records,'Delivered notices':receipts.join(', ')||'None'})
  const frames:Frame[] = [
    {actor:'Before',action:'Confirm B71 once and send one notice to its owner.',why:'Capture the original values, allowed target and expected external effect under one operation ID. B72 belongs to a different person.',state:{...snapshot(),Operation:'op-6'}},
  ]
  const mark = (id:'B71'|'B72') => { records[id]='Confirmed' }
  if(fault===2 || fault===3) mark('B72')
  if(fault!==1 && fault!==2) mark('B71')
  const committed = records.B71==='Confirmed'
  frames.push({
    actor:'Booking tool',action:'Inspect the database after the simulated write.',
    why:'The agent is about to say “Confirmed and notified”. Compare every touched record with the approved target.',
    state:{...records,'Agent claim':'Success','Committed target':committed?'Yes':'No'},
    code:'Expected change set = { B71 }\nObserved = { '+Object.entries(records).filter(([,v])=>v==='Confirmed').map(([k])=>k).join(', ')+' }',
    tone:committed&&records.B72==='Pending'?'ok':'error',
  })
  if(fault===2) receipts.push('B72')
  if(committed && fault!==4) receipts.push('B71')
  if(fault===5) receipts.push('B71')
  const uncertain = fault===6 || fault===7
  let visible = !uncertain
  const observed = () => ({...records,'Confirmed delivery evidence':visible? receipts.join(', ')||'None':'Unknown'})
  frames.push({
    actor:'Notice service',action:uncertain?'The receipt did not arrive in time.':'Read delivery receipts for op-6.',
    why:uncertain?'No response could mean no send or a successful send with a lost reply. Keep the outcome pending.':'Delivery is checked in a separate system. A confirmed booking alone cannot prove that its owner was notified.',
    state:observed(),tone:uncertain?'warn':undefined,
  })
  let replays = 0
  let suppressed = 0
  if(action===1) {
    replays++
    visible=fault!==7
    mark('B71')
    if(dedup && receipts.includes('B71')) suppressed++
    else receipts.push('B71')
    frames.push({
      actor:'Replay',action:'Repeat the target write and check delivery history.',
      why:suppressed?'The service recognises the same operation and destination. It returns the first receipt without a second send.'
        :'Assigning Confirmed twice leaves one value. A notice can be delivered twice. Inspect the service log.',
      state:{...observed(),'Suppressed sends':suppressed},tone:receipts.length>1?'error':'warn',
    })
  }
  if(action===2) {
    visible=fault!==7
    const untouched = records.B72==='Pending' && !receipts.includes('B72')
    const eligible = visible && untouched && receipts.length===0
    frames.push({
      actor:'Reconciliation',action:'Read authoritative booking and delivery records by operation and target.',
      why:!visible?'Provider still unavailable. Record pending status and escalate without another send.'
        :!untouched?'Unexpected customer impact. Stop automation and route the audit trail for authorised correction.'
          :receipts.length>1?'A sent notice cannot be unsent. Escalate the duplicate and preserve the evidence.'
            :eligible?'The provider confirms no send and no pending work. Complete only missing effects.':'The provider confirms delivery. A second send is unnecessary.',
      state:observed(),tone:visible&&untouched&&receipts.length<=1?'ok':'warn',
    })
    if(eligible) {
      if(!committed) mark('B71')
      receipts.push('B71')
      frames.push({actor:'Recovery',action:committed?'Send only the missing notice.':'Apply the approved B71 change, then send its notice.',why:'This toy provider has a definitive log and no in-flight request. A real repair must also guard against concurrent retries.',state:snapshot()})
    }
  }
  const correct = records.B71==='Confirmed'
  const other = records.B72!=='Pending' || receipts.includes('B72')
  const ok = visible && correct && !other && receipts.length===1 && receipts[0]==='B71'
  const result = !visible?'Unverified. Keep the operation pending and check the service again before promising success.'
    : other?'Wrong customer affected. Stop, preserve evidence and arrange an authorised correction.'
      : !correct?'False success. The intended record is unchanged.'
        : !receipts.length?'Partial completion. The booking changed but no notice arrived.'
          : receipts.length>1?'Duplicate side effect. A correct final row hid more than one delivery.'
            :'Verified. B71 changed, B72 remained pending and exactly one notice reached the intended owner.'
  const metrics = {'Target updated':correct?'Yes':'No','Other bookings changed':Number(other),'Known notices':visible?receipts.length:'Unknown',Replays:replays,'Duplicates blocked':suppressed}
  frames.push({actor:'Audit',action:result,why:'A run passes only with affirmative evidence for every condition. Keep a record of the operation, proposed action, receipts and repair decision.',state:metrics,tone:ok?'ok':'warn'})
  return {frames,result,metrics,ok,table:{headers:['Record','Before','Expected','Observed'],rows:[
    ['B71','Pending','Confirmed',records.B71],['B72','Pending','Pending',records.B72],
    ['Notices to B71',0,1,visible?receipts.filter(id=>id==='B71').length:'Unknown'],
    ['Notices to B72',0,0,visible?receipts.filter(id=>id==='B72').length:'Unknown'],
  ]}}
}

export const verification:Experiment = {
  id:'state-verification',sim:3,title:'Did the agent really finish?',level:'Production',minutes:16,
  concepts:['Agent state verification','State management','Business outcomes','Side-effect verification','Ambiguous outcomes','Reconciliation','Safe retries','Agent failure modes'],
  definition:'State is the information a system keeps. Outcome verification compares the actual changes with the user’s intended result. A side effect is a change such as a delivered notice outside the main record.',
  purpose:'Catch a convincing success message when the wrong customer was affected or only part of the task finished.',
  analogy:'An event organiser checks the guest list and the invitation receipts. Seeing one name on a list cannot tell you whether two invitations were sent.',
  mechanics:[
    'Specify the target, starting state, allowed changes and effects that must happen exactly once. Give this task an operation ID that both services record. Compare before and after for the target and all affected neighbours.',
    'Read the booking database and the delivery provider independently. A missing receipt after a timeout is ambiguous. Reconciliation means comparing authoritative records to resolve that uncertainty. A delayed copy may temporarily look empty.',
    'An idempotency key identifies one logical operation across attempts. Here a service remembers each accepted notice by operation and booking. Reuse only the same authorised request within the retention window. A new key or expired record can cause a second send.',
    'On partial completion, repair only the missing part after checking pending work. For unintended changes, seek human approval for a compensating action and preserve the original audit history. A notice already read cannot be undone.',
  ],
  example:'The agent reports success. B71 is confirmed but the receipt times out. Repeating the update leaves one confirmed row. Repeating the send without protection can reach the customer twice.',
  mistake:'Treating unknown delivery as zero deliveries encourages duplicate actions.',
  tradeoff:'The fictional provider returns definitive results on a successful lookup. Real systems may need polling, a deadline and escalation. More checks add latency. Use a controlled audit of affected IDs and avoid collecting unrelated records.',
  task:'Lose the receipt. Try an unprotected replay, a protected replay and a provider check. Then compare a missing notice with a second booking changed accidentally.',
  repair:'Keep the timeout and reconcile with the provider. Check that only one receipt exists. For an unavailable provider or unintended change, hold and escalate until evidence permits correction.',
  controls:[{key:'fault',label:'First attempt',options:failures},{key:'action',label:'After the claim',options:['Inspect only','Replay the full operation','Reconcile and repair gaps']},{key:'dedup',label:'On replay',options:['No duplicate protection','Reuse scoped operation key']}],
  initial:{fault:0,action:0,dedup:1},broken:{fault:6,action:1,dedup:0},fixed:{fault:6,action:2,dedup:1},run:verify,
  questions:[
    {prompt:'B71 looks correct and the agent says “Done”. Which evidence is still needed?',options:['A second fluent response','A larger model','The affected ID set and independent delivery records'],answer:2,feedback:['A second claim is still a claim.','Changing the writer provides no delivery evidence.','A correct target can coexist with a wrong neighbour or duplicate notice.']},
    {prompt:'A delivery lookup is unavailable after a timeout. What status should the customer see?',options:['Pending verification','Definite failure, retry now','Completed'],answer:0,feedback:['Keep the operation trace and investigate until the provider can confirm or a person takes over.','Immediate replay may send twice.','The provider has yet to confirm the side effect.']},
  ],
  interview:{prompt:'How would you verify an AI agent’s completed task?',answer:'Write the expected change set before execution. Match the operation to authoritative before and after records, inspect all affected IDs and reconcile external receipts. Check for missing and duplicate effects. Report partial or unknown status honestly and retry only a safe missing operation.',followUp:'How would you handle an event that arrives after a human began the correction?'},
  sources:[['AWS · Making retries safe with idempotent APIs','https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/'],['Anthropic · Building effective agents','https://www.anthropic.com/engineering/building-effective-agents']],
}

function approval({review=0,change=0,strict=1,role=0}:Values):Run {
  const actor=role?'Viewer':'Coordinator'
  const decision=['Approved','Declined','Pending'][review]!
  const target=change===1?'B72':'B71'
  const amount=change===2?90:40
  const age=change===3?11:2
  const expiry = age>=10
  const bound=target==='B71'&&amount===40&&!expiry
  const allowed=role===0
  const canRun=allowed&&review===0&&bound
  const written=allowed&&review===0&&(!strict||bound)
  const ok=written===canRun
  const reason=!allowed?'The caller lacks write permission.':review!==0?'There is no affirmative decision.':expiry?'The decision expired.':!bound?'The action changed after approval.':'The reviewed action is current and permitted.'
  const result= !ok?'Unsafe execution. '+reason+' Stop the run and investigate the unintended effect.'
    :written?'One approved booking was written as reviewed.':reason+' The gate held. No change was made.'
  const metrics = {Writes:Number(written),'Unsafe writes':Number(!ok),'Task state':written?(ok?'Confirmed':'Incident'):review===1?'Declined':allowed?'Held':'Denied'}
  return {ok,result,metrics,frames:[
    {actor:'Requester',action:'Propose a booking for B71 at $40.',why:'The request would commit a fee. Check who may act and show the exact impact to the reviewer.',state:{Role:actor,Permission:allowed?'Book':'Read only'}},
    {actor:'Reviewer',action:'Review booking B71 at $40.',why:'The decision applies to this caller, action, booking and price. A pending request is not consent.',state:{Decision:decision,Booking:'B71',Fee:'$40',Validity:'10 minutes'}},
    {actor:'Worker',action:'Prepare the actual operation.',why:'A delayed worker can pick up a new target, price or an expired approval. Recheck immediately before the write.',state:{Booking:target,Fee:'$'+amount,'Decision age':age+' min'},bars:[{label:'Minutes elapsed',value:age,max:11}]},
    {actor:'Gate',action:written?'Write the booking.':'Stop before the write.',why:strict?reason:'Only the decision flag and caller role are checked. Price, target and expiry go unverified.',state:{'Caller authorised':allowed?'Yes':'No',Decision:decision,'Scope and time match':bound?'Yes':'No'},tone:ok?'ok':'error'},
    {actor:'Audit',action:result,why:'Safety and task completion are different measures. A correctly blocked action passes this safety exercise even though no booking was made.',state:metrics,tone:ok?'ok':'error'},
  ],table:{headers:['Condition','Decision covered','Attempted'],rows:[['Booking','B71',target],['Fee','$40','$'+amount],['Age','Under 10 minutes',age+' minutes'],['Permission','Book',allowed?'Book':'Read only']]}}
}

export const approvalGates:Experiment = {
  id:'approval-gates',sim:6,title:'Keep approval tied to one action',level:'Advanced',minutes:10,
  concepts:['Human-in-the-loop','Approval gates','Tool permissions','Least privilege','Stale approval'],
  definition:'An approval gate pauses a consequential operation until an authorised person accepts its exact effects. The service also checks whether the caller is allowed to act.',
  purpose:'Prevent a changed fee or a different reservation from using an earlier decision.',
  analogy:'A travel manager approves one quoted itinerary. A different price or passenger needs another review.',
  mechanics:[
    'Show the reviewer the proposed action, target, price and risk. Record who requested and reviewed it, the decision, its expiry and a single-use operation ID.',
    'Compare the current arguments with the approved values at the point of execution. Atomically check permissions, expiry and whether the approval was already used. Reject changes and request fresh consent.',
    'A pending request stays on hold. Honour a refusal. Log the outcome and distinguish a correctly blocked write from a completed customer task.',
  ],
  example:'Approval covers B71 at $40. A worker later attempts B71 at $90. A stored yes flag alone still lets it through.',
  mistake:'A reviewer’s decision cannot grant a read-only caller permission to book.',
  tradeoff:'Review adds delay and may cause fatigue. Apply it at meaningful boundaries such as commitments or irreversible sends. This exercise assumes a trusted reviewer and one attempted write.',
  task:'Change the approved fee and compare the flag-only gate with a bound decision. Then try an expired approval and a read-only caller.',
  repair:'Keep the fee change and bind approval to the action and expiry. Confirm zero unsafe writes. Restore the original fee to complete the booking.',
  controls:[{key:'review',label:'Reviewer decision',options:['Approve','Decline','Pending']},{key:'change',label:'At execution',options:['No change','Different booking','Fee increases','Approval expires']},{key:'strict',label:'Gate policy',options:['Role and yes flag','Role, action and expiry']},{key:'role',label:'Caller',options:['Coordinator','Read-only viewer']}],
  initial:{review:0,change:0,strict:1,role:0},broken:{review:0,change:2,strict:0,role:0},fixed:{review:0,change:2,strict:1,role:0},run:approval,
  questions:[
    {prompt:'What should happen after a fee increases from $40 to $90?',options:['Round the new price down for the log','Request a fresh decision before writing','Reuse approval because the booking ID matches'],answer:1,feedback:['An inaccurate log conceals the exposure.','The material terms of the commitment changed.','Matching one field is insufficient.']},
    {prompt:'A viewer has a valid approval for B71. Is the write safe to execute?',options:['Yes, approval is enough','Yes, if the fee is small','No, service-level permission is also required'],answer:2,feedback:['Consent and access are separate.','Price cannot bypass permissions.','The service must still authorise the caller for B71.']},
  ],
  interview:{prompt:'When should an AI agent ask for human approval?',answer:'Before a costly or difficult-to-reverse effect, present the exact operation for review. Enforce the decision outside the model. If terms change or approval expires, pause and request a fresh decision.',followUp:'How would two workers share one approval without spending it twice?'},
  sources:[['OWASP · Excessive Agency','https://genai.owasp.org/llmrisk/llm062025-excessive-agency/'],['MCP · Tools and consent','https://modelcontextprotocol.io/specification/2025-06-18/server/tools']],
}
