import type { Experiment, Frame, Run, Values } from '../types'

const fact = ['Pass lasts 3 days','Train rides included','Taxi rides included','Pass lasts 7 days']
const references = ['P2','T1','—','P1']
const current = [0,1] // independent, approved answer
const folders = [
  [0,1], // all current sources
  [3,1], // expired duration, current transport
  [0],   // partial
  [],    // no retrieved sources
]
const join = (ids:number[])=>ids.map(i=>fact[i]+' ['+references[i]+']').join(' • ') || 'No evidence'
function run({context=0,reply=0,review=0}:Values):Run {
  const documents = folders[context]!
  const canAnswer = current.every(i=>documents.includes(i))
  const stale = documents.includes(3)
  const draft = [current,[...current,2],stale?[3,1]:[0,1],[],[0]][reply]!
  const claims = review ? canAnswer ? current : [] : draft
  const frames:Frame[] = [
    {actor:'Reviewer',action:'What does a rail pass include and how long does it last?',why:'Keep an independent current answer for scoring. The writer receives only the retrieved excerpts.',state:{'Approved facts':join(current)}},
    {actor:'Writer',action:draft.length?'Simulated draft · '+draft.map(i=>fact[i]).join('. '):'Simulated draft · I cannot confirm.',why:'A confident claim is a statement we must be able to check. Split the reply so one true sentence cannot hide an invented extra.',state:{'Retrieved excerpts':join(documents),'Draft claims':draft.length}},
  ]
  if(review) frames.push({actor:'Editor',action:canAnswer?'Rebuild the answer from current cited facts only.':'Withdraw the answer and request better evidence.',why:'Check that the packet supports both parts and that the source versions remain approved.',state:{'Enough current evidence':canAnswer?'Yes':'No','Remaining claims':claims.length}})
  const rows = claims.map((i,n) => {
    const source = reply===2 && !review && !stale ? 1-i : i
    const supported = documents.includes(i)
    const accurate = current.includes(i)
    const cited = supported && source===i
    const verdict = !supported?'Unsupported':!accurate?'Outdated':!cited?'Wrong citation':'Supported'
    frames.push({
      actor:'Claim '+(n+1),action:fact[i]+' ['+references[source]+']',
      why:!supported?'No supplied passage establishes this claim. Check accuracy against the independent reference as a separate step.'
        :!accurate?'The supplied passage says this, but the approved edition has changed.'
          :!cited?'A different excerpt supports the claim. The citation takes the reader to the wrong evidence.'
            :'The named passage supports this fact and agrees with the approved answer.',
      state:{'In context':supported?'Yes':'No','True today':accurate?'Yes':'No','Right citation':cited?'Yes':'No'},tone:accurate&&cited?'ok':'error',
    })
    return {supported,accurate,cited,values:[fact[i]!,references[source]!,verdict,accurate?'Yes':'No']}
  })
  const count = rows.length
  const rate = (field:'supported'|'accurate'|'cited') => count? Math.round(rows.filter(r=>r[field]).length/count*100)+'%':'Not assessed'
  const metrics = {'Supported claims':rate('supported'),'True claims':rate('accurate'),'Citations checked and valid':rate('cited'),'Required facts':current.filter(i=>claims.includes(i)).length+'/2'}
  const complete = current.every(i=>claims.includes(i))
  const ok = count>0 ? complete && rows.every(r=>r.accurate && r.cited) : !canAnswer
  const result = !count ? canAnswer?'Incorrect refusal. Both facts have current evidence.':'Correct abstention under the complete-answer policy. Request the missing current sources.'
    : ok?'Both claims are current, complete and correctly cited.'
      : !complete?'At least one required current fact is missing. A supported fragment can still leave the question unanswered.'
        : rows.some(r=>!r.supported)?'Unsupported claim. Remove the extra promise or seek current evidence before answering.'
          :'The claims are true, but their citations are swapped. Pair each claim with its own source.'
  frames.push({actor:'Publish decision',action:result,why:'Judge whether answering was appropriate as well as scoring each claim. With no claims, there is no support rate to calculate.',state:metrics,tone:ok?'ok':'warn'})
  return {frames,metrics,ok,result,table:{headers:['Claim','Citation','Evidence check','True today'],rows:rows.length?rows.map(r=>r.values):[['Withheld','—','No claims','Not assessed']]}}
}

