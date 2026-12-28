/** Facilitation notes stay on the specialization route, outside the lightweight search index. */
interface Coaching {
  first: string;
  question: string;
  answer: string;
  followUp: string;
  evidence: string;
}

export const coaching: Record<string, Coaching> = {
  'agent-reliability': {
    first: 'A tool is a function the assistant can ask a program to run. Start by reading a request and distinguishing a reply from the change that should follow.',
    question: 'A customer sees “refunded”, but the support screen has no refund. A teammate wants to try again. What would you do first?',
    answer: 'Pause further writes. Match the original request ID, account, order and amount against the provider and ledger. A delayed screen can hide a completed transfer. Check related records and notifications too. Retry only with the same valid request key and payload under the provider’s rules. If the evidence remains ambiguous, escalate with the trace and keep the customer informed.',
    followUp: 'What if the key expired while you were investigating?',
    evidence: 'Show the initial ledger, tool arguments, provider confirmation and final ledger. Include a second attempt where a person has to decide.',
  },
  'llm-evaluation': {
    first: 'An evaluation checks whether a reply or action meets a goal. Learn how a model produces an answer, choose examples that should pass or fail, then score the replies and check whether the requested action actually happened.',
    question: 'Two versions score 80% and 86% on the same 50 examples. Has the model improved?',
    answer: 'That is a net increase of three successes on this set. Count cases each model alone got right, and inspect the costs of regressions. A gain on easy cases can conceal a newly unsafe action. Compare paired results because both models faced the same prompts. For small samples, an exact paired comparison of the discordant cases can be more useful than a large-sample approximation. Check fresh, representative examples before extrapolating.',
    followUp: 'Which conclusions change if both versions were tuned on those 50 examples?',
    evidence: 'Keep a versioned case list, independent labels, a disagreement table and a decision with an explicit sampling limitation.',
  },
  'ai-quality': {
    first: 'A test needs both an example and a way to tell whether it worked. Learn to separate the source an assistant saw from the answer it wrote.',
    question: 'The dashboard shows zero failures after a returns policy changed. Is it safe to publish the assistant?',
    answer: 'Check which rule version each test expects and which cases actually reached an assertion. Replay boundaries just inside and outside the return window. A known bad response should fail and a compliant response should pass. Hold the release if critical checks disappeared or an old policy still counts as correct.',
    followUp: 'How would you grade a request for an order purchased under the earlier policy?',
    evidence: 'Include the old and new rule, affected examples, an intentionally failing control and an execution report after the repair.',
  },
  llmops: {
    first: 'A model produces predictions. A release combines the model with instructions, settings and data. Learn how to keep an earlier working version available.',
    question: 'Complaints are rising after a prompt change, but the overall evaluation score improved. How would you isolate the cause?',
    answer: 'Compare affected languages, task types and traffic sources with a stable control. Pin the model, prompt and dataset versions and replay representative complaints. Separate changes in the mix of inputs from changes in accuracy for the same task. Pause expansion when a safety rule fails. Roll back the affected version if the previous contract still holds, then measure recovery.',
    followUp: 'What if delayed outcome labels have only arrived for the easiest tasks?',
    evidence: 'Capture the version manifest, a slice that gets worse, a rollout decision and proof that reverting restores the expected outcome.',
  },
  sre: {
    first: 'Reliability asks how often people can finish a task. Learn how a request crosses a service and how to read the records that service leaves behind.',
    question: 'The outage alert went quiet at the same moment traffic fell to zero. Would you close the incident?',
    answer: 'Check an independent synthetic request and the age of the last telemetry sample. When the monitor fails, an empty chart can look calm. Verify real business outcomes, restore observation and watch through a fresh reporting window. Record how a watchdog could have found the missing signal sooner.',
    followUp: 'What would you report about availability for the missing interval?',
    evidence: 'Present the objective, expected probe schedule, missed signal, incident timeline and a repeatable recovery check.',
  },
  'distributed-systems': {
    first: 'One order may pass through several programs. Learn how a request travels, how records are stored and why a message can arrive after the sender has moved on.',
    question: 'A worker saved a payment but crashed before confirming the message. Should the queue send it again?',
    answer: 'With at-least-once delivery, expect a replay. Keep the stable event ID and the local change in the same durable transaction, protected by a uniqueness rule. On replay, verify that the stored intent matches and acknowledge the existing result. An external payment provider needs its own idempotency and reconciliation plan because that database commit cannot cover both systems.',
    followUp: 'How would you handle the same ID with a different amount?',
    evidence: 'Show two deliveries, the durable deduplication record, a single intended effect and the result when payloads conflict.',
  },
  observability: {
    first: 'A log records an event. A trace connects operations belonging to a request. First practise finding a request and its timestamp.',
    question: 'A request took 900 ms. Two child operations took 600 ms each. Has the trace been corrupted?',
    answer: 'Check the start and end times. The two operations could overlap, so their durations can sum to more than the request duration. Look for gaps, retries, clock differences and lost spans. Compare with request metrics before assigning a cause to one operation.',
    followUp: 'Can you tell how common that delay is from one sampled request?',
    evidence: 'Draw an annotated timeline with overlap, a missing signal and a customer outcome. Explain which dashboard would confirm the wider impact.',
  },
  'ai-engineer': {
    first: 'An application gives a model a task and checks what comes back. Learn how a program passes a value to a function and how a service returns an answer.',
    question: 'The assistant cites a policy and sounds convincing, yet its answer is wrong. Where would you start?',
    answer: 'Find the applicable policy and effective date first. Check whether it was available, ranked high enough and passed into the model. Compare each claim with the supplied text. A faithful summary of an expired policy can still be wrong. Fix the earliest failing stage and rerun an answerable question plus one that should be declined.',
    followUp: 'When might adding more retrieved text make performance worse?',
    evidence: 'Record the question, candidate documents, selected context and supported claims. Include an abstention case and the response cost.',
  },
  'product-engineer': {
    first: 'A user journey connects a person’s goal to the steps they take. Start by writing a clear acceptance rule and checking whether everyone can use the controls.',
    question: 'Changing “Try a sample” to “Start” doubled clicks. Did onboarding improve?',
    answer: 'Define the intended first success, such as understanding a report. Compare completion among all eligible visitors assigned to each variant. Keep sample and personal-project journeys separate, check uncertainty and inspect errors. A vague button might attract clicks from people who immediately leave or unexpectedly share a file.',
    followUp: 'What would you ask a keyboard user who abandoned the flow?',
    evidence: 'Keep both screen designs, funnel denominators, task outcome, error recovery and a plain-language explanation of data handling.',
  },
  devsecops: {
    first: 'Authentication identifies a user. Authorization checks what that user may do. Learn how a build becomes a release before deciding which permissions and checks it needs.',
    question: 'The build reports zero serious findings. Can the release notes call the application secure?',
    answer: 'Describe the tested artifact, tools, versions and exclusions. Check whether direct and transitive dependencies were scanned and whether sensitive operations enforce authorization. Review relevant advisories in the deployed configuration. Verify a fix by rebuilding, rescanning and testing the affected behavior. Publish the remaining limits and identify who owns unresolved risk.',
    followUp: 'Which missing check would cause you to hold this launch?',
    evidence: 'Show the scan scope, an advisory decision, a least-privilege review and the verification result for the rebuilt artifact. Use fictional evidence only.',
  },
};
