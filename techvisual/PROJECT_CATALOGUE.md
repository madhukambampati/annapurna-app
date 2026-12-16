# TechVisual — Project catalogue

> Generated from the site data by `npm run docs:catalogue`. Do not edit by hand: change `src/data/projects.ts`.

18 portfolio projects. Learners build them with free tools; TechVisual stores only their checklist, locally.

| Project | Level | Effort | Paths |
|---|---|---|---|
| [Design a fair support ticket queue](/projects/ticket-priority) | beginner | 1–2 hours | data-structures, backend |
| [Audit a missing order search](/projects/search-audit) | intermediate | 1–2 hours | algorithms, backend, qa-automation |
| [Measure the reliability of a simulated qubit pair](/projects/quantum-evidence) | intermediate | 1–2 hours | quantum-computing |
| [Should we launch the new checkout?](/projects/checkout-decision) | intermediate | 1–2 hours | data-scientist |
| [Inference serving benchmark and capacity report](/projects/inference-serving-benchmark) | intermediate | 3–5 hours | inference-engineering, ai-engineer, ml-engineer |
| [API test automation framework](/projects/api-test-framework) | intermediate | 15–25 hours | qa-automation, qa-engineer |
| [Stable end-to-end UI test suite](/projects/ui-e2e-suite) | intermediate | 15–20 hours | qa-automation |
| [Containerised app with a full CI/CD pipeline](/projects/cicd-container-pipeline) | intermediate | 15–25 hours | devops, platform |
| [Deploy and operate an app on Kubernetes](/projects/kubernetes-app-deploy) | intermediate | 15–25 hours | devops, platform, sre, cloud |
| [Cloud network and app with Terraform](/projects/terraform-cloud-network) | intermediate | 15–25 hours | cloud, devops |
| [Monitoring and alerting for a service](/projects/observability-stack) | advanced | 15–20 hours | sre, devops, platform |
| [Documentation assistant with RAG and evaluation](/projects/rag-assistant) | intermediate | 20–30 hours | ai-engineer, ai-quality |
| [Safe tool-using agent](/projects/tool-using-agent) | advanced | 20–30 hours | agentic-ai, ai-engineer |
| [Event-driven order pipeline with Kafka](/projects/event-pipeline) | advanced | 15–25 hours | backend, data-engineer |
| [SQL performance investigation](/projects/sql-performance-report) | intermediate | 10–15 hours | database-engineer, backend, data-engineer |
| [Checkout API contract tests (runnable)](/projects/checkout-api-contract) | beginner | 1–2 hours | qa-automation, qa-engineer |
| [Checkout browser automation with Playwright (runnable)](/projects/checkout-browser-automation) | intermediate | 2–4 hours | qa-automation, qa-engineer |
| [Checkout release evidence report](/projects/checkout-release-evidence) | intermediate | 1–2 hours | qa-automation, qa-engineer |

## Design a fair support ticket queue

Dispatch urgent requests first while keeping equal-priority tickets in arrival order.

Requirements:

- Use synthetic tickets only. Record a unique ID, priority and arrival sequence for each one. Treat urgency and arrival as separate values.
- Dispatch each ID exactly once. If priorities tie, compare arrival numbers before comparing IDs.
- Include an empty queue check and a counterexample to serving strictly by arrival.

## Audit a missing order search

Investigate a lookup that reports an existing order as missing. Compare two fixes and recommend a strategy.

Requirements:

- Run both methods on the same synthetic data. Include a target at the front, one at the end and a missing key.
- Count one check per inspected element. Keep preparation costs separate from search counts.
- Record the input that fails, the bad branch and the corrected output. Avoid claims about real response time based on counts alone.

## Measure the reliability of a simulated qubit pair

Prepare a pair, collect results and explain how errors change the number of matching readings.

Requirements:

- Keep the preparation and 1,000 shots fixed. Change the independent readout error per digit from 0% to 10%.
- Record counts for 00, 01, 10 and 11. Identify mismatches as 01 or 10 and verify that the counts add up.
- Separate predicted rates from observed counts. Include a limit of the model and an alternative explanation for a mismatch.

## Should we launch the new checkout?

Investigate a misleading A/B test. Use purchase rates, missing visits and payment failures to defend a release decision in a one-page experiment report.

Requirements:

- Write a launch rule before opening the results. Require complete records and 10,000 visitors per version. The purchase-rate gain must have a positive lower end to its approximate 95% confidence interval, the range of differences consistent with the data under this model.
- Set a safety limit. B may have at most one extra payment failure per 100 assigned visitors compared with A. Moving from 1% to 2% is one percentage point.
- Make a table with a row for each run. Include both versions’ assigned counts, recorded visits, purchases and payment failures. Give a decision and one reason for each row.
- Use synthetic counts only. Label the report as a simulation, keep any personal records out of it and include enough settings for someone else to repeat the work.

## Inference serving benchmark and capacity report

Compare model-serving settings, explain a capacity failure and publish a reproducible latency and throughput report.

Requirements:

