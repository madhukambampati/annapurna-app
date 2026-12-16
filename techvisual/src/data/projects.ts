/**
 * Portfolio projects at /projects/<id>. Each is a brief for something the
 * learner builds on their own machine or a free tier, with a checklist they
 * tick locally. TechVisual does not host or grade the code.
 */
import { checkoutDecision } from './checkoutDecision';
import { scienceProjects } from './scienceProjects';
import type { ItemKey, Level } from './types';

export interface ProjectStep {
  id: string;
  text: string;
}

export interface Project {
  id: string;
  title: string;
  summary: string;
  level: Level;
  /** Career paths this project fits. */
  paths: string[];
  topic: string;
  hours: string;
  tags: string[];
  brief: string[];
  requirements: string[];
  steps: ProjectStep[];
  stretch: string[];
  /** What to put in the README and talk about in interviews. */
  showcase: string[];
  /** Free tools that are enough to complete it. */
  tools: string[];
  /** Related TechVisual material. */
  practice: ItemKey[];
  /**
   * In-browser workbench shown on the project page. Passing it ticks the
   * checklist step with id `workbench`. Fixtures are synthetic and local.
   */
  workbench?: 'checkout-contract' | 'checkout-browser' | 'release-evidence';
  /** Starter files under /starters/ the learner can download and run locally. */
  starters?: { file: string; label: string }[];
  starterIntro?: string;
}

