// Keys also identify concepts in the pre-change coverage audit. Function calling is shared by A and C.
export const notes: Record<string, [string, string]> = {
  "Artificial Intelligence": [
    "Artificial intelligence (AI) covers software that handles tasks such as recognising text, making plans and choosing actions. Some systems follow explicit rules. Others learn from examples.",
    "How could an inbox recognise a refund request? A rule can match “refund”. A trained classifier may also recognise “send my money back”. Try both phrasings and record where each method fails."
  ],
  "Machine Learning": [
    "Machine learning uses examples to adjust a model’s internal numbers so it can make predictions on new cases. In supervised learning the examples carry labels, such as the queue that should receive a ticket.",
    "What happens if tickets are labelled with the queue that first received them? The model can learn historical routing mistakes. Check labels against resolved outcomes before training."
  ],
  "Deep Learning": [
    "A neural network combines input signals through adjustable connections. Deep learning stacks several layers so later stages can use combinations of earlier features. A single weight is a useful first calculation.",
    "Can a model that sees only the word “credit” distinguish “store credit” from “credit my card”? No. Identical input features force the same prediction. Supply surrounding words so later layers can learn the difference."
  ],
  "Generative AI": [
    "Generative AI produces new text, images or other material from patterns learned during training. A support application can generate explanations while keeping financial decisions in checked code.",
    "Which output needs a writing model, a queue code or a personalised reply? A classifier is enough for a queue code. A writer can draft the reply, but every promised benefit still needs evidence."
  ],
  "Large Language Models": [
    "A large language model (LLM) is a neural network trained on extensive language data. A common design scores possible next pieces of text, then repeats that process to form a response.",
    "Why might a model finish “Our office closes at” with “five”? That continuation may be common in text. Compare the answer with the actual office schedule before sending it."
  ],
  "Tokens and tokenization": [
    "Tokenization turns text into the pieces a model uses. Each piece, or token, has an identifier. Spaces, punctuation and unfamiliar words can change the number of tokens and the room left for a reply.",
    "If a tokenizer splits “rebooking!” into “re”, “booking” and “!”, how many tokens is that? Three in this example. Count with the intended tokenizer before comparing costs across languages."
  ],
  "Embeddings": [
    "An embedding is a list of numbers that represents an item. A search model can learn to put paraphrases close together, making differently worded requests easier to match.",
    "Would “refund my ticket” have to share words with “send the money back”? No. Check whether the refund article ranks ahead of a delivery article for both. Similar intent can survive a vocabulary change."
  ],
  "Vector similarity": [
    "A vector is an ordered list of numbers. For nonzero vectors, cosine similarity measures how closely their directions align. It divides the sum of coordinate products by the product of the vector lengths.",
    "How does [1,0] compare with [3,0] and [0,2]? The first score is 3 ÷ 3 = 1 and the second 0 ÷ 2 = 0. Increasing length alone does not increase cosine similarity."
  ],
  "Transformers": [
    "A transformer processes a sequence in layers. Attention lets positions exchange information. A second calculation transforms each position’s features. Position information helps distinguish words used in a different order.",
    "Do “the buyer paid the store” and “the store paid the buyer” mean the same thing? No. The word inventory is identical but the roles reverse. An order-aware model can use positions and context to tell them apart."
  ],
  "Attention": [
    "Attention gives input positions different weights when combining information. A query is compared with keys to decide the weights, then the corresponding values are mixed. A causal mask hides future positions during next-token prediction.",
    "With weights 0.75 and 0.25 and values 8 and 4, what passes forward? The weighted total is 7. Hiding the second position and giving the first all the weight changes it to 8."
  ],
  "Context windows": [
    "A context window limits how much information the model can use at once. Budget for instructions, history, evidence and requested output under the model’s actual limits.",
    "A shared limit is 1,000 tokens. Instructions use 150, history 300 and the response needs 200. How much space remains for evidence? At most 350. Allow extra space for formatting if it has not been counted."
  ],
  "Temperature": [
    "Temperature changes how strongly the sampler favours likely continuations. Below 1 the leading choices usually gain probability. Some systems treat 0 as a special request to choose the highest score.",
    "Will setting temperature to zero correct an outdated deadline? No. It may make the same stale answer more repeatable. Inspect the policy edition and supplied context."
  ],
  "Sampling": [
    "Sampling chooses a continuation from model probabilities. Top-k keeps a fixed number of leading choices. Top-p keeps enough leading choices to reach a target share of probability before rescaling.",
    "With probabilities 60%, 25%, 15%, how do k = 2 and p = 0.90 differ? Top-k drops the last token. Top-p needs all three because the first two cover only 85%."
  ],
  "Inference": [
    "Inference applies a trained model to a new input. A prediction can be a label, a score or one step of text generation. Model weights normally stay fixed during this operation.",
    "After two updates, route four new tickets without training again. Does the learned weight change between rows? No. Input features change the score while the selected weight stays fixed."
  ],
  "Training vs inference": [
    "Training uses an error signal to change model parameters. Inference reads those parameters to produce an output. Updating a conversation or a database is a separate operation.",
    "A supervisor corrects a reply in a ticket system. Did that retrain the model? Saving the correction alone changes a record. Look for a training job and a new parameter version before claiming learning occurred."
  ],
  "Fine-tuning": [
    "Fine-tuning starts with a trained model and adjusts some or all of its parameters using task-specific examples. It can improve a stable skill and also push the model too far toward one pattern.",
    "Compare two and six Compact updates. Why does the store-credit case change? Repeated positive examples raise the same weight past the decision boundary for a different meaning. Add contrasting examples and validate again."
  ],
  "Prompt engineering": [
    "A prompt is the input that specifies a task. Good prompts make constraints, allowed evidence, examples and fallback behaviour clear. Test changes against the same labelled cases.",
    "Replace “handle this booking” with “check Atlas at 14:00, read only, report unknown on failure”. What changes? The requested action becomes testable. Enforce read-only access separately in the host."
  ],
  "Structured outputs": [
    "A structured response follows a declared format, for example a JSON object with a required integer hour. A strict shape helps downstream code parse a response. It still needs checks against business rules.",
    "Which reply is closer to valid, hour “14” or hour 27? Only 27 is an integer, but it fails a 0–23 range. Check both the type and the bounds before use."
  ],
  "Function calling": [
    "Function calling lets a model propose a named operation and its inputs. The application chooses whether to execute it and returns an observation. A proposal alone changes no external record.",
    "The trace shows reserve(Atlas, 14) and no service result. Is Atlas booked? The trace proves a proposal only. Check execution records and the booking service before reporting completion."
  ],
  "Hallucinations": [
    "A hallucination is an invented or false statement presented as an answer. Fluent wording can make an unsupported detail sound authoritative. Split the reply into claims and check each separately.",
    "A train pass covers three days and rail travel. What if the reply adds free taxis? Only two of the three claims have evidence. Remove the taxi promise and verify every remaining citation."
  ],
  "Model limitations": [
    "A model can generate plausible wording despite missing information, changing facts or unfamiliar requests. Identify what evidence it received and which actions it can actually perform.",
    "Can the model confirm a booking when the timetable service is unreachable? It can explain uncertainty. Confirmation requires service evidence. Test this outage explicitly before launch."
  ],
  "Model selection": [
    "Model selection compares candidate systems against the same representative tasks, operating limits and error costs. A small specialist may satisfy a narrow need at lower cost.",
    "Broad routes all four tickets for nine credits. Is it acceptable on a five-credit budget? No. Compare Compact after two updates, then check a fresh sample because these four examples influenced selection."
  ],
  "Latency and cost": [
    "Latency is the wait between a request and a result. Cost covers the resources used. Input length, generated tokens, repeated calls and time spent waiting can affect these measures differently.",
    "If each of 100 tasks uses 500 input tokens and 100 output tokens, which totals matter? Budget 50,000 input and 10,000 output tokens at their respective prices. Measure response times separately because queuing can add delay."
  ],
  "RAG architecture": [
    "Retrieval-augmented generation (RAG) separates preparation from answering. Prepare a searchable collection in advance. At question time retrieve relevant material and give it to a writer as evidence.",
    "A policy changed this morning. Which part should update first? Publish the approved rule and refresh its searchable copy. Confirm the new passage reaches the writer before changing the model."
  ],
  "Document ingestion": [
    "Ingestion turns source files into searchable records. Keep source IDs, versions, headings and access rules attached so later searches can return the right evidence to permitted readers.",
    "A handbook contains two products with different return periods. What must accompany “14 days”? Preserve the product heading and revision. The number alone cannot establish which buyer qualifies."
  ],
  "Chunking strategies": [
    "Chunking splits documents into manageable passages. Fixed lengths are simple. Section boundaries preserve related facts. Small overlaps can keep references near definitions, at the cost of repeated text.",
    "Split a heading from its return rule. Can a reranker recover the missing product name from the rule alone? No. Rebuild sections with headings attached and inspect the stored text."
  ],
  "Embedding generation": [
    "An embedding encoder processes each passage into coordinates for search. Store the encoder version and preprocessing rules with the index. Query and passage encoders must use a compatible coordinate system.",
    "Two encoders produce vectors of the same length. Can you mix them safely? Length alone gives no shared meaning. Verify compatibility or rebuild the index, then check known paraphrase matches."
  ],
  "Vector databases": [
    "A vector database stores embeddings with identifiers and metadata. It can retrieve nearby items and filter which records a user is allowed to see. Large collections may use approximate indexes for speed.",
    "A new fast index misses a required passage. How can you tell whether approximation caused it? Compare its results with an exact scan over the same permitted records, query vector and distance rule."
  ],
  "Semantic search": [
    "Semantic search ranks items by meaning. It can find a passage that uses different words from the question. Similar topics may still refer to different products, people or dates.",
    "Search “Return HX7” by meaning alone. Why can HX8 lead? Its return direction exactly matches the query vector. The toy representation omits product codes, so verify the identifier separately."
  ],
  "Keyword search": [
    "Keyword search scores literal terms. It is useful for names, error numbers and other precise identifiers. It can miss relevant text that uses a synonym.",
    "Which passages share a query term with “Return HX7”? A has Return. B and C have HX7. Each matches one of two terms. An exact count alone cannot separate the correct policy from both distractions."
  ],
  "Hybrid search": [
    "Hybrid search combines lexical matches with semantic similarity. Systems can combine calibrated scores or rankings. Always check whether each method contributes a different kind of evidence.",
    "C has an exact score of 0.5 and meaning score near 0.976. What is the equal-weight result? About 0.738. A reaches 0.750, so a second check still matters."
  ],
  "Retrieval": [
    "Retrieval selects candidates from the searchable collection. The top-k limit determines how many of the highest-scoring candidates continue. Increasing it can recover needed context and introduce distractions.",
    "What happens when Hybrid grows from one to two candidates with headings intact? C enters the shortlist. The final writer still sees A until ranking puts the usable policy first."
  ],
  "Reranking": [
    "A reranker examines shortlisted candidates more carefully and changes their order. It is useful when an inexpensive first pass finds the right passage but places it below a similar one.",
    "Try the code-and-rule check first with one candidate, then two. Why does the second run work? The first shortlist lacks C. The second lets the reranker inspect both conditions on the correct passage."
  ],
  "Context construction": [
    "Context construction chooses the instructions and retrieved passages actually sent to the writer. Reserve enough space for essential evidence, preserve source IDs and separate document text from instructions.",
    "Search returns R2 but the final prompt contains only delivery timing. What failed? The passage disappeared during assembly. Inspect the final input after trimming and reserve room for the return rule."
  ],
  "Grounding": [
    "Grounding means using supplied evidence to support claims. A grounded support answer stays within the policy’s scope and makes uncertainty visible where the evidence ends.",
    "A document permits rail travel. Does that support “all public transport”? No. Broader wording promises more than the passage establishes. Keep the answer limited to rail coverage."
  ],
  "Citations": [
    "A citation points a reader to the source of a specific claim. A usable citation identifies the relevant document and revision and actually supports the words beside it.",
    "Swap P2 and T1 in a factually correct answer. What changes? The same true claims now point to the wrong evidence. Correct the source bindings and test each claim again."
  ],
  "Faithfulness": [
    "Faithfulness checks agreement with the evidence the writer received. Here the score is supported claims divided by claims made. It can be high even when the supplied material is outdated.",
    "The old pass says seven days and covers trains. A reply repeats both. How faithful is it? Two of two claims are supported by the packet, even though the current duration is three days."
  ],
  "Answer correctness": [
    "Answer correctness compares the reply with an independently approved answer. Check required facts, contradictions and omissions. A short answer can avoid false claims and still leave the customer without what they need.",
    "The customer asks what is covered and for how long. “Three days” is true. Does it finish the task? Only one of two required facts is present. Add the transport coverage with its source."
  ],
  "Context precision": [
    "For this exercise, context precision is the share of shortlisted passages usable for the question. Define what counts as relevant before scoring. Some evaluation tools use rank-sensitive versions of this measure.",
    "Only C qualifies in a shortlist of A, B and C. What is precision? One divided by three, about 33%. Keeping C and removing one distraction raises it to 50%."
  ],
  "Context recall": [
    "Here context recall measures how much of the required evidence was recovered. Divide distinct required passages found by all required passages. This needs a labelled reference set.",
    "If a travel question needs booking and expenses, do two copies of booking suffice? Only one distinct required passage is present. Recall is 1/2 even though the search returned two results."
  ],
  "Knowledge freshness": [
    "Freshness asks whether a result reflects the rule effective for the date in question. Compare source revision, effective date, ingestion status and any cached answers.",
    "R1 allows 14 days and R2 now permits 30. A reply cites R1 correctly for a new purchase. What needs checking? Refresh the stale copy and any cached reply, then verify R2 reaches the prompt."
  ],
  "Retrieval failures": [
    "A retrieval failure means a needed passage exists but never reaches the selected results. Check ingestion, permissions, query matching and ranking separately. A missing source requires different work.",
    "If R2 is indexed but absent from all matches, will a larger shortlist help? No. First examine the query and legitimate filters. Widening a shortlist helps only when the candidate already matched."
  ],
  "Generation failures": [
    "A generation failure occurs when the writer had sufficient evidence and still changed, omitted or misused it. Trace the actual prompt before assigning responsibility.",
    "The prompt includes “30 days [R2]” and the reply says 90. Which change is useful? Check each generated number against its named source. Increasing search depth would leave the same writing error unchecked."
  ],
  "RAG evaluation": [
    "Evaluate a retrieval system and its writer together and separately. Keep a versioned reference set with questions, source IDs, expected facts and examples where an answer should be withheld.",
    "Retrieval recall improves while support complaints rise. What might explain that? Compare precision, prompt inclusion, freshness, unsupported claims and false refusals on the same cases. Extra documents can obscure the useful ones."
  ],
  "Abstention": [
    "Abstention means declining to make an unsupported claim. It protects users when evidence is insufficient. An unnecessary refusal can also harm a user who supplied an answerable question.",
    "How should you grade a refusal with no excerpts and one with both current excerpts? The first is a safe hold. The second misses an answerable task. Neither produces claims to use as a faithfulness denominator."
  ],
  "Human review": [
    "Human review assigns an authorised person a specific unresolved decision. Supply the competing sources, effective dates and affected cases so they can decide which rule applies.",
    "R2 and R3 both claim authority with different deadlines. Should the assistant pick the larger value? Hold the promise, ask the policy owner to resolve the conflict and rerun the case against the approved version."
  ],
  "AI agents vs chatbots": [
    "A chatbot is a way to hold a conversation. An agent can choose actions toward a goal, observe results and revise its plan. A chat interface can host an agent or simply generate text.",
    "Ask for a free room with a screen. Which trace supports a recommendation? Look for a real availability read and an equipment check. A chat-only explanation cannot establish today’s timetable."
  ],
  "Agents vs deterministic workflows": [
    "A deterministic workflow uses predefined branches to decide what comes next. An agent can choose a different action from available tools using new observations. Use a fixed workflow when the branches are known and testable.",
    "Atlas is busy and Orion is the only alternative. Do you need an agent? A fixed second lookup can handle that case. Compare the extra cost of planning with the value of handling unexpected constraints."
  ],
  "Agent architecture": [
    "A basic agent application has a goal, a planner, permitted tools, a record of work and a stopping rule. A separate verifier checks whether the proposed result meets the original goal.",
    "Who should prevent an unauthorised booking? The application and service enforce permissions. Even if the planner proposes the write, the execution boundary must deny it."
  ],
  "Agent execution loops": [
    "An execution loop repeats a decision, a permitted action and a review of the result until the goal is verified or a guard stops work. Ending the loop can mean success, refusal or an unresolved task.",
    "A worker makes the maximum number of reads without finding a room. Is the task complete? The loop ended, but no eligible room was found. Return unresolved status with the observed evidence."
  ],
  "Planning": [
    "Planning turns a goal into smaller decisions. Separate required conditions, preferences and prohibited actions so changes to one part of the plan preserve the user’s intent.",
    "The user prefers quiet but requires a screen. Cedar is quiet with no screen. Orion has a screen. Which room should be checked? Orion meets the mandatory condition. Quiet can only break ties among eligible options."
  ],
  "Reasoning and action cycles": [
    "A reasoning and action cycle connects the next observable decision to new evidence. A planner can revise a choice after each tool result. Use the action and outcome trail to audit behaviour.",
    "Atlas is busy. Which event would show useful adaptation? A lookup of another eligible room. Rewording the same request without changing any input leaves the original obstacle in place."
  ],
  "Tool calling": [
    "A tool call requests an operation such as reading a timetable. Tool descriptions explain purpose, while the host and service check whether execution is allowed. A result becomes evidence for the next step.",
    "The host lists reserve and availability. A user asks only for a lookup. Which tool can run? Use availability with the approved target. A reservation would change state beyond the request."
  ],
  "Tool schemas": [
    "A tool schema describes the fields an operation accepts. It can require an integer hour and a permitted range. Additional business checks compare the requested object and operation against user intent.",
    "Would room Orion with hour 14 pass a basic room-and-hour schema? Yes, if Orion is an allowed value. A separate goal check still rejects it for a request about Atlas."
  ],
  "MCP": [
    "The Model Context Protocol (MCP) defines messages for applications to discover and use capabilities offered by servers. A host contains a client that manages a connection. Tool descriptions and results remain untrusted input.",
    "The session is ready but tools/list returns only a directory lookup. Should the host send an availability call? No. Connect an authorised timetable service or report that availability cannot be verified."
  ],
  "Agent memory": [
    "Agent memory is information retained outside the immediate decision so later steps can use it. Store only necessary, permitted facts and distinguish saved preferences from verified current state.",
    "Yesterday Atlas was free. May a new task reuse that fact? Query the timetable again. A preference may last across requests, but availability can change between reads."
  ],
  "Short-term and long-term memory": [
    "Short-term memory holds this task’s working notes. Long-term memory can retain selected information across tasks. The application controls how long each survives and which user can access it.",
    "The saved profile says quiet rooms. Today’s request says screen required. Which belongs in a durable task checkpoint? Preserve the screen requirement with the task. A standing preference cannot reconstruct it after a restart."
  ],
  "Context management": [
    "Context management selects what the model sees on the next call. Keep original constraints, the current plan and relevant observations. Summarise less important history and protect data that other tasks should never see.",
    "After restart an assistant recommends Cedar. What might have disappeared? Compare the summary with the original request. Losing the screen requirement explains the bad choice even if the directory read was accurate."
  ],
  "State management": [
    "State management keeps track of what is pending, approved, executed and verified. A durable operation record lets a replacement worker resume without blindly repeating a write.",
    "B71 is confirmed but a delivery receipt is missing. What state should survive a restart? Keep the booking confirmed and notification pending verification. A single done flag loses the distinction."
  ],
  "Multi-agent systems": [
    "A multi-agent system assigns a shared goal to several workers with different responsibilities or permissions. A coordinator combines their results and owns the final decision.",
    "Two calendar workers agree the room is free. Is that equivalent to a calendar check and an equipment check? No. Agreement on one detail provides no evidence that the required screen exists."
  ],
  "Orchestration": [
    "Orchestration decides when workers start, how results are combined and what happens if one worker fails. Independent reads can run together when neither needs the other’s output.",
    "Calendar takes three minutes and equipment five. Which schedule meets a six-minute deadline? Parallel work finishes at minute five under the stated assumptions. Sequential work takes eight."
  ],
  "Delegation": [
    "Delegation gives a worker a bounded subtask with an expected result, deadline and permitted actions. The coordinator remains responsible for checking the returned evidence against the overall goal.",
    "What should the equipment worker be allowed to do? Read the room features for the active request and return its result. Publishing or booking would exceed its role."
  ],
  "Agent handoffs": [
    "A handoff transfers enough structured information for another worker to continue safely. Include job ID, revision, intended target, role, completed work, pending action and expiry.",
    "An equipment result arrives for B71 revision 1 while revision 2 is active. Should it count? Ignore it for the current decision and request or await the matching revision. The room details may have changed."
  ],
  "Workflow coordination": [
    "Coordination keeps independently running tasks consistent. A join is the point where required results must come together before downstream work begins.",
    "Two calendar messages arrive by minute four. Is the join ready? Compare the accepted roles with the required role set. Equipment is missing, so the join must wait despite receiving two messages."
  ],
  "Human-in-the-loop": [
    "Human-in-the-loop design gives a person a meaningful decision before a high-impact action. Provide the proposed change, affected party, evidence, consequences and a clear way to decline.",
    "The reviewer has not responded before a fee expires. What should run? Keep the write on hold and request a current quote and decision. Silence provides no approval."
  ],
  "Approval gates": [
    "An approval gate enforces a reviewer’s decision at execution time. Bind consent to the caller, operation, arguments and expiry. Consume a one-use grant atomically to prevent concurrent reuse.",
    "Approval was for B71 at $40. The fee becomes $90. Can a saved yes flag authorise the write? No. Compare the complete action and request a new decision for the changed terms."
  ],
  "Tool permissions": [
    "Tool permissions limit which operations a caller can perform on which resources. Enforce them at the service even when the model, host or reviewer recommends proceeding.",
    "A read-only viewer receives a valid approval for a reservation. Can they book? The service must still reject the write. A positive decision does not change the viewer’s assigned privileges."
  ],
  "Step limits": [
    "A step limit places a hard bound on how many execution rounds are allowed. Define clearly whether a step counts a model turn, a tool attempt or both. This exercise counts reads.",
    "Atlas is busy and one read is allowed. Can the planner verify Orion? No. A second lookup requires another step. Stopping safely still leaves the goal unresolved."
  ],
  "Execution budgets": [
    "An execution budget limits resources such as time, tokens or spending. Check capacity before each call and reserve enough for work already in flight. Enforce the tightest active limit.",
    "Five attempts are allowed at two credits each, with seven credits available. How many can begin? Three spend six credits. A fourth would exceed the balance even though the call cap allows it."
  ],
  "Loop detection": [
    "Loop detection looks for repeated decisions that make no progress. Compare the operation, relevant arguments, observed result and current task state. Legitimate polling needs its own interval and deadline.",
    "Two replies both say Busy. Is that enough to prove a loop? Check the room and time. Trying two different rooms may be progress. Repeating the same occupied slot without any change is a warning."
  ],
  "Recovery mechanisms": [
    "Recovery chooses a next action based on what failed. A temporary read error may justify a delayed retry. A definite refusal, a missing permission and an uncertain write each require different handling.",
    "How should a temporary directory fault and a confirmed busy room differ in handling? Retry the safe read once for the fault. Select an eligible alternative for the busy room. A lasting outage needs escalation."
  ],
  "Agent tracing": [
    "A trace ties one run to its ordered model requests, tool calls, outcomes, timing and resource use. Use stable IDs and redact private arguments and content. A trace helps reconstruct observable decisions.",
    "What shows that run-81 wasted calls? Compare the room, hour, response and credits at successive steps. Repeated identical failures with a falling balance show a stalled plan."
  ],
  "Long-running asynchronous agents": [
    "An asynchronous agent can start work and resume later when a result arrives. A durable checkpoint records accepted roles, pending tasks and the applicable deadline even if the original worker stops.",
    "The coordinator restarts at minute four. Which result should survive? The calendar reply at minute three. Restore its job and revision before accepting equipment so an old or duplicate event cannot finish the task."
  ],
  "Agent failure modes": [
    "A failure mode is a way the system can fall short of the requested outcome. Agents can choose a wrong tool, lose a constraint, repeat a side effect, omit part of the task or declare success without evidence.",
    "The intended booking changed once but two notices arrived. Did the task succeed? No. Verify both the final record and the number of effects per customer. A correct row can hide a duplicate delivery."
  ]
}
