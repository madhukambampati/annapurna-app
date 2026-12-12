import type { GuidedRoadmap, Milestone } from './guidedRoadmaps';

const step = (
  id: string, title: string, learn: string, practice: string, doneWhen: string, ...resources: Milestone['resources']
): Milestone => ({ id, title, learn, practice, doneWhen, resources });

export const otherGuides: Record<string, GuidedRoadmap> = {
  'etl-testing': {
    start: 'Take one receipt through a daily load, checking the keys and amounts at every step.',
    steps: [
      step('mapping', 'Write a source-to-target rule', 'Learn how a receipt ID identifies a row and how to express cents as dollars.', 'Write the expected target row for a 250-cent receipt. Add a missing ID case.', 'You can give the expected result and reject rule for each input.', 'lesson:sql-tables-joins', 'lab:map-refunds', 'lab:test-pyramid'),
      step('reconcile', 'Investigate mismatched records', 'Compare counts, unique keys and totals before trusting a report.', 'Find the duplicate and missing order, repair the conversion and retest.', 'Both rows reconcile to the source and the batch totals $6.50.', 'lesson:data-quality-lineage', 'lab:etl-reconciliation'),
      step('rerun', 'Prove a daily retry is safe', 'Learn why a failed batch should be isolated before publishing results.', 'Replay a corrected load and record a defect with the before and after evidence.', 'You can repeat the run without duplicates and explain the cost of checking keys.', 'lab:pipeline-replay', 'lesson:sql-indexes-query-plans', 'project:sql-performance-report'),
    ],
  },
  aws: {
    start: 'Trace a report request to an EC2 instance, then follow the role it uses to read S3.',
    steps: [
      step('objects', 'Locate a report in S3', 'Distinguish a virtual computer, a bucket and an object key.', 'Sketch the flow from a browser to EC2 and label the S3 bucket shop and key reports/today.csv.', 'You can identify which service runs code and which stores objects.', 'lesson:open-a-website', 'lesson:cloud-storage-types', 'lesson:regions-availability-zones'),
      step('role', 'Grant the instance a narrow role', 'Learn how an instance profile supplies temporary role credentials and how an IAM resource limits access.', 'Compare ListBucket and GetObject, then test the private prefix and a write.', 'Only a read of the required report succeeds in your test matrix.', 'lab:role-review', 'lab:aws-s3-access'),
      step('resilience', 'Plan for a failed dependency', 'Separate network reachability, IAM permissions and database recovery.', 'Model a private network and a zone outage for the report catalogue. Record recovery assumptions.', 'The design names a working route and explains why a standby alone cannot undo deletion.', 'lab:private-network', 'lab:managed-recovery', 'project:terraform-cloud-network'),
    ],
  },
  azure: {
    start: 'Plan a private report viewer on App Service, using a managed identity to read blobs.',
    steps: [
      step('blob', 'Locate a report in Blob Storage', 'Learn the difference between an app, a storage account, a container and a blob.', 'Draw a request through App Service to today.csv in reports. Put payroll in a sibling container.', 'You can point out the smallest container scope for this workload.', 'lesson:open-a-website', 'lesson:regions-availability-zones', 'lesson:cloud-storage-types'),
      step('identity', 'Assign a blob data role', 'Learn why a management Reader role is insufficient for a token-based blob read.', 'Enable the identity and compare roles at account and container scope. Test an upload.', 'Your app can read reports but cannot upload or read payroll.', 'lab:role-review', 'lab:azure-blob-access'),
      step('recovery', 'Document availability and restore checks', 'Distinguish an access denial from a missing network path or a lost record.', 'Trace a private route, then plan recovery for the database indexing your reports.', 'You can demonstrate a reachable subnet and explain the backup needed for deleted records.', 'lab:private-network', 'lab:managed-recovery', 'project:terraform-cloud-network'),
    ],
  },
  'qa-engineer': {
    start: 'Start your manual testing foundation here. Use one checkout throughout: read its requirements, test it by hand, report a defect, and make a release recommendation.',
    steps: [
      step('requirements', 'Read requirements and design manual test cases',
        'Learn acceptance criteria, positive and negative cases, boundaries, and expected results.',
        'Use the checkout’s 150-cent unit price to plan cases for one, two, and five items, the cart reset, and changing candidates. Use the discount-code ticket to practise documenting boundary cases outside the fixture.',
        'A teammate can run your tests by hand and tell whether the result passes.',
        'lesson:requirements-acceptance-criteria', 'lesson:test-design-techniques', 'workplace:test-plan-discount-codes'),
      step('defects', 'Run manual checks and report a defect',
        'Learn how to compare expected and actual behavior and write reproducible defect reports.',
        'Open the synthetic checkout fixture in the linked project. Start with one item at 150 cents and use Add one item to compare the seeded subtotal with the expected 300 cents. Record the defect, switch to the corrected candidate, and retest by hand.',
        'Your report includes steps, expected and actual totals, impact, and the result of the retest.',
        'project:checkout-browser-automation', 'lesson:defect-lifecycle'),
      step('release', 'Summarize manual smoke and regression results',
        'Learn the purpose of a smoke check, a retest, and a risk-based regression check.',
        'Run a fresh-cart smoke check and a two-item regression check. Use your cases and bug report to write a short release recommendation and state which cases remain unchecked.',
        'You can justify your recommendation with observed results and explain which checks would be useful to automate.',
        'workplace:test-plan-discount-codes', 'lesson:test-design-techniques'),
    ],
    connections: [{ label: 'Continue to QA Automation Engineer / SDET', href: '/career-paths/qa-automation' }],
  },
  'qa-automation': {
    start: 'If you are new to testing, finish the manual testing checklist in Software QA Engineer first. Then automate the checks you can already perform and explain.',
    steps: [
      {
        ...step('manual-qa', 'Complete the manual testing foundation first',
          'Learn to read acceptance criteria, design and execute manual tests, report a defect, and explain release risk.',
          'Complete the Software QA Engineer checklist using its checkout exercise. If you already work in manual QA, use the same checklist to confirm your experience.',
          'You can show manual test cases, their actual results, a reproducible bug report, and a short smoke or regression summary.',
          'path:qa-engineer'),
        completedByPath: 'qa-engineer',
      },
      step('cases', 'Learn coding basics and turn a manual case into an assertion',
        'Learn variables, functions, assertions, and basic Git so your tests are reproducible.',
        'Pick a manual checkout case from Step 1. Write a small function that calculates the expected total and compare the result with an assertion.',
        'You can rerun the check locally and explain why it fails when the subtotal is wrong.',
        'lesson:control-flow-functions', 'lesson:git-commits-history', 'lesson:test-design-techniques'),
      step('api-ui', 'Automate API and browser checks', 'Learn HTTP assertions, stable locators, and auto-waiting.', 'Test an API response and automate one browser journey with a readiness assertion.', 'Both tests fail for the intended regression and pass for the corrected behavior.', 'project:checkout-api-contract', 'project:checkout-browser-automation'),
      step('ci', 'Run the suite in CI and document a flaky test', 'Learn pipeline reports, isolation, and failure diagnostics.', 'Publish a suite with a CI job, a README, and a flaky-test investigation.', 'A reviewer can run the suite and distinguish a real regression from test instability.', 'lesson:ci-pipelines', 'lesson:flaky-tests', 'project:ui-e2e-suite', 'project:checkout-release-evidence'),
    ],
  },
  'ai-quality': {
    start: 'Evaluate a small question-and-answer system against concrete expectations before adding automation.',
    steps: [
      step('rubric', 'Define what a good model answer looks like', 'Learn test design, hallucination, and why generated text varies.', 'Write a rubric and examples of a grounded, unsupported, and incomplete answer.', 'Another tester can apply your rubric to the examples.', 'lesson:test-design-techniques', 'lesson:how-llms-work'),
      step('retrieval', 'Test retrieval and answers separately', 'Learn to distinguish missing context from incorrect use of good context.', 'Run the evaluation lab and record one failure of each type.', 'Your report includes evidence for each suspected layer.', 'lesson:testing-llm-rag', 'lab:ai-evaluation'),
      step('regression', 'Publish an evaluation suite and release recommendation', 'Learn guardrails, refusal cases, and regression thresholds.', 'Publish synthetic cases, a scoring rubric, and before-and-after results.', 'The suite detects a deliberate regression and documents what remains untested.', 'lesson:ai-guardrails', 'lesson:llm-evaluation', 'project:rag-assistant'),
    ],
  },
  devops: {
    start: 'Follow one web app from a Git commit to a monitored running service.',
    steps: [
      step('shell-git', 'Work in Linux and Git', 'Learn files, permissions, processes, and the commit history.', 'Fix one simulated server issue and recover a branch change in the Git lab.', 'You can show the command and evidence that confirmed each fix.', 'lab:linux-server', 'lab:git'),
      step('delivery', 'Package the app and automate its build', 'Learn images, registries, artifact versions, and CI checks.', 'Write a Dockerfile and design a CI pipeline that tests and tags the same artifact it promotes.', 'A failed test stops the artifact from being promoted.', 'lab:docker', 'lesson:ci-pipelines', 'project:cicd-container-pipeline'),
      step('operate', 'Roll out, observe, and recover', 'Learn Kubernetes readiness, staged rollout, rollback, and incident reporting.', 'Run a broken rollout in the Kubernetes lab. Publish a runbook and build diagram.', 'Your runbook shows what triggers rollback and how to verify recovery.', 'lab:kubernetes-cluster', 'lesson:canary-releases', 'lab:incident-response'),
    ],
  },
  platform: {
    start: 'Build a repeatable way for another developer to deploy and operate a small service.',
    steps: [
      step('workload', 'Package and run one service', 'Learn Linux processes, containers, probes, and resource limits.', 'Containerize a tiny service and exercise a failed rollout in the browser.', 'You can tell when a process has started and when it can receive traffic.', 'lab:docker', 'lab:kubernetes-cluster'),
      step('templates', 'Turn the deploy into a reusable template', 'Learn infrastructure modules, GitOps reconciliation, and shared defaults.', 'Design a template with configurable image, limits, and namespace. Review a simulated infrastructure plan.', 'A second service can use the template without changing shared files.', 'lesson:gitops-argocd', 'lab:terraform'),
      step('handoff', 'Document onboarding and recovery', 'Learn self-service boundaries, access policies, and platform support.', 'Publish your template, permissions model, and a short onboarding and rollback guide.', 'A developer can follow the guide and recover a bad release.', 'lesson:rbac-network-policies', 'project:kubernetes-app-deploy'),
    ],
  },
  sre: {
    start: 'Choose one service and define what reliability means to its users before deciding what to alert on.',
    steps: [
      step('signals', 'Trace a shopper’s request', 'Follow a payment from a shopper to a website. Read its log (a diary of events), count failed payments and see how long customers wait.', 'Imagine two payments fail out of ten. Write down the fraction that worked and identify the event that could explain a failure.', 'You can explain why a running computer can still leave a shopper unable to pay.', 'lesson:open-a-website', 'lesson:linux-services-logs', 'lesson:performance-load-testing'),
      step('objective', 'Set a reliability objective and alert', 'Learn service indicators, objectives, error budgets, and alert thresholds.', 'Pick one indicator and write a target with a measurement window and response action.', 'Your alert has a clear owner and a condition that indicates user impact.', 'lab:incident-response', 'project:observability-stack'),
      step('incident', 'Run an incident and write a postmortem', 'Learn mitigation, root cause, recovery evidence, and follow-up ownership.', 'Complete a simulated incident and publish a timeline and preventative action.', 'Your timeline identifies when impact started, when it recovered, and how you know.', 'lab:incident-response', 'lesson:rolling-updates'),
    ],
  },
  'agentic-ai': {
    start: 'Build one bounded, read-only assistant. Add orchestration only after you can evaluate a single tool call.',
    steps: [
      step('model', 'Call a model and validate its output', 'Learn HTTP, model instructions, schemas, and structured output failures.', 'Validate a JSON answer against expected fields and test malformed output.', 'Your workflow reports schema errors and can stop cleanly.', 'lesson:http-methods-status-codes', 'lesson:structured-output', 'lab:api-testing'),
      step('tool', 'Implement a single bounded tool loop', 'Learn tool schemas, result handling, state, and call budgets.', 'Use a read-only calculator or synthetic record lookup. Try valid, invalid, and unavailable results.', 'Every path terminates and produces an understandable result.', 'lesson:ai-agent-loop', 'lesson:model-context-protocol'),
      step('evaluate', 'Evaluate failures and publish the agent', 'Learn task-success checks, isolation, and how to keep tool inputs untrusted.', 'Publish synthetic cases for correct calls, invalid input, repeated calls, and a tool timeout.', 'Your demo explains when an ordinary workflow is the better fit.', 'lesson:ai-guardrails', 'lab:ai-evaluation', 'project:tool-using-agent'),
    ],
  },
  'ml-engineer': {
    connections: [{ label: 'Specialise in Inference Engineering', href: '/career-paths/inference-engineering' }],
    start: 'Train a small model and track what changes between data, evaluation, and what people see after deployment.',
    steps: [
      step('data', 'Prepare data with Python and SQL', 'Learn lists, functions, queries, missing values, and data leakage.', 'Build a small cleaned dataset and document what each input column represents.', 'You can reproduce the dataset and identify anything that leaks the label.', 'lesson:control-flow-functions', 'lesson:sql-tables-joins', 'lesson:data-quality-lineage'),
      step('baseline', 'Train and evaluate a baseline model', 'Learn training, inference, held-out examples, and overfitting.', 'Compare two settings in the ML lab and explain the test results.', 'You can justify which model you would ship against a simple baseline.', 'lesson:ml-training-overfitting', 'lab:ml-training'),
      step('drift', 'Track and report model drift', 'Learn model versioning, data drift, and retraining signals.', 'Record a simulated drift event and publish a model card with limits and an alert condition.', 'The report distinguishes a changed data distribution from measured quality loss.', 'lesson:mlops-model-drift', 'lab:ml-training'),
    ],
  },
  frontend: {
    start: 'Build one accessible page, then add a component that reads data and handles failure.',
    steps: [
      step('page', 'Build a responsive page with HTML and CSS', 'Learn semantic structure, the browser rendering pipeline, keyboard focus, and responsive layouts.', 'Build a page with headings, navigation, and a form that fits a narrow screen.', 'You can use the form with a keyboard and read it at 375px.', 'lesson:how-browsers-render', 'lesson:web-accessibility-testing'),
      step('states', 'Learn JavaScript and show real UI states', 'Learn events, state, HTTP, and loading, success, and error views.', 'Build a component that renders sample API data and a useful retry state.', 'All three states are easy to reproduce.', 'lesson:components-and-state', 'lesson:http-methods-status-codes'),
      step('portfolio', 'Test and publish the interaction', 'Learn stable selectors, accessibility checks, and performance measurements.', 'Publish the page with a browser test, keyboard check, and screenshots.', 'A reviewer can run one test and reproduce the important interaction.', 'lab:ui-automation', 'lesson:performance-load-testing'),
    ],
  },
  backend: {
    start: 'Build a small service for one set of records, then make its data and failure behavior predictable.',
    steps: [
      step('http', 'Build and test one HTTP endpoint', 'Learn functions, JSON, HTTP methods, status codes, and input validation.', 'Implement a read endpoint for synthetic records and test a missing record.', 'The valid and invalid requests have different, documented responses.', 'lesson:control-flow-functions', 'lesson:http-methods-status-codes', 'lab:api-testing'),
      step('sql', 'Persist those records with SQL', 'Learn tables, keys, joins, and transactions.', 'Design two related tables and test a query and an update that must be atomic.', 'Your schema and tests make the expected data constraints clear.', 'lesson:sql-tables-joins', 'lesson:sql-transactions-acid', 'lab:database'),
      step('reliability', 'Handle failures and publish the service', 'Learn authentication, timeouts, error responses, and logs.', 'Publish API docs, tests, and examples for valid, unauthorized, and unavailable requests.', 'A reviewer can call a local demo and understand each failure.', 'lesson:api-auth', 'lesson:retries-circuit-breakers', 'project:cicd-container-pipeline'),
    ],
  },
  fullstack: {
    start: 'Build one small feature end to end. Use the same set of records in the UI, service, and database.',
    steps: [
      step('interface', 'Build the UI and define the API contract', 'Learn semantic HTML, component state, JSON, and form validation.', 'Build a form and write the success and failure shapes for its API.', 'The interface works with sample data and shows validation errors clearly.', 'lesson:components-and-state', 'lesson:http-methods-status-codes'),
      step('persist', 'Connect the service to a relational database', 'Learn schema design, query validation, and request-level errors.', 'Persist records, return useful error responses, and add an API test.', 'A new record is still available after reloading and invalid input is rejected.', 'lesson:sql-tables-joins', 'lab:api-testing'),
      step('package', 'Test the journey and package the app', 'Learn browser checks, container configuration, and release verification.', 'Publish the source, run instructions, and one end-to-end test covering the main journey.', 'Another developer can run and test the full stack locally.', 'lab:ui-automation', 'project:cicd-container-pipeline'),
    ],
  },
  'data-engineer': {
    start: 'Move one small dataset from a source file to a trusted table. Keep a record of what was transformed.',
    steps: [
      step('sql', 'Learn SQL and design the output table', 'Learn joins, keys, schemas, and basic data profiling.', 'Write sample queries and document the intended grain of each output row.', 'Your output answers a clear business question without duplicating records.', 'lesson:sql-tables-joins', 'lab:database'),
      step('pipeline', 'Build a repeatable ingestion pipeline', 'Learn extraction, batch vs streaming, schema changes, and idempotency.', 'Load a synthetic dataset twice and test a row with an invalid field.', 'Repeating the run produces the intended result and bad data is accounted for.', 'lesson:etl-vs-elt', 'lesson:data-quality-lineage', 'lab:kafka'),
      step('operations', 'Demonstrate recovery and publish evidence', 'Learn lag, replay, data quality metrics, and lineage.', 'Publish the pipeline, a lineage diagram, and a failed-run recovery note.', 'A reviewer can trace one output record to its source and rerun the job.', 'lesson:kafka-consumer-lag', 'project:event-pipeline'),
    ],
  },
  'data-analyst': {
    start: 'Choose one question about a public or synthetic dataset. Produce a result another person can check.',
    steps: [
      step('question', 'Define the question and inspect the data', 'Learn row grain, missing values, units, and basic data checks.', 'Write the question and profile the source data before calculating anything.', 'You can explain which rows are in scope and which are excluded.', 'lesson:data-quality-lineage', 'lesson:requirements-acceptance-criteria'),
      step('query', 'Answer the question with SQL', 'Learn filtering, grouping, joins, and checking denominators.', 'Use the database terminal for simple filters. Open the sales chart lab for JOIN and GROUP BY, then check the totals by hand.', 'The result matches your hand calculation and joins do not inflate the totals.', 'lesson:sql-tables-joins', 'lab:database'),
      step('report', 'Publish a brief decision report', 'Learn to communicate a finding, its uncertainty, and next steps.', 'Publish your query, one chart, and a short discussion of the data limits.', 'Another analyst can reproduce your result from the supplied data.', 'lesson:data-modelling-normalisation', 'project:sql-performance-report'),
    ],
  },
  security: {
    start: 'Protect one simulated application by understanding its trust boundaries and verifying defensive controls.',
    steps: [
      step('access', 'Learn access controls and HTTPS', 'Learn authentication, authorization, TLS, and secret handling.', 'Draw the trust boundaries of a test application and write a least-privilege role matrix.', 'You can explain which user can do what and which control enforces it.', 'lesson:authn-vs-authz', 'lesson:certificates-tls', 'lesson:secrets-management'),
      step('controls', 'Review secure defaults in a defensive lab', 'Learn input validation, access checks, and dependency hygiene.', 'Review a supplied configuration or code sample, identify the missing control, and record a safe correction.', 'Your review ties each finding to a specific recommended control.', 'lesson:web-vulnerabilities', 'lesson:supply-chain-security', 'lab:web-security'),
      step('response', 'Investigate an alert and write a runbook', 'Learn log triage, evidence quality, containment, and recovery.', 'Use the browser incident lab and write a defensive response checklist.', 'Your report ties the recommendation to evidence and includes a recovery check.', 'lesson:threat-detection-siem', 'lab:incident-response'),
    ],
  },
  'database-engineer': {
    start: 'Use a single practice database to learn schema design, query performance, and recovery.',
    steps: [
      step('schema', 'Design tables and write joins', 'Learn primary keys, foreign keys, relationships, and normalization.', 'Model an orders dataset and test a join with unmatched rows.', 'You can explain why each key exists and how the join treats missing data.', 'lesson:sql-tables-joins', 'lesson:data-modelling-normalisation', 'lab:database'),
      step('performance', 'Read a query plan and understand locks', 'Learn indexes, scans, transactions, and lock contention.', 'Compare plans for the same query and work through a lock scenario.', 'You can describe the evidence that supports an index or transaction change.', 'lesson:sql-indexes-query-plans', 'lesson:sql-locks-deadlocks', 'lab:database'),
      step('recovery', 'Document tuning and recovery', 'Learn backups, replicas, failover, and verification.', 'Publish a before-and-after query report and a recovery checklist for your database.', 'The report records how you measured performance and how to verify recovered data.', 'lesson:sql-replication-sharding', 'project:sql-performance-report'),
    ],
  },
  mobile: {
    start: 'Start with one screen and a single data flow. Design for the app being paused, resumed, or briefly offline.',
    steps: [
      step('screen', 'Build a simple screen and learn the app lifecycle', 'Pick one mobile stack and learn components, state, and foreground/background transitions.', 'Build a screen that preserves a form draft when the app is backgrounded.', 'You can leave and return to the app without losing the draft.', 'lesson:mobile-app-lifecycle', 'lesson:components-and-state'),
      step('data', 'Load remote data and handle failures', 'Learn JSON, request timeouts, retry decisions, and saved UI state.', 'Show loading, offline, and successful states with sample data.', 'A temporary failure leaves the user with a clear way to recover.', 'lesson:http-methods-status-codes', 'lesson:async-programming'),
      step('test', 'Test on a small screen and document the release', 'Learn accessible controls, interaction checks, and release readiness.', 'Record a demo showing the main flow and one failure case on a small screen.', 'Your README shows how to reproduce the flow and states which devices you tested.', 'lesson:web-accessibility-testing', 'lab:ui-automation'),
    ],
  },
  'business-analyst': {
    start: 'Take one business request and turn it into requirements a team can build and test.',
    steps: [
      step('discovery', 'Clarify the problem and stakeholders', 'Learn how to describe outcomes, constraints, and acceptance criteria.', 'Write a one-page problem statement for a sample checkout change.', 'Your statement identifies who needs the change and how success can be observed.', 'lesson:requirements-acceptance-criteria'),
      step('flows', 'Model the current and proposed flow', 'Learn to distinguish rules, assumptions, and edge cases.', 'Draw the user flow and write acceptance examples for a valid case and a rejection.', 'A tester can derive test cases directly from your examples.', 'lesson:test-design-techniques', 'lesson:data-modelling-normalisation'),
      step('handoff', 'Validate the change with evidence', 'Learn traceability, change impact, and release communication.', 'Publish a sample handoff with acceptance criteria, checks, and an open decision.', 'Each proposed requirement maps to a check or a clearly documented gap.', 'lesson:defect-lifecycle', 'lab:api-testing'),
    ],
  },
  fde: {
    start: 'Take a realistic customer problem from discovery through a small, reproducible integration demo.',
    steps: [
      step('scope', 'Agree on the problem and a success measure', 'Learn discovery, acceptance criteria, and data boundaries.', 'Write a customer brief with inputs, expected output, and what is out of scope.', 'A teammate can use the brief to decide whether the demo succeeded.', 'lesson:requirements-acceptance-criteria'),
      step('integration', 'Build and test the integration', 'Learn API contracts, webhook delivery, and safe retries.', 'Use synthetic data and build one happy-path example and one failed delivery.', 'You can trace a request and explain how the client recovers.', 'lesson:webhooks-integrations', 'lesson:retries-circuit-breakers', 'lab:api-testing'),
      step('handoff', 'Demonstrate and hand off the result', 'Learn incident triage and architecture decision records.', 'Publish a demo, operational checklist, and one decision record explaining a customer constraint.', 'Someone outside your team can reproduce the demo from the handoff.', 'lesson:architecture-decisions', 'lab:incident-response'),
    ],
  },
  'solutions-architect': {
    start: 'Use the same design problem throughout the roadmap so your trade-offs build on measurable requirements.',
    steps: [
      step('constraints', 'Collect requirements and set design constraints', 'Learn throughput, availability, latency, recovery objectives, and cost assumptions.', 'Write a brief with expected traffic, data sensitivity, budget, and recovery needs.', 'Each constraint is measurable or explicitly marked as an assumption.', 'lesson:requirements-acceptance-criteria', 'lesson:ha-disaster-recovery'),
      step('alternatives', 'Compare two candidate designs', 'Learn service boundaries, network isolation, storage, and scaling.', 'Sketch two architectures and walk one request and one failure through both.', 'Your comparison links every major trade-off to a constraint.', 'lesson:load-balancing', 'lesson:vpc-subnets-security-groups', 'lab:terraform'),
      step('present', 'Present the design and operating plan', 'Learn decision records, costs, monitoring, and change risks.', 'Publish the chosen diagram, cost assumptions, and a runbook with a recovery check.', 'A reviewer can challenge one assumption and understand what changes as a result.', 'lesson:architecture-decisions', 'lesson:cloud-cost-optimisation', 'lab:incident-response'),
    ],
  },
};