- A fixed workload and output cap, a serial baseline and a batching comparison with the other knobs unchanged.
- p95 time to first token, completed and rejected requests, output tokens per second, and the lab’s peak reserved device memory.
- Separate simulated data and optional measured data. State sample size, warmup policy, model precision, hardware and any unavailable metrics.
- A rollback threshold and a quality check. Use synthetic inputs and keep any optional runtime and credentials off the public internet.

## API test automation framework

Build a maintainable API test suite for a public practice API, run it in CI and publish a readable report.

Requirements:

- Tests for the happy path, validation errors, authentication and at least one business rule
- An API client layer separate from test cases
- Test data created per test and cleaned up
- Configuration for at least two environments without code changes
- Runs in a free CI service on every push, with a report artefact

## Stable end-to-end UI test suite

Automate the key journeys of a demo web shop with page objects, no fixed waits and a flaky-test policy.

Requirements:

- Three or more journeys: search, add to cart, checkout or sign-in
- Page objects or component helpers
- No fixed sleeps: only condition-based waits
- Runs headless in CI with screenshots or traces on failure
- A written policy for flaky tests

## Containerised app with a full CI/CD pipeline

Take a small web app from commit to a running container with tests, image build, scanning and automatic deployment.

Requirements:

- Multi-stage Dockerfile producing a small, non-root image
- Pipeline: lint, unit tests, build, image scan, push with the commit SHA as tag
- Deploy the same image to a staging environment, then production with an approval
- No secrets in the repository
- A health endpoint used by the platform

## Deploy and operate an app on Kubernetes

Run a two-tier app on a local cluster with probes, resource limits, autoscaling and a documented failure drill.

Requirements:

- Deployment, Service and Ingress for the app; StatefulSet or managed alternative for the database
- Readiness and liveness probes, requests and limits
- Configuration via ConfigMap and Secret
- Horizontal Pod Autoscaler with a load test
- A failure drill: delete pods, drain a node, roll out a bad image, then recover

## Cloud network and app with Terraform

Provision a secure, multi-zone network and a small app with Terraform, using remote state and a reviewed plan.

Requirements:

- Budget alert configured before anything else
- VPC across two zones with public and private subnets
- Security groups chained tier to tier; no SSH open to the internet
- Remote state with locking
- Plan shown in a pull request; apply from CI or a documented manual step
- Everything destroyed at the end

## Monitoring and alerting for a service

Instrument a service with metrics, logs and traces, build a dashboard and define alerts tied to an SLO.

Requirements:

- Metrics for request rate, errors and duration
- Structured logs with request IDs
- At least one distributed trace across two services
- An SLO with an error budget and an alert on burn rate
- A short runbook for the alert

## Documentation assistant with RAG and evaluation

Build a small question-answering assistant over a public documentation set, with citations and an evaluation suite.

Requirements:

- Ingestion: chunking with metadata (source, section, date)
- Retrieval with a vector store, returning sources
- Answers that cite sources and say when the answer is not in the documents
- An evaluation set of at least 30 questions with expected answers or criteria
- A results table comparing two configurations (for example chunk size)

## Safe tool-using agent

Build an agent that completes a multi-step task with tools, budgets, human approval for risky actions and an evaluation harness.

Requirements:

- At least three tools with typed inputs and structured, actionable errors
- Step and cost limits, and loop detection
- Human approval before any write action
- Logs of every step and tool call
- An evaluation harness with 15+ tasks, run several times, reporting success rate and average steps

## Event-driven order pipeline with Kafka

Build producers and consumers for an order flow, handle retries and duplicates, and measure consumer lag.

Requirements:

- Topic design with partition keys and a reason for the partition count
- Idempotent consumers (processing a message twice is harmless)
- Retry and dead-letter handling
- Consumer lag measured under load
- A demo of scaling consumers and what happens beyond the partition count

## SQL performance investigation

Load a realistic dataset, find slow queries, fix them with indexes and query changes, and report before-and-after numbers.

Requirements:

- At least five realistic queries
- EXPLAIN ANALYZE output before and after each change
- Indexes chosen for the queries, with the write cost noted
- A short report with a results table

## Checkout API contract tests (runnable)

Write subtotal test cases in the browser, run them against a correct and a seeded faulty checkout, then run the same contract locally with Node.js built-in tests.

Requirements:

- A one-unit control case with the correct expected subtotal
- A case with more than one unit whose expected value comes from the contract, not from the candidate
- Every case passes on the correct candidate and at least one fails on the seeded one
- The same contract runs locally with node --test

## Checkout browser automation with Playwright (runnable)

Drive a local checkout fixture with a seeded quantity defect, diagnose a flaky quote assertion, and run downloadable Playwright specs against this page.

Requirements:

- Assertions that tell the correct candidate from the seeded one
- A fresh browser context per test with its own cart state
- Role and label locators, and retrying assertions instead of sleeps
- A diagnosis of the flaky quote test backed by the replayed evidence

## Checkout release evidence report

Build a simulated release matrix across timing profiles, test the correct and seeded checkout candidates, make a release decision and download a Markdown evidence report.

Requirements:

- All three timing profiles and both quantities covered
- An assertion strategy that waits for readiness and checks the exact value
- A decision that follows from the evidence: recommend the correct candidate only when the matrix is covered and healthy and the defect is caught
- A downloadable report with the decision and every simulated run