export const claims:Experiment = {
  id:'hallucinations',sim:23,title:'Check every claim in an AI reply',level:'Intermediate',minutes:12,
  concepts:['Hallucination detection','Grounding','Citations','Faithfulness','Answer correctness','Unsupported claims','Correct abstention','RAG evaluation'],
  definition:'Grounding means tying claims to evidence. A hallucination is a plausible but invented or false statement. A claim without evidence in the supplied text may still be true, so check support and truth separately.',
  purpose:'Prevent a travel assistant from promising transport or a travel period that a ticket does not cover.',
  analogy:'An editor checks each sentence against its footnote, verifies the edition and makes sure the article answers the question.',
  mechanics:[
    'For this task, a complete answer must state both the duration and the covered transport. Withhold the reply and request help if either lacks current evidence.',
    'Faithfulness here is the share of claims supported somewhere in the supplied text. Citation accuracy asks whether the particular reference beside the claim supports it. Claim accuracy compares each claim to an independent current rule.',
    'Score completeness too. Two true sentences can miss the question. Record false refusals on answerable cases and correct abstentions on incomplete packets separately.',
  ],
  example:'“Pass lasts 7 days [P1]” follows the old text perfectly. Today P2 says 3 days. The stale answer is faithful and incorrect.',
  mistake:'Withholding every answer would create no unsupported claims. It would also fail every answerable task.',
  tradeoff:'A fixed set of propositions makes grading exact here. Production reviewers need guidance on paraphrases, exceptions, conflicting sources and when partial answers are useful.',
  task:'Find a fluent reply that is true but unsupported, one that is faithful but outdated and one that is supported but incomplete. Compare the release decisions.',
  repair:'Apply evidence review to the same draft. It may withhold the answer. Restore both current excerpts to serve the customer.',
  controls:[{key:'context',label:'Evidence supplied',options:['Both current excerpts','Old duration rule','Duration only','Empty packet']},{key:'reply',label:'Writer behaviour',options:['State current facts','Add taxi rides','Quote old rule or swap citations','Decline','Give duration only']},{key:'review',label:'Editorial policy',options:['Keep draft','Rebuild or withhold']}],
  initial:{context:0,reply:0,review:0},broken:{context:0,reply:1,review:0},fixed:{context:0,reply:1,review:1},run,
  questions:[
    {prompt:'All claims agree with the retrieved document, which expired last week. What does that establish?',options:['Current correctness','Faithfulness to that document','Complete coverage of the question'],answer:1,feedback:['The replacement policy may disagree.','Support is measured against what the writer saw. Verify source freshness separately.','An answer can omit an entire requirement and still match the text.']},
    {prompt:'Two required facts are available. The assistant declines and makes no claims. What goes in the report?',options:['100% faithful and a success','0% faithful and a hallucination','Support rate undefined and a false refusal'],answer:2,feedback:['There are no claims to score and the task remains unanswered.','No invented claim was made.','The denominator is zero. The answerable question still counts as a missed task.']},
  ],
  interview:{prompt:'What if the correct answer appears with the wrong citation?',answer:'Keep correctness and attribution separate. The user needs to verify the commitment. Flag the citation, inspect the passage IDs before and after formatting, then retest multi-source answers.',followUp:'What if the evidence packet contains only one of the two required facts?'},
  sources:[['RAGAS · Automated evaluation of retrieval augmented generation','https://arxiv.org/abs/2309.15217'],['ALCE · Generating text with citations','https://arxiv.org/abs/2305.14627']],
}
