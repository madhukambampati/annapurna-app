import type { Experiment, Frame, Run, Values } from '../types'

const sigmoid = (x: number) => 1 / (1 + Math.exp(-x))
const pct = (x: number) => (x * 100).toFixed(1) + '%'

// One trainable weight on top of frozen, invented scores. Each ticket has a
// held-out label. No training example appears in the scoring table.
const cases = [
  { text:'Refund my duplicate order', base:2, credit:false, urgent:true },
  { text:'Please credit my card back', base:-1, credit:true, urgent:true },
  { text:'Where is my order?', base:-2, credit:false, urgent:false },
  { text:'Where can I spend store credit?', base:-2, credit:true, urgent:false },
]
const label = (positive: boolean) => positive ? 'Refund' : 'Other'
function modelRun({model=0, updates=0, budget=5}: Values): Run {
  const frames:Frame[] = []
  const large = model === 1
  let weight = large ? 1.2 : 0
  const cost = large ? 9 : 3
  frames.push({
    actor:'Routing desk', action:'Choose a model to send refund requests to a specialist.',
    why:'Each ticket has one correct destination. A classifier can choose a queue. Writing a reply would be a separate generative task.',
    state:{Model:large?'Broad':'Compact', 'Cost per 100 tickets':cost + ' credits', 'Budget':budget + ' credits', 'Starting weight':weight},
  })
  for (let i=1; i<=updates; i++) {
    const before = sigmoid(-1 + weight)
    // Gradient descent on binary cross-entropy for one positive example,
    // feature = 1, target = 1, learning rate = 1.
    weight += 1 - before
    frames.push({
      actor:'Training', action:'Practice ' + i + ' on “Credit me for the return”. Correct label = Refund.',
      why:'The training example says Refund, so raise the weight on “credit”. A higher weight affects every future message with that word, even a different use of it.',
      state:{'Score before':pct(before),'Weight increase':(1-before).toFixed(2),'New weight':weight.toFixed(2),'Score after':pct(sigmoid(-1+weight))},
      code:'increase = 1 − score before\nweight = weight + increase',
    })
  }
  const results = cases.map(row => {
    const score = sigmoid(row.base + (row.credit ? weight : 0))
    const prediction = score >= 0.5
    const match = prediction === row.urgent
    frames.push({
      actor:'Inference', action:'Read “' + row.text + '”',
      why: (row.credit?'Apply the learned weight. ':'No “credit” here. Keep the original score. ') + (match?'This routes to the intended queue.':prediction?'Store credit has a different meaning. This is a false alarm.':'The original wording differs from “refund”. This request slips through.'),
      code:'score = 1 / (1 + exp(−(' + row.base + ' + ' + (row.credit ? weight.toFixed(2) : 0) + ')))',
      state:{'Base signal':row.base,'Refund score':pct(score),Assigned:label(prediction),Expected:label(row.urgent)},
      bars:[{label:'Refund score',value:Math.round(score*1000)/10,max:100}],tone:match?'ok':'error',
    })
    return {row,score,prediction,match}
  })
  const matches = results.filter(r => r.match).length
  const ok = matches === cases.length && cost <= budget
  const metrics = {'Correct routes':matches+'/4','Cost per 100':cost+' credits','Example response time':(large?480:120)+' ms'}
  const result = matches<cases.length
    ? (weight >= 2 ? 'Too much practice on one meaning. Add contrasting examples or reduce updates.' : 'A refund went to the general queue. Compare a small update with the other model.')
    : cost>budget?'Correct on four examples, over budget. Try adapting Compact at the same spending limit.'
      :'Both checks pass for this small trial. Lock the settings and measure fresh, varied tickets before rollout.'
  frames.push({actor:'Selection',action:result,why:'These are validation examples. Picking a model on this set makes it unsuitable for an independent final test.',state:metrics,tone:ok?'ok':'warn'})
  return {frames,ok,result,metrics,table:{headers:['Unseen at training','Expected','Refund score','Routed to'],rows:results.map(({row,score,prediction})=>[row.text,label(row.urgent),pct(score),label(prediction)])}}
}

