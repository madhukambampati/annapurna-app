import { cosine } from '../../lessons/tokenization-embeddings/sim'
import type { Experiment, Frame, Run, Values } from '../types'

const ragSources:Experiment['sources'] = [
  ['Lewis et al. · Retrieval-Augmented Generation','https://arxiv.org/abs/2005.11401'],
  ['Ragas · Evaluation metrics','https://docs.ragas.io/en/stable/concepts/metrics/'],
]
const yes = (value:boolean) => value ? 'Yes' : 'No'
const percent = (hits:number,total:number) => total ? Math.round(hits/total*100)+'%' : 'Not assessed'

const library = [
  {id:'A',sku:'HX8',body:'Return in 60 days.', vector:[1,0]},
  {id:'B',sku:'HX7',body:'Delivery in 2 days.', vector:[0,1]},
  {id:'C',sku:'HX7',body:'Send it back within 14 days.', vector:[0.9,0.2]},
]

function searchRun({chunks=0,search=2,limit=1,rerank=0}:Values):Run {
  const query = 'Return HX7'
  const vector = [1,0]
  const indexed = library.map(doc => {
    const text = (chunks ? '' : doc.sku+' ') + doc.body
    const exact = query.split(' ').filter(w => text.includes(w)).length/2
    const similar = cosine(vector,doc.vector)
    const score = search===0 ? exact : search===1 ? similar : (exact+similar)/2
    return {...doc, text, exact, similar, score}
  })
  const pool = indexed.filter(d => d.score>0).sort((a,b)=>b.score-a.score)
  const candidates = pool.slice(0,limit)
  // This reranker can inspect only the text in candidate passages.
  const complete = (text:string) => text.includes('HX7') && /Return|back/.test(text)
  const ranked = rerank ? [...candidates].sort((a,b)=>Number(complete(b.text))-Number(complete(a.text))) : candidates
  const top = ranked[0]!
  const ok = complete(top.text)
  const hits = candidates.filter(d => complete(d.text)).length
  const metrics = {'Qualified passages':hits,'Precision':percent(hits,candidates.length),'Recall':percent(hits,1),'First choice':top.id}
  const result = ok?'C supports the HX7 return period of 14 days. Cite C.'
    : chunks?'Every passage lost its product heading. Keep headings with rules and rebuild the index.'
      : !hits?'No complete HX7 policy reached the shortlist. Expand the shortlist or combine exact and meaning scores.'
        :'C is in the shortlist but another passage came first. Rerank the candidates.'
  const frames:Frame[] = [
    {actor:'Ingestion',action:'Split the handbook into searchable passages.',why:'Each heading holds the product code. Dropping it makes different policies look interchangeable.',state:Object.fromEntries(indexed.map(d=>[d.id,d.text]))},
    {actor:'Index',action:'Store vectors beside the text.',why:'This toy representation uses two directions, returns and delivery. It deliberately ignores product codes.',state:Object.fromEntries(indexed.map(d=>[d.id,'['+d.vector.join(', ')+']'])),code:'Return HX7 → [1, 0]'},
    {actor:'Search',action:'Score each passage for “Return HX7”.',why:'Keep scores above zero. In a tie, the earlier handbook entry wins. A high meaning score can still match the wrong product.',state:{Method:['Keyword','Semantic','Hybrid'][search]!,Matches:pool.length},bars:indexed.map(d=>({label:d.id,value:Math.round(d.score*1000)/10,max:100}))},
    {actor:'Shortlist',action:'Pass at most '+limit+' candidates to the next stage.',why:'Exactly one source passage should qualify. Missing text cannot be recovered by rearranging candidates.',state:{Candidates:candidates.map(d=>d.id).join(' → '),'Needed source':'C with heading'},tone:hits?'ok':'warn'},
    {actor:'Context',action:'Use the first ranked passage as evidence.',why:rerank?'Prefer a passage containing both HX7 and a return phrase. Only shortlisted passages compete.':'No second check. The first candidate enters the prompt.',state:{Order:ranked.map(d=>d.id).join(' → '),Passage:top.text}},
    {actor:'Answer',action:result,why:'An answer needs the code and the rule together. When they are missing, abstain and investigate.',state:metrics,tone:ok?'ok':'error'},
  ]
  return {frames,ok,result,metrics,table:{headers:['ID','Indexed text','Exact','Meaning','Search score','Shortlist'],rows:indexed.map(d=>[d.id,d.text,d.exact,d.similar.toFixed(3),d.score.toFixed(3),yes(candidates.includes(d))])}}
}

