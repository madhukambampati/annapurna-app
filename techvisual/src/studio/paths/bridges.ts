/** Optional bridges from every published roadmap. Existing completion rules stay independent. */
export interface Bridge {
  challenge: string;
  module: string;
  track?: string;
  incident?: string;
}

export const bridges: Record<string, Bridge> = {
  'qa-engineer': {
    challenge: 'Disable a critical test and defend a release hold.',
    module: 'execution-coverage', track: 'ai-quality',
  },
  'qa-automation': {
    challenge: 'Retry after a lost payment reply, inspect the ledger and assign severity.',
    module: 'duplicate-payment', track: 'ai-quality',
  },
  'devops': {
    challenge: 'Choose a rollback using observed counts and business impact.',
    module: 'canary', track: 'llmops',
  },
  'cloud': {
    challenge: 'Calculate remaining downtime allowance after two service outages.',
    module: 'service-budgets', track: 'sre',
  },
  'ai-engineer': {
    challenge: 'Trace a false answer to retrieval or generation and retest.',
    module: 'rag-diagnosis', track: 'ai-engineer',
  },
  'inference-engineering': {
    challenge: 'Compare the cost of two requests with equal replies and different input lengths.',
    module: 'token-cost', track: 'llmops',
  },
  'agentic-ai': {
    challenge: 'Prove exactly one booking changed and its owner received one notice.',
    module: 'state-verification', track: 'agent-reliability',
  },
  'ai-quality': {
    challenge: 'Explain why a matching answer can hide a failed write.',
    module: 'golden-dataset', track: 'ai-quality',
  },
  'platform': {
    challenge: 'Decide whether deployment settings and dependencies were checked.',
    module: 'security-scan', track: 'devsecops',
  },
  'sre': {
    challenge: 'Stop the worker and prove the monitor detects the stall.',
    module: 'fault-injection', track: 'sre',
  },
  'ml-engineer': {
    challenge: 'Decide whether a traffic shift warrants model rollback.',
    module: 'model-drift', track: 'llmops',
  },
  'frontend': {
    challenge: 'Compare task completion after changing the wording and keyboard access.',
    module: 'onboarding', track: 'product-engineer', incident: 'checkout',
  },
  'backend': {
    challenge: 'Replay a charge with a mismatched payload and explain the safe response.',
    module: 'idempotency', track: 'distributed-systems',
  },
  'fullstack': {
    challenge: 'Demonstrate how a lost response affects user experience and the ledger.',
    module: 'duplicate-payment', track: 'distributed-systems', incident: 'checkout',
  },
  'data-engineer': {
    challenge: 'Stop the worker after a credit and check whether a replay adds points twice.',
    module: 'kafka-duplicates', track: 'distributed-systems', incident: 'delivery',
  },
  'data-scientist': {
    challenge: 'Explain how a small sample affects the uncertainty around a success rate.',
    module: 'sample-uncertainty', track: 'llm-evaluation',
  },
  'data-analyst': {
    challenge: 'Reconcile a distinct count with the row count before advising on conversion.',
    module: 'sql-counts', track: 'product-engineer',
  },
  'security': {
    challenge: 'Verify remediation and describe uncertainty without claiming complete safety.',
    module: 'security-scan', track: 'devsecops',
  },
  'network-engineer': {
    challenge: 'Trace the delay and avoid adding up overlapping operations.',
    module: 'distributed-trace', track: 'observability',
  },
  'database-engineer': {
    challenge: 'Run two updates together and explain how each repair protects the ticket count.',
    module: 'race-condition', track: 'distributed-systems',
  },
  'mobile': {
    challenge: 'Preserve input after a timeout and explain how to retry safely.',
    module: 'retry-timeout', track: 'distributed-systems', incident: 'checkout',
  },
  'business-analyst': {
    challenge: 'Reconcile two acceptance rules before approving a release.',
    module: 'requirements-versioning', track: 'product-engineer',
  },
  'fde': {
    challenge: 'Explain why a previously valid demo now fails the customer contract.',
    module: 'requirements-versioning', track: 'llm-evaluation',
  },
  'solutions-architect': {
    challenge: 'Design a handoff that copes with delayed reads and failed writes.',
    module: 'eventual-consistency', track: 'distributed-systems',
  },
  'etl-testing': {
    challenge: 'Ignore a misleading pass rate and reconcile expected and executed assertions.',
    module: 'execution-coverage', track: 'ai-quality',
  },
  'aws': {
    challenge: 'Review launch evidence for coverage gaps without assuming cloud access.',
    module: 'security-scan', track: 'devsecops',
  },
  'azure': {
    challenge: 'Apply a simulated service outage budget to a storage recovery plan.',
    module: 'service-budgets', track: 'sre',
  },
  'data-structures': {
    challenge: 'Compare lookup strategies and explain how ordering changes the choice.',
    module: 'search-cases',
  },
  'algorithms': {
    challenge: 'Justify the search method for repeated lookups on an initially unsorted list.',
    module: 'search-cases',
  },
  'quantum-computing': {
    challenge: 'State which independence assumptions a shared hardware fault breaks.',
    module: 'consecutive-success',
  },
};
