import type { ItemKey, Level } from './types';

/**
 * The skill graph shared by every career path. A skill is "available" when it
 * has at least one published resource (lesson, lab, scenario, project) and
 * "planned" otherwise. Prerequisites form a DAG (checked by unit tests).
 * Add resources here as lessons and labs are published.
 */
export interface Skill {
  id: string;
  name: string;
  summary: string;
  level: Level;
  topic: string;
  prerequisites: string[];
  resources: ItemKey[];
}

const s = (id: string, name: string, topic: string, level: Level, summary: string, prerequisites: string[] = [], resources: ItemKey[] = []): Skill => ({
  id, name, topic, level, summary, prerequisites, resources,
});

/**
 * A lesson or lab counts as linked material. It cannot establish mastery. Skills with only
 * incidents, projects or interview questions have practice but no teaching
 * material yet, and are counted separately (QA audit TV-005).
 */
export const hasMaterial = (skill: Pick<Skill, 'resources'>, published: ReadonlySet<string>) =>
  skill.resources.some((r) => published.has(r) && (r.startsWith('lesson:') || r.startsWith('lab:')));

export const SKILLS: readonly Skill[] = [
  s('python-for-data', 'Python counters and loops', 'programming', 'beginner', 'Use variables, repeat calculations and check a result.', [], ['lesson:variables-types-memory', 'lesson:control-flow-functions']),
  s('querying-orders', 'Orders and customers in SQL', 'databases', 'beginner', 'Identify what one row represents and join it to the right customer.', [], ['lesson:sql-tables-joins']),
  s('sample-statistics', 'Samples and typical values', 'data-science', 'beginner', 'Compare the mean and median and explain selection bias.', [], ['lesson:sampling-and-averages']),
  s('prepare-tables', 'Cleaning with pandas and NumPy', 'data-science', 'beginner', 'Reconcile input records with duplicate and missing values.', ['python-for-data', 'sample-statistics'], ['lesson:cleaning-order-data']),
  s('sales-visualisation', 'Regional sales charts', 'data-science', 'intermediate', 'Calculate regional shares and verify a chart against source records.', ['querying-orders', 'prepare-tables'], ['lab:sales-analysis']),
  s('churn-prediction', 'Classification and decision costs', 'data-science', 'intermediate', 'Evaluate a classifier on separate examples and choose a threshold.', ['prepare-tables'], ['lesson:ml-training-overfitting', 'lesson:churn-thresholds']),
  s('experiment-design', 'A/B testing and uncertainty', 'data-science', 'intermediate', 'Compare randomized groups, check the measurement and quantify the effect.', ['sample-statistics', 'sales-visualisation'], ['lesson:ab-testing', 'lab:checkout-experiment']),
  s('decision-report', 'Defending a launch decision', 'data-science', 'advanced', 'Explain an effect and its uncertainty, alternatives and payment safeguards.', ['experiment-design'], ['project:checkout-decision', 'lab:checkout-experiment']),
  s('power-bi', "Power BI slicers and filter context", 'data-engineering', 'intermediate', "Build a regional sales calculation. Change a slicer, follow a relationship to the sales table and explain why a disconnected chart shows the wrong amount.", ['data-analysis'], ['lesson:power-bi', 'lab:power-bi']),
  s('spark', "Apache Spark partitions and slow tasks", 'data-engineering', 'intermediate', "Split a small dataset into tasks, measure the slowest partition and follow partial totals through a Spark aggregation.", ['data-pipelines'], ['lesson:spark', 'lab:spark']),
  s('jenkins', "Jenkins pipelines and build evidence", 'cicd', 'intermediate', "Run a simulated Jenkins build, see why work queues, stop a failed package and keep its test report for diagnosis.", ['ci-cd'], ['lesson:jenkins', 'lab:jenkins']),
  s('cypress', "Cypress queries and retryable assertions", 'testing', 'intermediate', "Compare a single read with a retrying Cypress check. Follow a delayed receipt, diagnose a timeout and keep a purchase from being repeated.", ['ui-automation'], ['lesson:cypress', 'lab:cypress']),
  s('selenium', "Selenium WebDriver and explicit waits", 'testing', 'intermediate', "Follow one checkout through a browser. Choose a reliable locator, wait for a usable Pay button and check that a receipt actually appears.", ['ui-automation'], ['lesson:selenium', 'lab:selenium']),
  s('aws-storage', 'Amazon S3 access from EC2', 'cloud', 'intermediate', 'Use an EC2 role and limit GetObject to a single reports prefix.', ['cloud-fundamentals', 'identity-access'], ['lesson:identity-access-management', 'lab:aws-s3-access']),
  s('azure-storage', 'Azure managed identity and Blob Storage', 'cloud', 'intermediate', 'Separate resource management and blob access with a scoped data role.', ['cloud-fundamentals', 'identity-access'], ['lesson:identity-access-management', 'lab:azure-blob-access']),
  s('etl-reconciliation', 'ETL testing and reconciliation', 'data-engineering', 'intermediate', 'Check source keys, amount transformations, duplicates and replay safety.', ['sql-basics', 'data-pipelines'], ['lesson:data-quality-lineage', 'lab:etl-reconciliation']),
  // These subject paths can be taken without a career or prior programming.
  s('array-storage', 'Positions in an array', 'data-structures', 'beginner', 'Read a slot and preserve adjacent records during insertion and deletion.', [], ['lesson:array-operations']),
  s('linear-collections', 'Ordered collections', 'data-structures', 'beginner', 'Choose the next item and follow links between records.', ['array-storage'], ['lesson:stack-and-queue', 'lesson:linked-list']),
  s('key-lookups', 'Lookup by key', 'data-structures', 'intermediate', 'Trace collisions and ordered searches.', ['linear-collections'], ['lesson:hashing', 'lesson:binary-search-trees']),
  s('graph-storage', 'Representing connections', 'data-structures', 'intermediate', 'Compare two ways to store directed links.', ['array-storage'], ['lesson:graph-representations']),
  s('priority-scheduling', 'Priority scheduling', 'data-structures', 'advanced', 'Preserve heap order and break ties fairly in a ticket queue.', ['key-lookups'], ['lesson:priority-heaps', 'lab:structure-workbench', 'project:ticket-priority']),
  s('search-analysis', 'Counting search effort', 'algorithms', 'beginner', 'Compare one-by-one search with eliminating half of a sorted list.', [], ['lesson:search-complexity']),
  s('record-ordering', 'Stable and unstable sorts', 'algorithms', 'beginner', 'Reorder records and verify the order of ties.', ['search-analysis'], ['lesson:sorting-algorithms', 'lab:algorithm-race']),
  s('window-scans', 'Moving windows', 'algorithms', 'intermediate', 'Update a total when one record enters and another leaves.', ['record-ordering'], ['lesson:sliding-windows']),
  s('route-search', 'Branching decisions', 'algorithms', 'intermediate', 'Return from dead ends and avoid visiting a location twice.', ['search-analysis'], ['lesson:recursion-backtracking', 'lesson:graph-traversal']),
  s('optimal-subproblems', 'Choosing an algorithm', 'algorithms', 'advanced', 'Test a greedy choice and compare alternative solutions with evidence.', ['route-search', 'window-scans'], ['lesson:dynamic-programming', 'project:search-audit']),
  s('qubit-basics', 'Bits, qubits and probability', 'quantum-computing', 'beginner', 'Relate a predicted chance to repeated measurements.', [], ['lesson:bits-and-qubits']),
  s('gate-sequences', 'Circuit operations', 'quantum-computing', 'beginner', 'Use gates to prepare a state and observe interference.', ['qubit-basics'], ['lesson:quantum-gates', 'lesson:quantum-interference']),
  s('paired-qubits', 'Reading paired results', 'quantum-computing', 'intermediate', 'Compare measurements on each side with the joint result.', ['gate-sequences'], ['lesson:quantum-entanglement']),
  s('measurement-errors', 'Noise and correction', 'quantum-computing', 'intermediate', 'Test how readout errors affect matching pairs.', ['paired-qubits'], ['lesson:quantum-noise', 'lab:quantum-circuits']),
  s('quantum-search', 'Quantum algorithm limits', 'quantum-computing', 'advanced', 'Explain what search rounds achieve and evaluate simulator evidence.', ['measurement-errors'], ['lesson:quantum-algorithms', 'project:quantum-evidence']),
  // Foundations
  s('computer-basics', 'How computers and the internet work', 'networking', 'beginner', 'Clients, servers, IP addresses, DNS and HTTP: what happens between typing a URL and seeing a page.', [], ['lesson:open-a-website']),
  s('programming-basics', 'Programming fundamentals', 'programming', 'beginner', 'Variables, control flow, functions, classes and objects in any mainstream language.', [], ['lesson:async-programming', 'lesson:exceptions-error-handling', 'lesson:control-flow-functions', 'lesson:variables-types-memory', 'lesson:classes-and-objects']),
  s('data-structures', 'Core data structures', 'programming', 'beginner', 'Arrays, stacks, queues, linked lists and hash tables, and their trade-offs.', ['programming-basics'], ['lesson:stack-and-queue', 'lesson:linked-list', 'lesson:hashing']),
  s('linux-basics', 'Linux command line', 'linux', 'beginner', 'Files, permissions, processes, services and logs on the command line.', ['computer-basics'], ['lesson:linux-resource-troubleshooting', 'lesson:linux-services-logs', 'lesson:linux-processes-signals', 'lesson:linux-filesystem-paths', 'lesson:linux-users-permissions', 'scenario:disk-full', 'scenario:permission-denied-script', 'scenario:high-cpu-runaway-process', 'lab:linux-server']),
  s('git-basics', 'Git and pull requests', 'git', 'beginner', 'Commit, branch, merge, resolve conflicts and review changes in pull requests.', ['programming-basics'], ['lesson:git-pull-requests', 'lesson:git-rebase-cherry-pick-revert', 'lesson:git-merge-conflicts', 'lesson:git-commits-history', 'lesson:git-branches-merging', 'scenario:git-detached-head', 'lab:git']),
  s('networking-core', 'Networking for engineers', 'networking', 'intermediate', 'TCP/UDP, ports, subnets, TLS, proxies and how to debug a connection that fails.', ['computer-basics'], ['lesson:network-troubleshooting', 'lesson:reverse-proxy-nat', 'lesson:tls-https', 'lesson:tcp-udp', 'lesson:ip-subnets', 'lesson:open-a-website', 'lab:networking', 'scenario:dns-nxdomain', 'scenario:connection-refused-wrong-port', 'scenario:tls-certificate-expired', 'scenario:firewall-blocked-port']),
  s('sql-basics', 'SQL and relational databases', 'databases', 'beginner', 'Tables, keys, joins, indexes and transactions.', ['programming-basics'], ['lesson:sql-transactions-acid', 'lesson:sql-tables-joins', 'lesson:sql-indexes-query-plans', 'lab:database']),
  // Software & testing
  s('http-apis', 'HTTP APIs', 'apis', 'beginner', 'Requests, responses, methods, status codes, headers and JSON.', ['computer-basics'], ['lesson:rest-graphql-grpc', 'lesson:api-testing', 'scenario:cors-error', 'lesson:http-methods-status-codes']),
  s('testing-fundamentals', 'Testing fundamentals', 'testing', 'beginner', 'SDLC/STLC, test design techniques, defect lifecycle and the test pyramid.', ['computer-basics', 'requirements-analysis'], ['lesson:test-design-techniques', 'lesson:defect-lifecycle', 'lab:test-pyramid']),
  s('api-testing', 'API testing', 'testing', 'beginner', 'Check status, body, headers and contracts; positive and negative cases.', ['http-apis', 'testing-fundamentals'], ['lesson:api-testing', 'lab:api-testing', 'scenario:api-401-expired-token', 'lesson:http-methods-status-codes']),
  s('ui-automation', 'UI test automation', 'testing', 'intermediate', 'Playwright or Selenium, stable locators, waits and the Page Object Model.', ['testing-fundamentals', 'programming-basics'], ['lesson:playwright-page-objects', 'lab:ui-automation']),
  s('automation-frameworks', 'Automation frameworks', 'testing', 'intermediate', 'Structure, test data, reporting, parallel runs and CI integration for a test suite.', ['ui-automation', 'api-testing', 'git-basics'], ['lesson:playwright-page-objects', 'lab:parallel-runs']),
  s('flaky-tests', 'Debugging flaky tests', 'testing', 'advanced', 'Find timing, data and environment causes of intermittent failures.', ['automation-frameworks'], ['scenario:flaky-test-timing', 'scenario:test-env-data-collision', 'lesson:flaky-tests']),
  s('performance-testing', 'Performance testing', 'testing', 'intermediate', 'Load, stress and soak tests; latency percentiles and throughput.', ['api-testing', 'load-balancing'], ['lesson:performance-load-testing']),
  s('load-balancing', 'Load balancing and scaling', 'system-design', 'beginner', 'Spread traffic across servers, health checks and horizontal scaling.', ['computer-basics'], ['lesson:load-balancing', 'scenario:bad-gateway-502']),
  s('system-design-basics', 'System design fundamentals', 'system-design', 'intermediate', 'Availability, latency, caching, replication and trade-offs.', ['load-balancing', 'sql-basics'], ['lesson:message-queues', 'lesson:rate-limiting', 'lesson:replication-consistency', 'lesson:caching-cdns', 'lesson:load-balancing']),
  // DevOps & cloud
  s('containers', 'Containers and Docker', 'docker', 'beginner', 'Images, containers, Dockerfiles, layers and registries.', ['linux-basics'], ['lesson:container-security', 'lesson:multi-stage-builds', 'lesson:docker-volumes-networking', 'lesson:docker-image-vs-container', 'scenario:container-exits-immediately', 'scenario:port-not-published', 'lesson:dockerfile-layers', 'lab:docker']),
  s('kubernetes-core', 'Kubernetes core objects', 'kubernetes', 'intermediate', 'Pods, Deployments, ReplicaSets, Services and the reconciliation loop.', ['containers', 'load-balancing'], ['lesson:pods-deployments', 'lesson:kubernetes-node-failure', 'lab:kubernetes-cluster', 'scenario:crashloopbackoff', 'scenario:imagepullbackoff', 'scenario:service-no-endpoints', 'lesson:services-ingress']),
  s('kubernetes-operations', 'Operating Kubernetes', 'kubernetes', 'advanced', 'Probes, resources, rollouts, autoscaling and debugging failing pods.', ['kubernetes-core'], ['lesson:gitops-argocd', 'lesson:rbac-network-policies', 'lab:kubernetes-cluster', 'scenario:pending-insufficient-cpu', 'scenario:oomkilled', 'scenario:readiness-probe-failing', 'lesson:probes-requests-limits', 'lesson:rolling-updates', 'lesson:horizontal-pod-autoscaler', 'lesson:services-ingress']),
  s('ci-cd', 'CI/CD pipelines', 'cicd', 'intermediate', 'Build, test and deploy automatically; artifacts and release strategies.', ['git-basics', 'containers'], ['lesson:pipeline-security', 'lesson:gitops-argocd', 'lesson:artifacts-registries', 'scenario:pipeline-missing-secret', 'lesson:rolling-updates', 'lesson:canary-releases', 'lesson:ci-pipelines']),
  s('iac', 'Infrastructure as Code', 'iac', 'intermediate', 'Terraform plan/apply, state, modules and drift.', ['cloud-fundamentals', 'git-basics'], ['lesson:ansible-config-management', 'lesson:infrastructure-drift', 'lesson:terraform-modules-variables', 'lesson:terraform-plan-apply', 'scenario:terraform-state-lock', 'lesson:terraform-state-locking', 'lab:terraform']),
  s('cloud-fundamentals', 'Cloud fundamentals', 'cloud', 'beginner', 'Regions, zones, compute, storage, networking and IAM on AWS, Azure and Google Cloud.', ['computer-basics', 'linux-basics'], ['lesson:cloud-storage-types', 'scenario:s3-access-denied', 'lesson:regions-availability-zones', 'lesson:identity-access-management', 'lab:terraform']),
  s('cloud-networking', 'Cloud networking and security', 'cloud', 'intermediate', 'Virtual networks, subnets, security groups, load balancers and least-privilege IAM.', ['cloud-fundamentals', 'networking-core'], ['lesson:vpc-subnets-security-groups', 'lab:terraform', 'lab:private-network']),
  s('cloud-architecture', 'Cloud architecture', 'cloud', 'advanced', 'High availability, disaster recovery, managed services and cost optimisation.', ['cloud-networking', 'system-design-basics'], ['lesson:cloud-cost-optimisation', 'lesson:ha-disaster-recovery', 'lesson:regions-availability-zones', 'lab:managed-recovery']),
  s('observability', 'Observability', 'cicd', 'intermediate', 'Logs, metrics, traces, alerts and dashboards for running systems.', ['linux-basics'], ['lesson:kafka-consumer-lag', 'lesson:linux-services-logs', 'lab:incident-response', 'lab:request-dashboard']),
  s('incident-response', 'Incident response', 'cicd', 'advanced', 'Triage, mitigate, find root cause and write a blameless postmortem.', ['observability'], ['lesson:linux-services-logs', 'lesson:linux-resource-troubleshooting', 'scenario:crashloopbackoff', 'scenario:bad-gateway-502', 'scenario:database-deadlock', 'lab:incident-response', 'lab:blameless-review']),
  // Data
  s('kafka-streaming', 'Event streaming with Kafka', 'kafka', 'intermediate', 'Topics, partitions, consumer groups, offsets and lag.', ['programming-basics', 'networking-core'], ['lesson:kafka-delivery-guarantees', 'lesson:kafka-consumer-lag', 'lesson:kafka-consumer-groups', 'lesson:kafka-topics-partitions', 'lab:kafka', 'scenario:kafka-consumer-lag', 'scenario:kafka-rebalance-loop']),
  // AI
  s('llm-fundamentals', 'How LLMs work', 'ai', 'beginner', 'Tokens, next-token probabilities, temperature, context windows and hallucinations.', ['programming-basics'], ['lesson:attention-transformers', 'lesson:how-llms-work', 'lesson:tokenization-embeddings']),
  s('prompting', 'Prompting and structured output', 'ai', 'intermediate', 'System prompts, examples, JSON output and function calling.', ['llm-fundamentals'], ['scenario:llm-truncated-output', 'lesson:structured-output', 'lab:prompt-contract']),
  s('rag', 'Retrieval-augmented generation', 'ai', 'intermediate', 'Chunking, embeddings, vector search, top-k and grounded answers.', ['llm-fundamentals', 'http-apis'], ['lesson:rag', 'scenario:rag-wrong-answers', 'lesson:tokenization-embeddings']),
  s('ai-agents', 'AI agents and tool calling', 'ai', 'intermediate', 'The agent loop, tool definitions, guards, step limits and human approval.', ['llm-fundamentals', 'http-apis'], ['lesson:ai-agent-loop', 'scenario:agent-infinite-loop', 'lesson:model-context-protocol']),
  s('ai-evaluation', 'Evaluating AI systems', 'ai', 'advanced', 'Test sets, faithfulness, retrieval recall, LLM-as-judge and regression tracking.', ['rag', 'testing-fundamentals'], ['lesson:testing-llm-rag', 'lab:ai-evaluation', 'lesson:llm-evaluation']),
  s('ai-security', 'AI security and guardrails', 'ai', 'advanced', 'Prompt injection, data leakage, least privilege and approval for risky actions.', ['ai-agents'], ['lesson:ai-agent-loop', 'lesson:ai-guardrails', 'lesson:model-context-protocol']),
  s('inference-serving', 'Model serving and GPU memory', 'ai', 'intermediate', 'Trace prefill and decode, account for model weights and KV cache, and compare quantized configurations.', ['llm-fundamentals', 'http-apis'], ['lesson:llm-inference-serving']),
  s('inference-performance', 'Inference benchmarks and overload', 'ai', 'advanced', 'Compare batching at fixed load, measure p95 time to first token and throughput, and investigate admission failures.', ['inference-serving', 'performance-testing'], ['lab:inference-serving', 'project:inference-serving-benchmark']),
  s('ai-production', 'Production AI engineering', 'ai', 'advanced', 'Latency, cost, caching, monitoring, fallbacks and versioning of prompts and models.', ['ai-evaluation', 'observability'], ['lesson:llm-production-cost-latency']),
  // Other tracks (planned skills until lessons exist)
  s('web-frontend', 'HTML, CSS and JavaScript', 'programming', 'beginner', 'Semantic HTML, responsive CSS, the DOM and modern JavaScript.', ['programming-basics'], ['lesson:how-browsers-render', 'lab:responsive-checkout']),
  s('frontend-frameworks', 'Frontend frameworks', 'programming', 'intermediate', 'Components, state, routing and data fetching with a framework such as React.', ['web-frontend', 'http-apis'], ['lesson:components-and-state', 'lab:detail-route']),
  s('accessibility', 'Web accessibility', 'testing', 'intermediate', 'WCAG, keyboard and screen-reader support, and automated accessibility checks.', ['web-frontend'], ['lesson:web-accessibility-testing', 'lab:ui-automation']),
  s('backend-services', 'Backend services', 'apis', 'intermediate', 'Build REST APIs with authentication, validation, persistence and error handling.', ['http-apis', 'sql-basics', 'programming-basics'], ['lesson:http-methods-status-codes', 'lesson:concurrency-threads', 'lesson:async-programming', 'lab:rest-orders']),
  s('api-security', 'API authentication and authorisation', 'apis', 'intermediate', 'API keys, OAuth 2.0, JWT and role-based access.', ['http-apis', 'security-basics'], ['lesson:api-auth', 'lab:web-security', 'lab:api-roles']),
  s('microservices', 'Microservices and distributed systems', 'apis', 'advanced', 'Service boundaries, retries, idempotency, circuit breakers and messaging.', ['backend-services', 'system-design-basics'], ['lesson:message-queues', 'lesson:rest-graphql-grpc', 'lesson:retries-circuit-breakers', 'lab:service-boundaries']),
  s('data-modelling', 'Data modelling', 'databases', 'intermediate', 'Normalisation, star schemas, keys and choosing SQL vs NoSQL.', ['sql-basics'], ['lesson:data-modelling-normalisation']),
  s('database-performance', 'Database performance', 'databases', 'advanced', 'Query plans, indexes, locks, replication and partitioning.', ['sql-basics', 'data-modelling'], ['lesson:sql-replication-sharding', 'lesson:sql-locks-deadlocks', 'lesson:sql-indexes-query-plans', 'scenario:slow-query-missing-index', 'scenario:connection-pool-exhausted', 'scenario:database-deadlock']),
  s('data-pipelines', 'Data pipelines', 'data-engineering', 'intermediate', 'ETL/ELT, batch and streaming jobs, orchestration and data quality.', ['sql-basics', 'programming-basics'], ['lesson:data-quality-lineage', 'lesson:data-lakes-warehouses', 'lesson:batch-vs-stream', 'lesson:etl-vs-elt', 'lab:pipeline-replay']),
  s('data-analysis', 'Data analysis and visualisation', 'data-engineering', 'beginner', 'Clean data, aggregate with SQL, and present results with charts.', ['sql-basics'], ['lesson:sql-tables-joins', 'lesson:data-quality-lineage', 'lesson:data-lakes-warehouses', 'lab:sales-analysis']),
  s('ml-fundamentals', 'Machine learning fundamentals', 'ai', 'intermediate', 'Supervised learning, features, training/validation/test splits and overfitting.', ['programming-basics', 'data-analysis'], ['lesson:ml-training-overfitting', 'lab:ml-training']),
  s('deep-learning', 'Neural networks and deep learning', 'ai', 'advanced', 'Layers, gradients, training loops and transformers.', ['ml-fundamentals'], ['lesson:neural-networks-gradient-descent', 'lab:gradient-loop']),
  s('mlops', 'MLOps', 'ai', 'advanced', 'Versioning data and models, training pipelines, deployment and drift monitoring.', ['ml-fundamentals', 'ci-cd'], ['lesson:mlops-model-drift', 'lab:ml-training']),
  s('mobile-dev', 'Mobile app development', 'programming', 'intermediate', 'Native or cross-platform apps, app lifecycle, storage and publishing.', ['programming-basics', 'http-apis'], ['lesson:mobile-app-lifecycle', 'lab:mobile-release']),
  s('requirements-analysis', 'Requirements and user stories', 'testing', 'beginner', 'Elicit requirements, write user stories and acceptance criteria, map processes.', [], ['lesson:requirements-acceptance-criteria', 'lab:map-refunds']),
  s('network-engineering', 'Routing, switching and network operations', 'networking', 'intermediate', 'VLANs, routing protocols, firewalls, VPNs and network monitoring.', ['networking-core'], ['lesson:routing-vlans', 'lab:vpn-monitor']),
  s('identity-access', 'Identity and access management', 'security', 'intermediate', 'IAM, RBAC, least privilege, SSO and zero trust.', ['security-basics'], ['lesson:authn-vs-authz', 'scenario:s3-access-denied', 'lesson:identity-access-management', 'lab:role-review']),
  s('appsec', 'Application security', 'security', 'intermediate', 'Common web vulnerabilities, secure coding and dependency scanning.', ['security-basics', 'http-apis'], ['lesson:supply-chain-security', 'lesson:secrets-management', 'lesson:web-vulnerabilities', 'lab:web-security']),
  s('threat-detection', 'Threat detection and response', 'security', 'advanced', 'Logging, SIEM, alert triage and incident handling.', ['observability', 'security-basics'], ['lesson:threat-detection-siem']),
  s('customer-integration', 'Customer-facing technical delivery', 'apis', 'advanced', 'Scope integrations with customers, prototype quickly and debug in their environments.', ['backend-services', 'incident-response'], ['lesson:webhooks-integrations']),
  s('architecture-tradeoffs', 'Architecture trade-offs and communication', 'system-design', 'advanced', 'Compare options against requirements, cost and risk, and document decisions.', ['system-design-basics', 'cloud-fundamentals'], ['lesson:architecture-decisions']),
  // Security
  s('security-basics', 'Security fundamentals', 'security', 'beginner', 'Authentication vs authorisation, hashing vs encryption, TLS and secrets.', ['computer-basics'], ['lesson:secrets-management', 'lesson:certificates-tls', 'lesson:authn-vs-authz', 'lesson:hashing-vs-encryption', 'lesson:pipeline-security', 'lesson:container-security', 'lab:web-security']),
];

export function findSkill(id: string): Skill | undefined {
  return SKILLS.find((x) => x.id === id);
}