export const hybrid:Experiment = {
  id:'hybrid-search',sim:0,title:'Find the right passage with hybrid search',level:'Intermediate',minutes:12,
  concepts:['Document ingestion','Chunking strategies','Embedding generation','Vector databases','Semantic search','Keyword search','Hybrid search','Reranking','Context precision','Context recall'],
  definition:'Hybrid search combines exact word matches with matches by meaning. A passage, also called a chunk, is a short piece of a document that search can return.',
  purpose:'Find a return deadline for one specific product even when the writer says “send it back”.',
  analogy:'A librarian recognises a request for a refund, while the catalogue checks the exact product code. Ask both before choosing the page.',
  mechanics:[
    'Ingestion reads documents, checks access and carries headings, versions and source IDs into each chunk. A fixed cut can split a rule from its heading. Section boundaries or a small overlap help preserve meaning. Overlap adds duplicates.',
    'An embedding turns a passage into a list of numbers called a vector. A vector database stores these with source IDs and can find neighbours efficiently. Compare queries in the same space. Cosine similarity is the dot product divided by both lengths. Parallel vectors score 1.',
    'Here exact score is the fraction of two query words present. Hybrid averages that and the toy similarity. Keep the best k matches. A reranker reads these candidates again, looking for both the code and the return condition.',
    'For this exercise, precision is the fraction of shortlisted passages usable as evidence. Recall is the fraction of required passages found intact. Also inspect what reaches the model. Only one excerpt fits here.',
  ],
  example:'A scores 1 by meaning but covers HX8. C scores about 0.976 by meaning, matches HX7 and says “send it back”. Hybrid scores are 0.750 for A and about 0.738 for C.',
  mistake:'A better reranker cannot recover a passage discarded before it runs.',
  tradeoff:'We use labelled vectors and exact scans. Real embedding models learn many dimensions. Large indexes may trade recall for speed. Hybrid systems can also combine ranks when scores use incompatible scales.',
  task:'Make C reach the answer using two candidates. Compare keyword, meaning and hybrid. Then drop headings without changing the other controls.',
  repair:'Keep the headings. Use Hybrid, two candidates and the code-and-rule check. Compare precision again with three candidates.',
  controls:[{key:'chunks',label:'Chunk boundary',options:['Include product heading','Keep body only']},{key:'search',label:'Search',options:['Keyword','Semantic','Hybrid']},{key:'limit',label:'Shortlist limit',min:1,max:3,unit:'passages'},{key:'rerank',label:'Rerank',options:['Keep first score','Check code and rule']}],
  initial:{chunks:0,search:2,limit:1,rerank:0},broken:{chunks:1,search:2,limit:2,rerank:1},fixed:{chunks:0,search:2,limit:2,rerank:1},run:searchRun,
  questions:[
    {prompt:'A shortlist has three passages. One qualifies and it is the only passage needed. What are precision and recall?',options:['100% and 33%','33% and 100%','Both 100%'],answer:1,feedback:['Precision uses all three returned passages in the denominator.','One of three returned qualifies. One of one required is present.','Two distractors reduce precision.']},
    {prompt:'A candidate has the right deadline but has lost its product code. What should change first?',options:['Ask the model for more fluent wording','Return fewer passages','Keep the heading with the rule and reindex'],answer:2,feedback:['Wording cannot restore a missing identifier reliably.','A smaller shortlist still contains detached rules.','Preserve enough source context to link the rule to its product.']},
  ],
  interview:{prompt:'How would you test a new index before switching traffic?',answer:'Keep a labelled mix of exact codes and paraphrases. Build the new index alongside the old one, check access filters and compare evidence recall, ranking, final answers and latency. Preserve a rollback option.',followUp:'How would you avoid counting overlapping copies of a passage twice?'},
  sources:[['pgvector · Vector search and hybrid retrieval','https://github.com/pgvector/pgvector'],['Google · Embeddings','https://developers.google.com/machine-learning/crash-course/embeddings'],...ragSources],
}