export const selection:Experiment = {
  id:'model-selection', sim:0, title:'Choosing and adapting an AI model', level:'Beginner', minutes:14,
  concepts:['Artificial intelligence','Machine learning','Deep learning','Generative AI','Training vs inference','Fine-tuning','Model selection','Model limitations','Latency and cost'],
  definition:'Artificial intelligence (AI) is software doing tasks such as recognising a request. Machine learning is one way to build it. A model learns a rule from examples, then uses it on new inputs.',
  purpose:'Pick a way to route support tickets that catches refunds, avoids false alarms and meets a budget.',
  analogy:'A new colleague reviews labelled tickets during training. At the desk they sort new tickets using what they learned. This second step is inference.',
  mechanics:[
    'A fixed rule can match “refund” exactly. A learned model can recognise paraphrases. Deep learning stacks layers of calculations so later layers can combine earlier signals about words, phrases and context.',
    'Classification chooses from labels. Generative AI produces new content. A large language model generates text one piece at a time. It can also classify if you ask for a label. A smaller specialist is worth testing when the choices are fixed.',
    'Fine-tuning continues training a previously trained model. Here one adjustable number, a weight, changes how strongly “credit” suggests a refund. A curve called sigmoid turns the total signal into a score between 0 and 1. Scores of at least 0.50 route to Refund.',
    'A training update adds the gap between the correct label (1) and the score. Inference freezes the weight. Editing instructions changes the input without updating weights. For changing facts such as today’s deadline, look up the current policy.',
  ],
  example:'“Credit my card back” asks for a refund. “Where can I spend store credit?” does not. Raising one weight helps the first and can harm the second.',
  mistake:'A perfect training result can hide errors on new wording. Compare the two tickets that contain “credit”.',
  tradeoff:'Broad starts with more useful context in these fictional scores but costs more and has higher latency, the wait for a result. This one-weight exercise has no live model. It excludes training costs.',
  task:'Route all four validation tickets within five credits per 100. Find the fewest updates Compact needs. Then keep training until a different ticket goes wrong.',
  repair:'Use Compact and try two updates. Compare its score on both meanings with six updates. Test a broader mix before release.',
  controls:[{key:'model',label:'Starting model',options:['Compact','Broad']},{key:'updates',label:'Fine-tuning updates',min:0,max:6,unit:'updates'},{key:'budget',label:'Budget per 100 tickets',min:1,max:10,unit:'credits'}],
  initial:{model:1,updates:0,budget:5},broken:{model:0,updates:6,budget:5},fixed:{model:0,updates:2,budget:5},run:modelRun,
  questions:[
    {prompt:'Which change actually fine-tunes the model?',options:['Add a ticket to this prompt','Update a learned weight using the ticket label','Score a new ticket with frozen weights'],answer:1,
      feedback:['A prompt changes what this request contains.','Training adjusts a parameter. It can change later predictions even without the example in the prompt.','Scoring with a fixed model is inference.']},
    {prompt:'Two updates won on these four tickets. How should you estimate release quality?',options:['Test the chosen settings once on a new representative sample','Keep reporting 4/4 as the production success rate','Count only requests containing “credit”'],answer:0,
      feedback:['Selection already used these four labels. A separate test reduces selection bias.','Four trial examples cannot establish the production rate.','That slice helps diagnose one risk but leaves the rest unmeasured.']},
  ],
  interview:{prompt:'When would you avoid training a new model?',answer:'Start with a rule or an existing model. Measure misses, unnecessary escalations, cost and delay. Improve the input for unclear instructions, retrieve changing facts and consider tuning for stable patterns with enough labelled examples.',followUp:'Which mistake is more costly here, and how would that affect your routing threshold?'},
  sources:[['Google · Machine Learning Crash Course','https://developers.google.com/machine-learning/crash-course'],['Hugging Face · Fine-tuning a pretrained model','https://huggingface.co/learn/llm-course/chapter3/1']],
}
