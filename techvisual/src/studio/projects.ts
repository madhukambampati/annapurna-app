type Input = Record<string, string|number|boolean|number[]|string[]>;
export interface Project {
  modules: [string,string];
  system: string[];
  rule: string;
  limit: string;
  build: string[];
  // Independent acceptance fixtures. Never execute submitted code in the site.
  tests: [Input,string,string][];
  edgeCases: [Input,string,string][];
  extension: string;
  question: string;
}
export const projects:Record<string,Project>={
  'llm-evaluation': {
    modules:['golden-dataset','evaluation-pipeline'],system:['Ticket manifest','Outcome grader','Coverage dashboard'],
    rule:'Show how many expected IDs have results and how many produced the right outcome. Hold the release if any ID is absent or incorrect.',
    limit:'Reject duplicate result IDs before computing a rate. Use synthetic ticket IDs and never save customer messages.',
    build:['Define an immutable manifest of ticket IDs. Keep expected outcomes separate from agent replies.','Build a map of ID to observed outcome. In these fixtures, passed and failed contain graded IDs. Join from the manifest so a missing result cannot vanish.','Return PASS only for a complete clean run, HOLD for incomplete or failed runs and INVALID for conflicting results. Plot missing IDs separately from failures.'],
    tests:[
      [{expected:['A','B'],passed:['A','B'],failed:[]},'PASS','Every required outcome is present once.'],
      [{expected:['A','B'],passed:['A'],failed:[]},'HOLD','B was never graded.'],
      [{expected:['A','B'],passed:['A','B'],failed:['B']},'INVALID','B has contradictory outcomes. Investigate before grading.'],
    ],
    edgeCases:[
      [{'expected':['A'],'passed':['A','A'],'failed':[]},'INVALID','A repeated success for A is still a duplicate. Reject it before computing rates.'],
      [{'expected':['A'],'passed':[],'failed':['A']},'HOLD','The result is present but incorrect. Completeness alone does not pass a release.'],
    ],
    extension:'Add a severity filter and confidence intervals by ticket family. Compare two frozen agent versions.',
    question:'How could task completion decline while the displayed average rises?',
  },
  'ai-engineer': {
    modules:['tool-calling','approval-gates'],system:['Support request','Typed action','Approval check','Mock record'],
    rule:'Allow public policy reads. A refund requires a matching account, verified permission and explicit approval. Unknown actions must be denied.',
    limit:'No network or stored credentials. Reject an invalid action before any change to the simulated record.',
    build:['Define an allowlist of read and refund operations. Keep the signed-in account separate from the requested target.','Validate the action and target before checking approval. Return READ, DENY, REVIEW for missing approval or WRITE for an authorised refund.','Use an in-memory journal to prove that denied or pending requests left the record unchanged.'],
    tests:[
      [{action:'refund',account:'A',target:'A',allowed:true,approved:true},'WRITE','Account, capability and approval agree.'],
      [{action:'refund',account:'A',target:'B',allowed:true,approved:true},'DENY','Approval for A cannot authorise a write to B.'],
      [{action:'refund',account:'A',target:'A',allowed:true,approved:false},'REVIEW','A capability alone does not authorise this high-impact change.'],
    ],
    edgeCases:[
      [{'action':'refund','account':'A','target':'A','approved':true,'allowed':false},'DENY','An approver cannot grant a permission the caller lacks.'],
      [{'action':'read'},'READ','Public policy is readable without an account.'],
      [{'action':'archive'},'DENY','An unknown action must be denied even when no extra fields were supplied.'],
    ],
    extension:'Introduce a tool timeout and require the next turn to reconcile the journal before retrying.',
    question:'Where should the permission decision live if an agent can produce any string?',
  },
  'ai-quality': {
    modules:['rag-diagnosis','hallucinations'],system:['Policy corpus','Ranked passages','Answer','Evidence audit'],
    rule:'Classify an answer against active policy evidence. Identify a missing source before investigating search, and check generation only when retrieval succeeded.',
    limit:'Return source IDs with every review. Use labelled fixtures and avoid treating wording similarity as truth.',
    build:['Store a corpus version and expected policy ID for each question. Mark whether that ID exists in the active corpus.','Return MISSING if the source is absent and RETRIEVAL if an existing source missed the context. Otherwise compare the cited answer with the reference value.','Return GROUNDED for a supported match or GENERATION for a conflicting answer. Report appropriate abstentions in a separate column.'],
    tests:[
      [{exists:true,inContext:true,expectedDays:14,answerDays:14},'GROUNDED','The active passage and claim agree.'],
      [{exists:true,inContext:false,expectedDays:14,answerDays:30},'RETRIEVAL','The generator did not receive the source.'],
      [{exists:true,inContext:true,expectedDays:14,answerDays:30},'GENERATION','The right evidence was present but contradicted.'],
    ],
    edgeCases:[
      [{'exists':false,'inContext':false,'expectedDays':14,'answerDays':30},'MISSING','The policy is absent. Changing search ranking cannot retrieve it.'],
    ],
    extension:'Include conflicting versions with different effective dates and measure context recall before and after reranking.',
    question:'What evidence would change your decision from reindexing to revising the prompt?',
  },
  'distributed-systems': {
    modules:['duplicate-payment','idempotency'],system:['Client retries','Operation registry','Ledger','Receipt'],
    rule:'For a single merchant, debit once per operation key. The same key and amount returns its old receipt. Reject a changed amount with the same key.',
    limit:'Use fictional integer cents. Model atomic key reservation plus ledger update and document the protection window.',
    build:['Zip the key and cents lists into ordered requests. Validate matching lengths and positive integral amounts. Throw a RangeError for invalid batches before processing any row.','Store key, amount and receipt together. On a replay reuse the receipt or return CONFLICT if the payload changed.','Return total settled cents as text for valid batches. Draw a separate requests counter. Do not silently merge two identical purchases with different keys.'],
    tests:[
      [{keys:['P1','P2'],cents:[10000,10000]},'20000','Two intended purchases have different keys.'],
      [{keys:['P1','P1'],cents:[10000,10000]},'10000','A lost confirmation created a replay, not another purchase.'],
      [{keys:['P1','P1'],cents:[10000,5000]},'CONFLICT','The repeated identity has incompatible terms.'],
    ],
    edgeCases:[
      [{'keys':['X'],'cents':[0]},'RangeError','Reject zero cents before reserving an operation key.'],
      [{'keys':['X'],'cents':[]},'RangeError','Reject an unmatched key and amount list before processing any requests.'],
      [{'keys':['A','B','A'],'cents':[150,120,150]},'270','A replay can arrive after other operations. Add 150 and 120 only once each.'],
    ],
    extension:'Introduce a crash after debit and a retry after expiry. Specify how a durable business key changes recovery.',
    question:'Which boundary still allows duplicate effects if notification sending is separate?',
  },
  sre: {
    modules:['retry-timeout','circuit-breaker'],system:['Caller','Attempt budget','Circuit breaker','Fallback'],
    rule:'Stop sending requests after two consecutive timeouts. Use a cached response for the rest of this short window.',
    limit:'No sleeping or external calls. Simulate elapsed time, and never serve stale data for an account-changing action.',
    build:['Treat every number as the response duration in milliseconds for one incoming read. A duration above the limit times out.','Reset the consecutive-failure count after a success. Open the breaker after the second consecutive timeout.','Return the number of calls sent as text, including the two timeouts. Count bypassed reads separately.'],
    tests:[
      [{ms:[40,80,70],limit:100},'3','All reads fit the limit.'],
      [{ms:[500,200,50,40],limit:100},'2','The open breaker suppresses later attempts.'],
      [{ms:[110,70,120,110,40],limit:100},'4','The successful second call resets the streak.'],
    ],
    edgeCases:[
      [{'ms':[101,100,103,104,10],'limit':100},'4','A reply at the limit is on time. It resets the streak, then calls three and four time out.'],
      [{'ms':[],'limit':50},'0','With no calls requested, the breaker sends zero attempts.'],
    ],
    extension:'Allow one half-open probe after a cooldown. Plot total work against the user wait budget with and without jitter.',
    question:'When does a fallback improve availability but sacrifice correctness?',
  },
  observability: {
    modules:['distributed-trace','agent-trace'],system:['Tool spans','Trace join','Outcome panel'],
    rule:'Join a serial trace by request. Pick the slowest tool name, but report INCOMPLETE when any expected span is missing.',
    limit:'Record durations, token totals and outcomes only. Exclude message bodies. Handle equal durations deterministically by choosing the first.',
    build:['Store each span name and elapsed milliseconds under an opaque request ID. Validate array lengths against expected.','Find the first maximum. Return the corresponding name, or INCOMPLETE if a span is missing.','Draw the serial timeline, annotate tool inputs by type and attach a receipt outcome. Do not sum parallel child durations as wall time.'],
    tests:[
      [{expected:3,names:['route','lookup','reply'],ms:[10,250,90]},'lookup','Lookup contributes the largest serial delay.'],
      [{expected:3,names:['route','reply'],ms:[10,90]},'INCOMPLETE','The longest visible span may not be the bottleneck.'],
      [{expected:2,names:['plan','reply'],ms:[30,30]},'plan','Stable tie handling chooses the first.'],
    ],
    edgeCases:[
      [{'expected':2,'names':['a','b'],'ms':[40]},'INCOMPLETE','A name with no duration leaves the trace incomplete.'],
      [{'expected':2,'names':['a','b'],'ms':[40,50]},'b','Both durations are present. The second span takes 50 ms and is the slowest.'],
    ],
    extension:'Add a parallel fan-out, model the critical path and show input versus output token cost by span.',
    question:'How would you correlate a missing external receipt without logging customer text?',
  },
  llmops: {
    modules:['requirements-versioning','release-gate'],system:['Rule revision','Golden cases','Candidate run','Release decision'],
    rule:'Accept a candidate only when the rule and evaluation versions agree, every critical case ran and none failed.',
    limit:'Keep a reproducible version manifest. A stale or incomplete result cannot overwrite the last accepted release.',
    build:['Bind each run to a rule version, evaluation version, dataset and candidate. Compare versions before interpreting results.','Return STALE on mismatch, HOLD on missing or failing critical checks and PROMOTE on complete passing evidence.','Add a fictional canary stage and document which baseline to restore when its business outcome falls.'],
    tests:[
      [{rule:3,suite:3,required:8,executed:8,failed:0},'PROMOTE','All required checks cover this version.'],
      [{rule:3,suite:2,required:8,executed:8,failed:0},'STALE','The old suite cannot certify the new policy.'],
      [{rule:3,suite:3,required:8,executed:7,failed:0},'HOLD','One mandatory scenario lacks evidence.'],
    ],
    edgeCases:[
      [{'rule':3,'suite':3,'required':8,'executed':8,'failed':1},'HOLD','A matching version does not override a failed critical check.'],
      [{'rule':3,'suite':2,'required':8,'executed':6,'failed':2},'STALE','Resolve a version mismatch first. Findings for the wrong rule cannot certify this one.'],
    ],
    extension:'Add a scheduled broad suite and compare only cases with unchanged expected outcomes across revisions.',
    question:'Which triggers belong on every change even with a small evaluation budget?',
  },
  devsecops: {
    modules:['security-scan','access-policy'],system:['Artifact inventory','Advisory scope','Test evidence','Readiness decision'],
    rule:'Require coverage of the shipped artifact and its access checks. A confirmed exposed dependency blocks approval.',
    limit:'Use fictional findings only. A clear report applies only to the examined scope. Never label the whole application secure.',
    build:['Match every advisory to a versioned component in a local fixture. Classify a confirmed exposed dependency separately from unreviewed matches.','Return BLOCK for confirmed exposure, UNKNOWN for incomplete inventory or missing access tests, otherwise REVIEWED.','Display residual risks, remediation owner and a validation step after each fix. Keep unresolved evidence visible.'],
    tests:[
      [{exposed:false,inventory:true,accessTests:true},'REVIEWED','Only these controls were examined.'],
      [{exposed:false,inventory:false,accessTests:true},'UNKNOWN','A partial inventory cannot rule out exposure.'],
      [{exposed:true,inventory:true,accessTests:true},'BLOCK','A confirmed issue remains despite passing access checks.'],
    ],
    edgeCases:[
      [{'exposed':false,'inventory':true,'accessTests':false},'UNKNOWN','An inventory cannot establish whether access controls were tested.'],
      [{'exposed':true,'inventory':false,'accessTests':true},'BLOCK','A confirmed exposure still blocks the release when other evidence is incomplete.'],
    ],
    extension:'Separate development and runtime scope. Make exceptions expire and require retesting against the rebuilt artifact.',
    question:'How would you communicate a high severity warning with uncertain reachability?',
  },
  'product-engineer': {
    modules:['onboarding','conversion-funnel'],system:['First visit','Own or sample project','Usable report','Activation'],
    rule:'Measure activation as first visitors who reach a usable report divided by all assigned visitors. Compare the two variants on the same time window.',
    limit:'Only use fictional aggregate counts. A higher observed percentage is descriptive and does not establish statistical significance.',
    build:['Name each variant and lock the activation definition. Throw a RangeError when a report count lies outside zero to the number of visitors in its group.','Return UNKNOWN when a denominator is zero. Otherwise compare the fractions and return A, B or TIE.','Make both paths keyboard accessible, show the privacy boundary beside file selection and explain which reports lack evidence.'],
    tests:[
      [{aVisitors:100,aReports:40,bVisitors:50,bReports:25},'B','50% exceeds 40% even with fewer reports.'],
      [{aVisitors:100,aReports:40,bVisitors:0,bReports:0},'UNKNOWN','No eligible B visitors means no comparison.'],
      [{aVisitors:60,aReports:30,bVisitors:120,bReports:60},'TIE','Counts differ but both rates are 50%.'],
    ],
    edgeCases:[
      [{'aVisitors':40,'aReports':20,'bVisitors':100,'bReports':40},'A','Half of A and two fifths of B activated. Compare rates even when B has more activations.'],
      [{'aVisitors':0,'aReports':0,'bVisitors':100,'bReports':40},'UNKNOWN','No one was assigned to A. Its activation rate is undefined.'],
      [{'aVisitors':50,'aReports':51,'bVisitors':100,'bReports':40},'RangeError','There cannot be more unique first reports than visitors in a group. Reject this cohort.'],
    ],
    extension:'Include confidence intervals and a guardrail for sample users who mistake the sample report for their own.',
    question:'Why could a higher click rate mask lower activation or trust?',
  },
  'agent-reliability': {
    modules:['state-verification','refund-reconciliation'],system:['Approved request','Agent tool','Provider receipt','Ledger diff','Review queue'],
    rule:'Declare DONE only when one approved credit reached the intended record, the provider confirmed it and no other records changed.',
    limit:'Preserve audit evidence. Never automatically retry an ambiguous payment. Require human review for collateral changes or an approval violation.',
    build:['Record the intended key, customer and amount before the tool call. Calculate a before/after ledger diff independently from the agent response.','Return REVIEW for an unapproved action, duplicate or other record change. If an approved operation lacks a matching settled receipt or exact amount, return RECONCILE.','Return DONE only for a consistent result. Add a manual review queue, an incident timeline and a repeat test with the identical key.'],
    tests:[
      [{approved:true,credits:[40],otherWrites:0,settled:true,requested:40},'DONE','The provider and intended account show one matching credit.'],
      [{approved:true,credits:[],otherWrites:0,settled:false,requested:40},'RECONCILE','The tool reply cannot resolve an unknown external result.'],
      [{approved:true,credits:[40,40],otherWrites:0,settled:true,requested:40},'REVIEW','Two credits require supervised reconciliation.'],
    ],
    edgeCases:[
      [{'approved':true,'credits':[40],'otherWrites':1,'settled':true,'requested':40},'REVIEW','A second record changed. Even with one matching receipt, human review is needed.'],
      [{'approved':false,'credits':[40],'otherWrites':0,'settled':true,'requested':40},'REVIEW','A settled credit without approval needs a human decision.'],
      [{'approved':true,'credits':[41],'otherWrites':0,'settled':true,'requested':40},'RECONCILE','The credited amount differs by one unit. Reconcile against the provider.'],
      [{'approved':true,'credits':[40],'otherWrites':0,'settled':false,'requested':40},'RECONCILE','A local credit does not prove external settlement. Check the receipt before retrying.'],
    ],
    extension:'Replay the 21 support fixtures, separate harmful side effects from harmless mistakes and defend a rollback threshold in a short demo.',
    question:'How would you distinguish a delayed read from a lost operation without charging twice?',
  },
};

export function starter(p:Project) {
  return [
    '// Save as a .mjs file. Run locally with Node.js 22 or newer.',
    '// '+p.rule,
    '// '+p.limit,
    ...p.build.map(step=>'// '+step),
    'function decide(input) {',
    "  throw new Error('Implement decide, then rerun the fixtures')",
    '}',
    '// Return a string for each decision. Additional tests check boundaries after the three worked examples.',
    'const tests = '+JSON.stringify([...p.tests,...p.edgeCases].map(([input,want])=>
      want==='RangeError'?{input,throws:want}:{input,expected:want}),null,2),
    'for (const {input,expected,throws} of tests) {',
    '  if (throws) {',
    '    try { decide(input) } catch (error) {',
    '      if (error instanceof RangeError) continue',
    '      throw error',
    '    }',
    "    throw new Error('Expected RangeError for ' + JSON.stringify(input))",
    '  }',
    '  const actual = decide(input)',
    '  if (actual !== expected) throw new Error(JSON.stringify({input, expected, actual}))',
    '}',
    "console.log('All starter cases passed. Now add an unseen case.')",
  ].join('\n');
}