const faults = ['Current policy','No source','Index omitted policy','Search misses policy','Policy ranked second','Prompt drops policy','Stale index','Conflicting sources','Writer changes total','Writer refuses']
const current = 'R2 · 30 days'
const old = 'R1 · 14 days'
const other = 'Delivery · 2 days'
const conflict = 'R3 · 45 days'
function diagnose({fault=0,limit=1,repair=0}:Values):Run {
  const source = fault===1 && repair!==1 ? [] : fault===7 && repair!==5 ? [current,conflict] : [current]
  const index = fault===2 && repair!==1 ? [] : fault===6 && repair!==1 ? [old] : source
  const matches = fault===3 && repair!==2 ? [] : index
  const ranked = fault===4 && repair!==2 ? [other,...matches] : [...matches,other]
  const hits = ranked.slice(0,limit)
  const context = fault===5 && repair!==3 ? hits.filter(x=>x!==current) : hits
  const disputed = source.length>1
  const evidence = context.find(p => p!==other)
  const said = disputed ? 'Hold for policy owner' : !evidence || (fault===9 && repair!==4) ? 'I cannot confirm'
    : fault===8 && repair!==4 ? '90 days [R2]' : evidence===current?'30 days [R2]':'14 days [R1]'
  const ok = said==='30 days [R2]'
  const result = ok?'The answer cites the current 30-day policy. Repeat this check after a source update.'
    : !source.length?'A correct abstention. The library lacks an approved rule. Ask its owner to publish one before indexing.'
      : disputed?'Two sources claim authority. Hold the reply until the policy owner resolves the conflict.'
        : !index.length?'The approved rule exists but indexing skipped it. Rebuild from the approved source.'
          : index.includes(old)?'Faithful to R1, wrong today. Refresh the index and verify its revision.'
            : !matches.length?'Search missed an indexed rule. Inspect the query and filters before changing generation.'
              : !hits.includes(current)?'The right candidate ranked too low. Improve ranking or widen the shortlist.'
                : !context.includes(current)?'The result was retrieved but lost during prompt assembly. Reserve space for evidence.'
                  : said.includes('90')?'The writer changed 30 to 90 despite good context. Check claims against cited passages.'
                    :'The writer incorrectly refused an answer supported by R2. Check the response policy.'
  const metrics = {'R2 retrieved':yes(hits.includes(current)),'R2 in prompt':yes(context.includes(current)),'Policy answered':yes(ok)}
  const list = (rows:string[]) => rows.join(' / ') || 'None'
  return {
    frames:[
      {actor:'Policy desk',action:'Ask “How long can I return a coat?”',why:'Inspect approved originals first. The business expects one current rule. Conflicts need a decision by the owner.',state:{'Approved documents':list(source)}},
      {actor:'Indexer',action:'Read the searchable copy.',why:'A valid source can be omitted or an older copy can remain in the index.',state:{'Indexed rules':list(index),'Other text':other}},
      {actor:'Retriever',action:'Rank candidates and select up to '+limit+'.',why:'Compare all matched candidates with the shortlist. A delivery deadline answers a different question.',state:{Ranking:list(ranked),Retrieved:list(hits)}},
      {actor:'Prompt builder',action:'Inspect the exact passages given to the writer.',why:'A length limit or formatting bug can discard text after a successful search.',state:{Context:list(context)},code:'Use the return rule. Cite its revision.\nIf insufficient, decline.\n'+list(context)},
      {actor:'Response',action:'Simulated reply · '+said,why:'A rule conflict caught in the catalogue pauses generation. An unsupported number or unnecessary refusal can also arise in writing.',state:{Reply:said,'Source conflict':yes(disputed)}},
      {actor:'Review',action:result,why:'This exercise requires a supported current answer. A safe hold is preferable to guessing while upstream work remains.',state:metrics,tone:ok?'ok':'warn'},
    ],ok,result,metrics,
    table:{headers:['Stage','Evidence'],rows:[['Source',list(source)],['Index',list(index)],['Ranked',list(ranked)],['Context',list(context)],['Reply',said]]},
  }
}