export const PROJECTS: readonly Project[] = [
  ...scienceProjects,
  checkoutDecision,
  {
    id: 'inference-serving-benchmark',
    title: 'Inference serving benchmark and capacity report',
    summary: 'Compare model-serving settings, explain a capacity failure and publish a reproducible latency and throughput report.',
    level: 'intermediate', paths: ['inference-engineering', 'ai-engineer', 'ml-engineer'], topic: 'ai', hours: '3–5 hours',
    tags: ['inference engineering', 'vllm', 'ollama', 'benchmark', 'gpu memory', 'latency', 'throughput'],
    brief: [
      'A ticket assistant gets slower when several users submit long requests together. Recommend a serving configuration with evidence. Trace the path from API client to scheduler to model worker and streaming response.',
      'Complete the project entirely in the browser with the synthetic lab. If you already have a local model running, collect real measurements with the optional Python starter and keep the two sets of results separate.',
    ],
    requirements: [
      'A fixed workload and output cap, a serial baseline and a batching comparison with the other knobs unchanged.',
      'p95 time to first token, completed and rejected requests, output tokens per second, and the lab’s peak reserved device memory.',
      'Separate simulated data and optional measured data. State sample size, warmup policy, model precision, hardware and any unavailable metrics.',
      'A rollback threshold and a quality check. Use synthetic inputs and keep any optional runtime and credentials off the public internet.',
    ],
    steps: [
      { id: 'setup', text: 'Draw Client → queue and scheduler → model worker → streamed response. Use the serving lesson diagram and mark where you would measure first-token latency and failures.' },
      { id: 'baseline', text: 'Run benchmark steady with the lab defaults. Record its 12-request fixture, configuration, p95 latency, output rate, and reserved memory.' },
      { id: 'compare', text: 'Set the scheduler to continuous and rerun the exact steady fixture. Compute the throughput difference and report whether both settings meet the 1,000 ms first-token target.' },
      { id: 'failure', text: 'Reproduce the 16 GiB BF16 startup failure and recover with INT8. Run a long-prompt burst, inspect the rejected requests and explain how admission limits change the result.' },
      { id: 'report', text: 'Write a README with reproduction commands and a results table. Recommend one configuration, cite a limitation, and state a threshold that would trigger rollback.' },
    ],
    starters: [{ file: 'inference-benchmark.py', label: 'Download the optional localhost Python benchmark' }],
    starterIntro: 'Optional real measurements use Python 3 and a model you already have in Ollama on 127.0.0.1. Run python inference-benchmark.py --model YOUR_LOCAL_TAG --concurrency 1, then repeat with --concurrency 4. Replace YOUR_LOCAL_TAG with a tag shown by ollama list. The script makes bounded calls to localhost and requests no downloads.',
    stretch: [
      'If your hardware supports vLLM, use the local serving configuration in the lesson. Compare repeated runs, document the model and GPU, and check whether a throughput gain changes tail latency.',
      'Run a short task-quality evaluation for two model artifacts. State the pass criteria and include failures alongside performance results.',
    ],
    showcase: ['A diagram with the timing points marked', 'The baseline, comparison and failure results with reproduction steps', 'A one-paragraph recommendation that separates lab estimates from measured results'],
    tools: ['TechVisual browser lab', 'Python 3 standard library (optional)', 'Ollama or vLLM on your own hardware (optional)'],
    practice: ['lesson:llm-inference-serving', 'lab:inference-serving', 'interview:inference-engineering'],
  },
  {
    id: 'api-test-framework',
    title: 'API test automation framework',
    summary: 'Build a maintainable API test suite for a public practice API, run it in CI and publish a readable report.',
    level: 'intermediate', paths: ['qa-automation', 'qa-engineer'], topic: 'testing', hours: '15–25 hours',
    tags: ['API testing', 'CI', 'Playwright', 'REST Assured', 'pytest'],
    brief: ['Pick a public API designed for testing practice (or run one locally in Docker) and build the test framework you would want a team to inherit.', 'The goal is not many tests; it is clear structure, reliable runs and failures that explain themselves.'],
    requirements: ['Tests for the happy path, validation errors, authentication and at least one business rule', 'An API client layer separate from test cases', 'Test data created per test and cleaned up', 'Configuration for at least two environments without code changes', 'Runs in a free CI service on every push, with a report artefact'],
    steps: [
      { id: 'choose', text: 'Choose the API and write a one-page test plan: scope, risks, what you will not test' },
      { id: 'skeleton', text: 'Set up the project with a test runner, linting and an API client module' },
      { id: 'happy', text: 'Write happy-path tests with schema validation of responses' },
      { id: 'negative', text: 'Add validation, authentication (401/403) and not-found cases' },
      { id: 'data', text: 'Create and clean up test data through the API in fixtures' },
      { id: 'ci', text: 'Run the suite in CI on every push and publish the report' },
      { id: 'readme', text: 'Write the README: how to run, structure, decisions and known gaps' },
    ],
    stretch: ['Contract tests from an OpenAPI file', 'A small performance smoke test', 'Parallel runs with isolated data'],
    showcase: ['A diagram of the framework layers', 'A failing-test example showing how readable the failure is', 'What you would change with more time'],
    tools: ['Playwright test runner, pytest or REST Assured', 'GitHub Actions or GitLab CI free tier', 'Docker (optional)'],
    practice: ['lesson:api-testing', 'scenario:api-401-expired-token', 'interview:qa-automation'],
  },
  {
    id: 'ui-e2e-suite',
    title: 'Stable end-to-end UI test suite',
    summary: 'Automate the key journeys of a demo web shop with page objects, no fixed waits and a flaky-test policy.',
    level: 'intermediate', paths: ['qa-automation'], topic: 'testing', hours: '15–20 hours',
    tags: ['UI automation', 'Playwright', 'Selenium', 'flaky tests'],
    brief: ['Use a demo e-commerce site that allows automated testing (or a local open-source shop in Docker) and cover its critical user journeys.'],
    requirements: ['Three or more journeys: search, add to cart, checkout or sign-in', 'Page objects or component helpers', 'No fixed sleeps: only condition-based waits', 'Runs headless in CI with screenshots or traces on failure', 'A written policy for flaky tests'],
    steps: [
      { id: 'journeys', text: 'List the critical journeys and why each matters' },
      { id: 'pages', text: 'Create page objects for the screens involved' },
      { id: 'tests', text: 'Write the journey tests with clear assertions' },
      { id: 'stability', text: 'Run each test 20 times and fix any flakiness at its cause' },
      { id: 'ci', text: 'Run in CI with traces or screenshots on failure' },
      { id: 'readme', text: 'Document structure, how to run and the flaky-test policy' },
    ],
    stretch: ['Cross-browser runs', 'Accessibility checks with axe', 'Visual comparison of one key page'],
    showcase: ['Stability numbers before and after your fixes', 'One trace of a failure and how you diagnosed it'],
    tools: ['Playwright or Selenium WebDriver', 'axe-core (stretch)', 'Free CI'],
    practice: ['scenario:flaky-test-timing', 'scenario:test-env-data-collision', 'compare:selenium-vs-playwright'],
  },
  {
    id: 'cicd-container-pipeline',
    title: 'Containerised app with a full CI/CD pipeline',
    summary: 'Take a small web app from commit to a running container with tests, image build, scanning and automatic deployment.',
    level: 'intermediate', paths: ['devops', 'platform'], topic: 'cicd', hours: '15–25 hours',
    tags: ['Docker', 'CI/CD', 'GitHub Actions', 'container registry'],
    brief: ['Write or reuse a tiny web service and automate everything after git push. Deploy to a free container host or a local Kubernetes cluster (kind or minikube).'],
    requirements: ['Multi-stage Dockerfile producing a small, non-root image', 'Pipeline: lint, unit tests, build, image scan, push with the commit SHA as tag', 'Deploy the same image to a staging environment, then production with an approval', 'No secrets in the repository', 'A health endpoint used by the platform'],
    steps: [
      { id: 'app', text: 'Create the service with a /health endpoint and unit tests' },
      { id: 'docker', text: 'Write a multi-stage Dockerfile; check image size and that it runs as non-root' },
      { id: 'ci', text: 'Build the CI stages for pull requests' },
      { id: 'registry', text: 'Push images tagged with the commit SHA on merge' },
      { id: 'deploy', text: 'Deploy to staging automatically and to production with an approval' },
      { id: 'rollback', text: 'Practise a rollback to the previous image and document it' },
      { id: 'readme', text: 'Document the pipeline with a diagram' },
    ],
    stretch: ['OIDC federation instead of stored credentials', 'Canary or blue-green release', 'Dependabot or Renovate for updates'],
    showcase: ['Pipeline diagram and run times', 'Image size before and after multi-stage build', 'How rollback works'],
    tools: ['Docker', 'GitHub Actions or GitLab CI', 'kind/minikube or a free container host'],
    practice: ['lesson:docker-image-vs-container', 'scenario:pipeline-missing-secret', 'scenario:container-exits-immediately'],
  },
  {
    id: 'kubernetes-app-deploy',
    title: 'Deploy and operate an app on Kubernetes',
    summary: 'Run a two-tier app on a local cluster with probes, resource limits, autoscaling and a documented failure drill.',
    level: 'intermediate', paths: ['devops', 'platform', 'sre', 'cloud'], topic: 'kubernetes', hours: '15–25 hours',
    tags: ['Kubernetes', 'Helm', 'probes', 'HPA'],
    brief: ['Use kind, k3d or minikube to run a web app and a database. Then break it on purpose and write down what happened.'],
    requirements: ['Deployment, Service and Ingress for the app; StatefulSet or managed alternative for the database', 'Readiness and liveness probes, requests and limits', 'Configuration via ConfigMap and Secret', 'Horizontal Pod Autoscaler with a load test', 'A failure drill: delete pods, drain a node, roll out a bad image, then recover'],
    steps: [
      { id: 'cluster', text: 'Create a local multi-node cluster' },
      { id: 'manifests', text: 'Write the manifests (or a Helm chart) for app and database' },
      { id: 'probes', text: 'Add probes and resource requests and limits' },
      { id: 'scale', text: 'Add an HPA and show it scaling under load' },
      { id: 'drill', text: 'Run the failure drill and record what you observed' },
      { id: 'readme', text: 'Write the README with the drill report' },
    ],
    stretch: ['GitOps with Argo CD', 'Prometheus and Grafana dashboards', 'Network policies'],
    showcase: ['The drill report: symptoms, commands, fixes', 'A dashboard screenshot during scaling'],
    tools: ['kind, k3d or minikube', 'kubectl', 'Helm (optional)', 'k6 or hey for load'],
    practice: ['lab:kubernetes-cluster', 'lesson:kubernetes-node-failure', 'scenario:readiness-probe-failing', 'compare:deployment-vs-statefulset'],
  },
  {
    id: 'terraform-cloud-network',
    title: 'Cloud network and app with Terraform',
    summary: 'Provision a secure, multi-zone network and a small app with Terraform, using remote state and a reviewed plan.',
    level: 'intermediate', paths: ['cloud', 'devops'], topic: 'iac', hours: '15–25 hours',
    tags: ['Terraform', 'VPC', 'IAM', 'remote state'],
    brief: ['Use a cloud free tier with a budget alert set first. Build the network and the smallest app that proves it works, then destroy it to avoid costs.'],
    requirements: ['Budget alert configured before anything else', 'VPC across two zones with public and private subnets', 'Security groups chained tier to tier; no SSH open to the internet', 'Remote state with locking', 'Plan shown in a pull request; apply from CI or a documented manual step', 'Everything destroyed at the end'],
    steps: [
      { id: 'budget', text: 'Create a budget alert in your cloud account' },
      { id: 'state', text: 'Set up the remote state backend with locking' },
      { id: 'network', text: 'Write modules for the network and security groups' },
      { id: 'app', text: 'Deploy a minimal app behind a load balancer' },
      { id: 'review', text: 'Show a plan in a pull request and apply it' },
      { id: 'destroy', text: 'Destroy everything and confirm the bill is zero or near zero' },
      { id: 'readme', text: 'Document the architecture diagram and decisions' },
    ],
    stretch: ['Policy checks (tflint, checkov)', 'Separate environments with workspaces or directories'],
    showcase: ['Architecture diagram', 'A sample plan output', 'Cost and how you controlled it'],
    tools: ['Terraform', 'A cloud free tier', 'tflint (optional)'],
    practice: ['scenario:terraform-state-lock', 'scenario:s3-access-denied', 'compare:terraform-vs-ansible'],
  },
  {
    id: 'observability-stack',
    title: 'Monitoring and alerting for a service',
    summary: 'Instrument a service with metrics, logs and traces, build a dashboard and define alerts tied to an SLO.',
    level: 'advanced', paths: ['sre', 'devops', 'platform'], topic: 'cicd', hours: '15–20 hours',
    tags: ['Prometheus', 'Grafana', 'OpenTelemetry', 'SLO'],
    brief: ['Run everything locally with Docker Compose. Define what "working" means for users, then measure it.'],
    requirements: ['Metrics for request rate, errors and duration', 'Structured logs with request IDs', 'At least one distributed trace across two services', 'An SLO with an error budget and an alert on burn rate', 'A short runbook for the alert'],
    steps: [
      { id: 'compose', text: 'Run the service, Prometheus and Grafana with Docker Compose' },
      { id: 'metrics', text: 'Expose RED metrics and build a dashboard' },
      { id: 'logs', text: 'Add structured logging with request IDs' },
      { id: 'traces', text: 'Add OpenTelemetry tracing between two services' },
      { id: 'slo', text: 'Define an SLO and a burn-rate alert' },
      { id: 'runbook', text: 'Write the runbook and test the alert by injecting errors' },
    ],
    stretch: ['Log aggregation with Loki', 'Synthetic checks'],
    showcase: ['Dashboard screenshot', 'The SLO definition and why you chose it', 'The runbook'],
    tools: ['Docker Compose', 'Prometheus', 'Grafana', 'OpenTelemetry'],
    practice: ['scenario:bad-gateway-502', 'scenario:high-cpu-runaway-process'],
  },
  {
    id: 'rag-assistant',
    title: 'Documentation assistant with RAG and evaluation',
    summary: 'Build a small question-answering assistant over a public documentation set, with citations and an evaluation suite.',
    level: 'intermediate', paths: ['ai-engineer', 'ai-quality'], topic: 'ai', hours: '20–30 hours',
    tags: ['RAG', 'embeddings', 'evaluation', 'LLM'],
    brief: ['Pick documentation with a licence that allows reuse. Use a local model or a free tier; keep costs at zero or set a hard limit.'],
    requirements: ['Ingestion: chunking with metadata (source, section, date)', 'Retrieval with a vector store, returning sources', 'Answers that cite sources and say when the answer is not in the documents', 'An evaluation set of at least 30 questions with expected answers or criteria', 'A results table comparing two configurations (for example chunk size)'],
    steps: [
      { id: 'data', text: 'Choose the documents and check their licence' },
      { id: 'ingest', text: 'Chunk, embed and store with metadata' },
      { id: 'retrieve', text: 'Build retrieval and inspect results for sample questions' },
      { id: 'answer', text: 'Generate grounded answers with citations' },
      { id: 'eval', text: 'Write the evaluation set and scoring script' },
      { id: 'compare', text: 'Compare two configurations and record the results' },
      { id: 'readme', text: 'Document architecture, results and limitations' },
    ],
    stretch: ['Hybrid keyword + vector search', 'Re-ranking', 'Automatic reindexing on document change'],
    showcase: ['Evaluation results table', 'Examples of a correct answer, a refusal and a failure you fixed'],
    tools: ['Python or TypeScript', 'A local embedding model or free API tier', 'A local vector store'],
    practice: ['lesson:rag', 'scenario:rag-wrong-answers', 'compare:rag-vs-fine-tuning', 'interview:ai-engineer'],
  },
  {
    id: 'tool-using-agent',
    title: 'Safe tool-using agent',
    summary: 'Build an agent that completes a multi-step task with tools, budgets, human approval for risky actions and an evaluation harness.',
    level: 'advanced', paths: ['agentic-ai', 'ai-engineer'], topic: 'ai', hours: '20–30 hours',
    tags: ['agents', 'tool calling', 'guardrails', 'evaluation'],
    brief: ['Choose a task with clear success, such as triaging issues in a sample repository or booking from a fake calendar API you write. Use sandboxed tools only.'],
    requirements: ['At least three tools with typed inputs and structured, actionable errors', 'Step and cost limits, and loop detection', 'Human approval before any write action', 'Logs of every step and tool call', 'An evaluation harness with 15+ tasks, run several times, reporting success rate and average steps'],
    steps: [
      { id: 'task', text: 'Define the task, tools and what success means' },
      { id: 'tools', text: 'Implement sandboxed tools with validation and good errors' },
      { id: 'loop', text: 'Implement the agent loop with limits and logging' },
      { id: 'approval', text: 'Add human approval for write actions' },
      { id: 'eval', text: 'Build the evaluation harness and run it' },
      { id: 'readme', text: 'Document design, safety measures and results' },
    ],
    stretch: ['Prompt-injection test cases', 'Comparison of two models or prompts'],
    showcase: ['A trace of a successful run and of a recovered error', 'Evaluation results'],
    tools: ['Python or TypeScript', 'Any model with tool calling (local or free tier)'],
    practice: ['lesson:ai-agent-loop', 'scenario:agent-infinite-loop', 'interview:agentic-ai'],
  },
  {
    id: 'event-pipeline',
    title: 'Event-driven order pipeline with Kafka',
    summary: 'Build producers and consumers for an order flow, handle retries and duplicates, and measure consumer lag.',
    level: 'advanced', paths: ['backend', 'data-engineer'], topic: 'kafka', hours: '15–25 hours',
    tags: ['Kafka', 'consumers', 'idempotency', 'Docker Compose'],
    brief: ['Run Kafka locally with Docker Compose. Model an order service publishing events and two consumers (email and stock) reading them.'],
    requirements: ['Topic design with partition keys and a reason for the partition count', 'Idempotent consumers (processing a message twice is harmless)', 'Retry and dead-letter handling', 'Consumer lag measured under load', 'A demo of scaling consumers and what happens beyond the partition count'],
    steps: [
      { id: 'compose', text: 'Run Kafka with Docker Compose' },
      { id: 'producer', text: 'Write the order producer with keys' },
      { id: 'consumers', text: 'Write the two consumers with idempotency' },
      { id: 'errors', text: 'Add retries and a dead-letter topic' },
      { id: 'load', text: 'Generate load and measure lag; scale consumers' },
      { id: 'readme', text: 'Document design and measurements' },
    ],
    stretch: ['Schema registry with Avro or Protobuf', 'Exactly-once with transactions, and its trade-offs'],
    showcase: ['Lag graph before and after scaling', 'How you made consumers idempotent'],
    tools: ['Docker Compose', 'Kafka', 'Any language with a Kafka client'],
    practice: ['scenario:kafka-consumer-lag', 'scenario:kafka-rebalance-loop', 'compare:kafka-vs-rabbitmq'],
  },
  {
    id: 'sql-performance-report',
    title: 'SQL performance investigation',
    summary: 'Load a realistic dataset, find slow queries, fix them with indexes and query changes, and report before-and-after numbers.',
    level: 'intermediate', paths: ['database-engineer', 'backend', 'data-engineer'], topic: 'databases', hours: '10–15 hours',
    tags: ['PostgreSQL', 'EXPLAIN', 'indexes'],
    brief: ['Use PostgreSQL in Docker and a public dataset or generated data with millions of rows.'],
    requirements: ['At least five realistic queries', 'EXPLAIN ANALYZE output before and after each change', 'Indexes chosen for the queries, with the write cost noted', 'A short report with a results table'],
    steps: [
      { id: 'setup', text: 'Run PostgreSQL and load a large dataset' },
      { id: 'queries', text: 'Write the queries an application would run' },
      { id: 'measure', text: 'Measure and save the plans' },
      { id: 'improve', text: 'Add indexes or rewrite queries; measure again' },
      { id: 'report', text: 'Write the report with before-and-after numbers' },
    ],
    stretch: ['Partitioning a large table', 'Connection pooling with PgBouncer under load'],
    showcase: ['The results table', 'One plan you can explain line by line'],
    tools: ['PostgreSQL', 'Docker', 'pgbench (optional)'],
    practice: ['scenario:slow-query-missing-index', 'scenario:connection-pool-exhausted', 'compare:sql-vs-nosql'],
  },
  {
    id: 'checkout-api-contract',
    title: 'Checkout API contract tests (runnable)',
    summary: 'Write subtotal test cases in the browser, run them against a correct and a seeded faulty checkout, then run the same contract locally with Node.js built-in tests.',
    level: 'beginner', paths: ['qa-automation', 'qa-engineer'], topic: 'testing', hours: '1–2 hours',
    tags: ['API testing', 'contract', 'regression', 'node:test'],
    brief: ['The checkout team needs a pre-release subtotal check. The mock API takes positive whole-number unit prices in cents and quantities, and returns the sum of unit price × quantity before tax, shipping or discounts.', 'One candidate has a seeded defect: it forgets to multiply by quantity. Your suite must pass the correct candidate and catch the faulty one. All data is synthetic.'],
    requirements: ['A one-unit control case with the correct expected subtotal', 'A case with more than one unit whose expected value comes from the contract, not from the candidate', 'Every case passes on the correct candidate and at least one fails on the seeded one', 'The same contract runs locally with node --test'],
    steps: [
      { id: 'workbench', text: 'Pass the in-browser workbench: a control case plus a case that catches the quantity defect' },
      { id: 'local', text: 'Download the starter, run node --test against the broken candidate, then set regression = false and run again' },
      { id: 'extend', text: 'Extend the starter with a two-item cart and boundary cases, recording expected and actual values' },
      { id: 'readme', text: 'Write a README: the contract, your cases, the observed outputs and why the quantity-one control cannot detect this defect' },
    ],
    stretch: ['Design a contract for invalid quantities and the errors the API should return', 'Run the starter in CI on every push'],
    showcase: ['Your case table with expected, correct and seeded outputs', 'Why you keep a passing control case next to the regression case'],
    tools: ['Node.js 20 or later (built-in test runner)', 'Any editor'],
    practice: ['lesson:api-testing', 'lesson:test-design-techniques', 'interview:qa-automation'],
    workbench: 'checkout-contract',
    starters: [{ file: 'checkout-contract.test.mjs', label: 'Node.js contract test starter' }],
  },
  {
    id: 'checkout-browser-automation',
    title: 'Checkout browser automation with Playwright (runnable)',
    summary: 'Drive a local checkout fixture with a seeded quantity defect, diagnose a flaky quote assertion, and run downloadable Playwright specs against this page.',
    level: 'intermediate', paths: ['qa-automation', 'qa-engineer'], topic: 'testing', hours: '2–4 hours',
    tags: ['Playwright', 'UI automation', 'flaky tests', 'locators'],
    brief: ['This page hosts a small synthetic checkout: choose a candidate, add items and read the displayed subtotal. The seeded candidate charges for one item whatever the quantity.', 'A second fixture returns a quote after a controlled delay. A test that reads it at a fixed moment is flaky; a test that waits for the ready state is not, and still catches a wrong total.'],
    requirements: ['Assertions that tell the correct candidate from the seeded one', 'A fresh browser context per test with its own cart state', 'Role and label locators, and retrying assertions instead of sleeps', 'A diagnosis of the flaky quote test backed by the replayed evidence'],
    steps: [
      { id: 'workbench', text: 'Pass the in-browser workbench: compare assertion coverage, then diagnose and verify the flaky quote test' },
      { id: 'run', text: 'Run the downloaded Playwright specs against this page with TECHVISUAL_ORIGIN set' },
      { id: 'seeded', text: 'Switch the candidate to seeded and record which assertion fails and why' },
      { id: 'ci', text: 'Run the specs in CI with the example workflow and keep traces for failures' },
      { id: 'readme', text: 'Document locator choices, isolation and your flaky-test policy' },
    ],
    stretch: ['Run the specs on Chromium, Firefox and WebKit', 'Add an accessibility scan of the fixture with axe'],
    showcase: ['A failing run on the seeded candidate with a readable assertion message', 'Why a fixed sleep is worse than waiting for an observable ready state'],
    tools: ['Playwright test runner', 'Node.js', 'GitHub Actions free tier (optional)'],
    practice: ['lab:ui-automation', 'lesson:flaky-tests', 'project:checkout-api-contract'],
    workbench: 'checkout-browser',
    starters: [
      { file: 'checkout-browser.spec.js', label: 'Playwright checkout specification' },
      { file: 'checkout-readiness.spec.js', label: 'Playwright readiness (flaky quote) tests' },
      { file: 'checkout-ci.yml', label: 'Example GitHub Actions workflow' },
    ],
  },
  {
    id: 'checkout-release-evidence',
    title: 'Checkout release evidence report',
    summary: 'Build a simulated release matrix across timing profiles, test the correct and seeded checkout candidates, make a release decision and download a Markdown evidence report.',
    level: 'intermediate', paths: ['qa-automation', 'qa-engineer'], topic: 'testing', hours: '1–2 hours',
    tags: ['release readiness', 'test evidence', 'risk'],
    brief: ['Validate fresh checkout fixtures, with one item as a control and two items as the regression case, across three timing profiles. A quote must be ready within 900 ms and show the exact subtotal.', 'Discounts, delivery, tax and payment are outside this release criterion. The profiles are fixed, simulated timings.'],
    requirements: ['All three timing profiles and both quantities covered', 'An assertion strategy that waits for readiness and checks the exact value', 'A decision that follows from the evidence: recommend the correct candidate only when the matrix is covered and healthy and the defect is caught', 'A downloadable report with the decision and every simulated run'],
    steps: [
      { id: 'workbench', text: 'Run the release matrix and make a decision the evidence supports' },
      { id: 'report', text: 'Download the Markdown evidence report' },
      { id: 'overload', text: 'Exceed the readiness budget and explain how your decision changes' },
      { id: 'readme', text: 'Add the report to your portfolio with what evidence you would add before a wider release' },
    ],
    stretch: ['Add a latency percentile to the report', 'Write the release criteria as a checklist your team could reuse'],
    showcase: ['The evidence report', 'Why the one-item control does not detect the pricing defect'],
    tools: ['Any Markdown viewer', 'Playwright (to reproduce the runs locally)'],
    practice: ['project:checkout-browser-automation', 'lesson:canary-releases', 'interview:qa-automation'],
    workbench: 'release-evidence',
  },
];

export const findProject = (id: string | undefined) => PROJECTS.find((p) => p.id === id);
export const projectPath = (id: string) => `/projects/${id}`;
export const projectListId = (id: string) => `project-${id}`;