export const diagnosis:Experiment = {
  id:'rag-diagnosis',sim:22,title:'Diagnose a wrong RAG answer',level:'Intermediate',minutes:14,
  concepts:['RAG architecture','Retrieval failures','Generation failures','Context construction','Knowledge freshness','Conflicting documents','Human review','Incorrect refusal'],
  definition:'Retrieval-augmented generation (RAG) finds source passages and gives them to a writer. Diagnose an incorrect answer by finding the first step where the evidence went missing or changed.',
  purpose:'Decide which team can fix an incorrect deadline. Search, source publishing and answer writing need different remedies.',
  analogy:'A clerk can quote an old handbook accurately. Check the edition, the page they received and the words they used.',
  mechanics:[
    'Keep a reference question and its approved source version. Check the original document, the searchable copy, then the ranked candidates. A document can exist and still be missing from search.',
    'Inspect the final input, called the context. A relevant passage may fall below a cutoff or disappear when text is trimmed. Compare the reply with both that input and the current policy.',
    'A missing source or unresolved conflict calls for abstention, a decision to withhold an unsupported answer. Route conflicting rules to an owner. Declining when adequate evidence exists is a separate failure.',
  ],
  example:'R1 says 14 days. R2 replaces it with 30 days. If the index still contains R1, the answer “14 days [R1]” has evidence and still gives bad advice.',
  mistake:'Increasing the passage count cannot recover a source that was never published.',
  tradeoff:'This fictional catalogue flags conflicts even when only one result fits. Production systems need explicit version, authority, access and expiry rules. Redact private text when debugging.',
  task:'Keep the fault in place. Find the first bad stage and try one intervention. Compare a missed search, a dropped prompt passage and an incorrect refusal.',
  repair:'Refresh missing or old copies, fix retrieval for a bad shortlist, reserve context for a dropped rule and check the writer for an unsupported or unnecessary refusal. Escalate conflicts.',
  controls:[{key:'fault',label:'Case',options:faults},{key:'limit',label:'Shortlist',min:1,max:3,unit:'passages'},{key:'repair',label:'Intervention',options:['Observe only','Publish and reindex current rule','Repair matching and ranking','Reserve prompt space','Validate and rewrite from evidence','Resolve with policy owner']}],
  initial:{fault:0,limit:1,repair:0},broken:{fault:5,limit:1,repair:0},fixed:{fault:5,limit:1,repair:3},run:diagnose,
  questions:[
    {prompt:'The source and top result both say 30 days, but the writer saw only delivery text. Where was the first loss?',options:['Prompt construction','Document creation','Text generation'],answer:0,feedback:['The right passage disappeared between ranking and writing.','The source contains the right value.','Even a careful writer would lack the return rule here.']},
    {prompt:'Two current policies disagree. What should a support assistant do?',options:['Pick the longer period','Ask an owner to resolve authority and withhold the promise','Average the numbers'],answer:1,feedback:['A more generous answer still needs authority.','Escalation prevents choosing a commitment the business never approved.','Neither document supports that invented compromise.']},
  ],
  interview:{prompt:'Would a better writer fix complaints after a policy update?',answer:'Inspect the active source revision and a failing trace first. If the search index still serves old rules, rebuild it and add a freshness test. A writer that faithfully repeats old text will continue misleading customers.',followUp:'How would you test both an unavailable rule and a refusal despite sufficient evidence?'},
  sources:ragSources,
}
