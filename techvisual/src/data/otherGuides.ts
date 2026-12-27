import type { GuidedRoadmap, Milestone } from './guidedRoadmaps';

const step = (
  id: string, title: string, learn: string, practice: string, doneWhen: string, ...resources: Milestone['resources']
): Milestone => ({ id, title, learn, practice, doneWhen, resources });

export const otherGuides: Record<string, GuidedRoadmap> = {
  'etl-testing': {
    start: 'Take one receipt through a daily load, checking the keys and amounts at every step.',
    steps: [
      step('mapping', 'Write a source-to-target rule', 'A source-to-target rule describes how information should look after a transfer. A receipt ID is a unique number or label that identifies one row. Keep it unchanged when converting cents to dollars so you can trace the result back.', 'Write the expected target row for a 250-cent receipt. Add a missing ID case.', 'You can give the expected result and reject rule for each input.', 'lesson:sql-tables-joins', 'lab:map-refunds', 'lab:test-pyramid'),
      step('reconcile', 'Investigate mismatched records', 'Reconciliation means checking whether two sets of records agree. Compare the number of rows, the unique labels called keys, and the totals. One missing order and one duplicate can leave the row count unchanged.', 'Find the duplicate and missing order, repair the conversion and retest.', 'Both rows reconcile to the source and the batch totals $6.50.', 'lesson:data-quality-lineage', 'lab:etl-reconciliation'),
      step('rerun', 'Prove a daily retry is safe', 'A batch is a group of records processed together. Set a failed batch aside so incomplete results stay out of reports. After fixing it, run it again and check that each receipt appears only once.', 'Replay a corrected load and record a defect with the before and after evidence.', 'You can repeat the run without duplicates and explain the cost of checking keys.', 'lab:pipeline-replay', 'lesson:sql-indexes-query-plans', 'project:sql-performance-report'),
    ],
  },
  aws: {
    start: 'Trace a report request to an EC2 instance, then follow the role it uses to read S3.',
    steps: [
      step('objects', 'Locate a report in S3', 'Amazon S3 stores files called objects. A bucket groups objects, and a key names one object inside it. Amazon EC2 provides a virtual computer, a computer created in software, that can run the app and fetch a report from S3.', 'Sketch the flow from a browser to EC2 and label the S3 bucket shop and key reports/today.csv.', 'You can identify which service runs code and which stores objects.', 'lesson:open-a-website', 'lesson:cloud-storage-types', 'lesson:regions-availability-zones'),
      step('role', 'Grant the instance a narrow role', 'An AWS role is an identity with permissions an app can use temporarily. An instance profile connects the role to a virtual computer so it can get temporary credentials. An identity and access management (IAM) rule can limit reads to one report.', 'Compare ListBucket and GetObject, then test the private prefix and a write.', 'Only a read of the required report succeeds in your test matrix.', 'lab:role-review', 'lab:aws-s3-access'),
      step('resilience', 'Plan for a failed dependency', 'A dependency is something an app needs to work. Check whether the app can reach its database, whether its access rules allow the request and whether missing records can be restored. Each failure needs a different fix.', 'Model a private network and a zone outage for the report catalogue. Record recovery assumptions. In the browser project, Terraform compares the network you describe with what exists. Read its plan to see what would change before applying anything.', 'The design names a working route and explains why a standby alone cannot undo deletion.', 'lab:private-network', 'lab:managed-recovery', 'project:terraform-cloud-network'),
    ],
  },
  azure: {
    start: 'Plan a private report viewer on App Service, using a managed identity to read blobs.',
    steps: [
      step('blob', 'Locate a report in Blob Storage', 'An Azure blob is a stored item, such as a report file. A storage account holds containers that group blobs. App Service runs the app that reads them. Separate containers let you share reports while keeping payroll private.', 'Draw a request through App Service to today.csv in reports. Put payroll in a sibling container.', 'You can point out the smallest container scope for this workload.', 'lesson:open-a-website', 'lesson:regions-availability-zones', 'lesson:cloud-storage-types'),
      step('identity', 'Assign a blob data role', 'A managed identity lets Azure recognise an app without a password you manage. The Reader role allows inspection of settings. To read files using an access token, a temporary pass, the app also needs a role that permits reading the data.', 'Enable the identity and compare roles at account and container scope. Test an upload.', 'Your app can read reports but cannot upload or read payroll.', 'lab:role-review', 'lab:azure-blob-access'),
      step('recovery', 'Document availability and restore checks', 'Availability means being able to use an app when needed. Recovery means getting it working again. A report may be unreachable, blocked by access rules or missing from storage. Checking which happened tells you whether to repair the connection, permissions or data.', 'Trace a private route, then plan recovery for the database indexing your reports. In the browser project, Terraform compares the network you describe with what exists. Read its plan to see what would change before applying anything.', 'You can demonstrate a reachable subnet and explain the backup needed for deleted records.', 'lab:private-network', 'lab:managed-recovery', 'project:terraform-cloud-network'),
    ],
  },
  'qa-engineer': {
    start: 'Start your manual testing foundation here. Use one checkout throughout: read its requirements, test it by hand, report a defect, and make a release recommendation.',
    steps: [
      step('requirements', 'Read requirements and design manual test cases',
        'Acceptance criteria are the rules a feature must meet. Turn each rule into a manual test with steps and an expected result. Try numbers just inside and outside each limit. A test fixture is the prepared setup you start with, like a cart with one ticket.',
        'Use the checkout’s 150-cent unit price to plan cases for one, two, and five items, the cart reset, and changing candidates. Use the discount-code ticket to practise documenting boundary cases that the sample checkout does not support.',
        'A teammate can run your tests by hand and tell whether the result passes.',
        'lesson:requirements-acceptance-criteria', 'lesson:test-design-techniques', 'workplace:test-plan-discount-codes'),
      step('defects', 'Run manual checks and report a defect',
        'A defect is a difference between what a feature should do and what it actually does. Record your steps, expected result, actual result and impact so a teammate can reproduce the problem and check the fix.',
        'Open the sample checkout in the linked project. Start with one item at 150 cents and use Add one item to compare the seeded subtotal with the expected 300 cents. Record the defect, switch to the corrected candidate, and retest by hand.',
        'Your report includes steps, expected and actual totals, impact, and the result of the retest.',
        'project:checkout-browser-automation', 'lesson:defect-lifecycle'),
      step('release', 'Summarize manual smoke and regression results',
        'A smoke check tests whether the essentials work. A retest repeats a failed check after a fix. A regression check looks for damage to previously working features. Start with the biggest risks to decide whether the update is ready.',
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
          'Manual testing means checking software yourself against agreed rules, called acceptance criteria. Design and run tests by hand, report defects and explain the risk of releasing the software. Knowing what should happen helps you decide what to automate.',
          'Complete the Software QA Engineer checklist using its checkout exercise. If you already work in manual QA, use the same checklist to confirm your experience.',
          'You can show manual test cases, their actual results, a reproducible bug report, and a short smoke or regression summary.',
          'path:qa-engineer'),
        completedByPath: 'qa-engineer',
      },
      step('cases', 'Learn coding basics and turn a manual case into an assertion',
        'An assertion is a check that compares a result with what you expected. Variables give values names, functions group repeatable steps, and Git saves versions of your files. Together they help you repeat the same test after a change.',
        'Pick a manual checkout case from Step 1. Write a small function that calculates the expected total and compare the result with an assertion.',
        'You can rerun the check locally and explain why it fails when the subtotal is wrong.',
        'lesson:control-flow-functions', 'lesson:git-commits-history', 'lesson:test-design-techniques'),
      step('api-ui', 'Automate API and browser checks', 'An API lets programs ask each other for information or actions. Assertions check replies sent using HTTP, the web’s messaging rules. In browser tests, stable locators identify controls reliably and automatic waiting helps you check them when they are ready.', 'Test an API response and automate one browser journey with a readiness assertion.', 'Both tests fail for the intended regression and pass for the corrected behavior.', 'project:checkout-api-contract', 'project:checkout-browser-automation'),
      step('ci', 'Run the suite in CI and document a flaky test', 'Continuous integration (CI) runs checks automatically as code changes. A flaky test sometimes passes and sometimes fails on unchanged code. Run tests independently and inspect the report from each run to tell an unstable test from a broken feature.', 'Publish a suite with a CI job, a README, and a flaky-test investigation.', 'A reviewer can run the suite and distinguish a real regression from test instability.', 'lesson:ci-pipelines', 'project:ui-e2e-suite', 'project:checkout-release-evidence'),
    ],
  },
  'ai-quality': {
    start: 'Evaluate a small question-and-answer system against concrete expectations before adding automation.',
    steps: [
      step('rubric', 'Define what a good model answer looks like', 'A rubric is a set of rules for scoring an answer. An AI system can choose different words each time. Design tests for accuracy and completeness so you can recognise a hallucination, a made-up claim presented as fact.', 'Write a rubric and examples of a grounded, unsupported, and incomplete answer.', 'Another tester can apply your rubric to the examples.', 'lesson:test-design-techniques', 'lesson:how-llms-work'),
      step('retrieval', 'Test retrieval and answers separately', 'Retrieval is the search for information an AI system needs to answer a question. Check the passages it found before judging the answer. A missing fact calls for a different fix from a wrong answer based on the right facts.', 'Run the evaluation lab and record one failure of each type.', 'Your report includes evidence for each suspected layer.', 'lesson:testing-llm-rag', 'lab:ai-evaluation'),
      step('regression', 'Publish an evaluation suite and release recommendation', 'A regression is a drop in quality after a change. Test guardrails, the rules that limit unsafe replies, with questions the system should decline. Set a score below which you would stop the release and compare both versions.', 'Publish synthetic cases, a scoring rubric, and before-and-after results.', 'The suite detects a deliberate regression and documents what remains untested.', 'lesson:ai-guardrails', 'lesson:llm-evaluation', 'project:rag-assistant'),
    ],
  },
  devops: {
    start: 'Follow one web app from a Git commit to a monitored running service.',
    steps: [
      step('shell-git', 'Work in Linux and Git', 'Linux manages files and running programs. First, find a file by following its path through folders. If two folders contain a file called app.log, how would you tell the files apart? Then check who can read them. Git records versions of your work called commits.', 'Restore the service in the Linux lab. In the Git lab, combine two changes and undo a bad commit.', 'You can show the command and evidence that confirmed each fix.', 'lab:linux-server', 'lab:git'),
      step('delivery', 'Package the app and automate its build', 'First, follow a request from the browser to a server and learn how an address identifies its destination. Then use Docker to package the app and its files into an image. A registry stores versions of these images. Continuous integration (CI) runs checks on each change. Give each package, called an artifact, a unique version so you release exactly what passed.', 'Write a Dockerfile and design a CI pipeline that tests and tags the same artifact it promotes.', 'A failed test stops the artifact from being promoted.', 'lesson:ip-subnets', 'lesson:http-methods-status-codes', 'lab:docker', 'lesson:ci-pipelines', 'project:cicd-container-pipeline'),
      step('operate', 'Roll out, observe, and recover', 'A rollout introduces a new app version in stages. Kubernetes manages app copies and checks which are ready for users. If problems appear, a rollback restores the previous version. Document the incident and how you confirmed the service recovered.', 'Run a broken rollout in the Kubernetes lab. Publish a runbook and build diagram.', 'Your runbook shows what triggers rollback and how to verify recovery.', 'lesson:rolling-updates', 'lab:kubernetes-cluster', 'lesson:canary-releases', 'lab:incident-response'),
    ],
  },
  platform: {
    start: 'Build a repeatable way for another developer to deploy and operate a small service.',
    steps: [
      step('workload', 'Package and run one service', 'A container gives a program its own space to run. On Linux, a running program is called a process. Automatic checks called probes tell you when it can accept requests. Resource limits control how much memory and computing power it can use.', 'Containerize a tiny service and exercise a failed rollout in the browser.', 'You can tell when a process has started and when it can receive traffic.', 'lesson:docker-image-vs-container', 'lesson:ip-subnets', 'lesson:http-methods-status-codes', 'lab:docker', 'lesson:probes-requests-limits', 'lab:kubernetes-cluster'),
      step('templates', 'Turn the deploy into a reusable template', 'A deployment template is a reusable plan for launching an app. Modules group setup steps and shared defaults supply common settings. GitOps compares the running system with the plan saved in Git and corrects differences so teams can repeat a setup.', 'Design a template with configurable image, limits, and namespace. Review a simulated infrastructure plan.', 'A second service can use the template without changing shared files.', 'lesson:gitops-argocd', 'lab:terraform'),
      step('handoff', 'Document onboarding and recovery', 'Self-service means developers can complete routine tasks without waiting for a support team. Access policies define what they may do. Explain how to start, undo a failed release and contact the platform team when a task needs extra permission.', 'Publish your template, permissions model, and a short onboarding and rollback guide.', 'A developer can follow the guide and recover a bad release.', 'lesson:rbac-network-policies', 'project:kubernetes-app-deploy'),
    ],
  },
  sre: {
    start: 'Choose one service and define what reliability means to its users before deciding what to alert on.',
    steps: [
      step('signals', 'Trace a shopper’s request', 'A request is a message asking a website to do something. Follow a payment through the log, a record of events. Count failed payments and measure how long shoppers wait to see whether checkout actually works for them.', 'Imagine two payments fail out of ten. Write down the fraction that worked and identify the event that could explain a failure.', 'You can explain why a running computer can still leave a shopper unable to pay.', 'lesson:open-a-website', 'lesson:linux-services-logs', 'lesson:performance-load-testing'),
      step('objective', 'Set a reliability objective and alert', 'A reliability objective is a target for a measurement called an indicator, such as the share of successful payments. The error budget is how much failure the target allows. Set an alert threshold to warn you before that allowance runs out.', 'Pick one indicator and write a target with a measurement window and response action.', 'Your alert has a clear owner and a condition that indicates user impact.', 'lab:incident-response', 'project:observability-stack'),
      step('incident', 'Run an incident and write a postmortem', 'An incident is a problem that disrupts a service. Mitigation reduces the immediate harm. A postmortem is a written review of what happened, the underlying cause and the evidence of recovery. Name someone responsible for each follow-up so improvements actually happen.', 'Complete a simulated incident and publish a timeline and preventative action.', 'Your timeline identifies when impact started, when it recovered, and how you know.', 'lab:incident-response', 'lesson:rolling-updates'),
    ],
  },
  'agentic-ai': {
    start: 'Build one bounded, read-only assistant. Add orchestration only after you can evaluate a single tool call.',
    steps: [
      step('model', 'Call a model and validate its output', 'An AI model is a program that learns patterns from examples. Send instructions using HTTP, the web’s rules for exchanging messages. A schema describes the required parts of a reply so your app can catch missing or incorrectly formatted information.', 'Validate a JSON answer against expected fields and test malformed output.', 'Your workflow reports schema errors and can stop cleanly.', 'lesson:http-methods-status-codes', 'lesson:structured-output', 'lab:api-testing'),
      step('tool', 'Implement a single bounded tool loop', 'A tool loop lets an AI assistant request an action, inspect the result and decide what comes next. A schema specifies allowed inputs. Remember previous results, handle errors and set a maximum number of calls so the loop stops safely.', 'Use a read-only calculator or synthetic record lookup. Try valid, invalid, and unavailable results.', 'Every path terminates and produces an understandable result.', 'lesson:ai-agent-loop', 'lesson:model-context-protocol'),
      step('evaluate', 'Evaluate failures and publish the agent', 'An agent evaluation tests whether an AI assistant finishes a task safely and correctly. Run each case separately so earlier results cannot affect it. Treat every proposed tool input as untrusted and check it against allowed actions before use.', 'Publish synthetic cases for correct calls, invalid input, repeated calls, and a tool timeout.', 'Your demo explains when an ordinary workflow is the better fit.', 'lesson:ai-guardrails', 'lab:ai-evaluation', 'project:tool-using-agent'),
    ],
  },
  'ml-engineer': {
    connections: [{ label: 'Specialise in Inference Engineering', href: '/career-paths/inference-engineering' }],
    start: 'Train a small model and track what changes between data, evaluation, and what people see after deployment.',
    steps: [
      step('data', 'Prepare data with Python and SQL', 'Training data is the collection of examples a program learns from. SQL queries find records. Python lists hold them and functions repeat cleaning steps. Check for missing values and data leakage, where an example accidentally reveals the answer.', 'Build a small cleaned dataset and document what each input column represents.', 'You can reproduce the dataset and identify anything that leaks the label.', 'lesson:control-flow-functions', 'lesson:sql-tables-joins', 'lesson:data-quality-lineage'),
      step('baseline', 'Train and evaluate a baseline model', 'A baseline is a simple model to compare against. During training, a model learns patterns from examples. During inference, it uses them to predict. Save unseen examples to spot overfitting, when a model performs well on familiar cases and poorly on new ones.', 'Compare two settings in the ML lab and explain the test results.', 'You can justify which model you would ship against a simple baseline.', 'lesson:ml-training-overfitting', 'lab:ml-training'),
      step('drift', 'Track and report model drift', 'Data drift means the examples a model sees change over time. Track each model version and compare its predictions with known outcomes. A shift in inputs is a reason to investigate, while a measured loss of accuracy may justify retraining.', 'Record a simulated drift event and publish a model card with limits and an alert condition.', 'The report distinguishes a changed data distribution from measured quality loss.', 'lesson:mlops-model-drift', 'lab:ml-training'),
    ],
  },
  frontend: {
    start: 'Build one accessible page, then add a component that reads data and handles failure.',
    steps: [
      step('page', 'Build a responsive page with HTML and CSS', 'First, follow a request for a timetable from the browser to the server and back. Which one sends the page, and which one displays it? Next, try writing HTML to describe the parts of a page and CSS to change their appearance. Then see how the browser draws the page.', 'In the checkout lab, label the quantity field, switch to the phone preview and submit three tickets with the keyboard. Switch on the supplied JavaScript to see the total. Step 2 explains how that code works.', 'You can reach the controls on a narrow screen and explain why three $4 tickets should show $12.', 'lesson:how-browsers-render', 'lesson:web-accessibility-testing'),
      step('states', 'Learn JavaScript and show real UI states', 'JavaScript is a language that lets a page respond to events such as clicks. State is what the page remembers. When it requests information using the web rules called HTTP, it can show a loading message, a result or a retry button.', 'Build a component that renders sample API data and a useful retry state.', 'All three states are easy to reproduce.', 'lesson:control-flow-functions', 'lesson:components-and-state', 'lesson:http-methods-status-codes'),
      step('portfolio', 'Test and publish the interaction', 'A browser test repeats a task on a page to check that it works. Stable labels help the test find controls after a redesign. Testing keyboard access and measuring response times can reveal problems a screenshot hides.', 'Publish the page with a browser test, keyboard check, and screenshots.', 'A reviewer can run one test and reproduce the important interaction.', 'lab:ui-automation', 'lesson:performance-load-testing'),
    ],
  },
  backend: {
    start: 'Build a small service for one set of records, then make its data and failure behavior predictable.',
    steps: [
      step('http', 'Build and test one HTTP endpoint', 'An HTTP endpoint is a web address where a program accepts requests. The method names the action. A function checks the input and can return named values in a format called JSON, with a status code telling you what happened.', 'Implement a read endpoint for synthetic records and test a missing record.', 'The valid and invalid requests have different, documented responses.', 'lesson:control-flow-functions', 'lesson:http-methods-status-codes', 'lab:api-testing'),
      step('sql', 'Persist those records with SQL', 'SQL is a language for storing and finding information in tables. Keys identify records and joins match related rows. A transaction groups changes so they can succeed or fail together, keeping your records consistent.', 'Design two related tables and test a query and an update that must be atomic.', 'Your schema and tests make the expected data constraints clear.', 'lesson:sql-tables-joins', 'lesson:sql-transactions-acid'),
      step('reliability', 'Handle failures and publish the service', 'Authentication checks who is making a request. A timeout limits how long a service waits for a reply. Clear error messages help people decide what to do next, while logs record events so you can investigate failures.', 'Publish API docs, tests, and examples for valid, unauthorized, and unavailable requests.', 'A reviewer can call a local demo and understand each failure.', 'lesson:api-auth', 'lesson:retries-circuit-breakers', 'project:cicd-container-pipeline'),
    ],
  },
  fullstack: {
    start: 'Build one small feature end to end. Use the same set of records in the UI, service, and database.',
    steps: [
      step('interface', 'Build the UI and define the API contract', 'A user interface is what you see and use. HTML labels form fields. Each part can remember entries as state and check for mistakes. An API contract describes what the form sends and receives in a format called JSON.', 'Build a form and write the success and failure shapes for its API.', 'The interface works with sample data and shows validation errors clearly.', 'lesson:control-flow-functions', 'lesson:components-and-state', 'lesson:http-methods-status-codes'),
      step('persist', 'Connect the service to a relational database', 'A relational database keeps records in connected tables. Its schema describes the columns and rules. Checking inputs before using them in a database request helps you reject invalid entries and tell the person what to fix.', 'Persist records, return useful error responses, and add an API test.', 'A new record is still available after reloading and invalid input is rejected.', 'lesson:sql-tables-joins', 'lab:api-testing'),
      step('package', 'Test the journey and package the app', 'An end-to-end test follows a complete task in a browser to check that the parts work together. A container runs the app with its required files and settings. Repeating the test on the packaged version helps catch release problems.', 'Publish the source, run instructions, and one end-to-end test covering the main journey.', 'Another developer can run and test the full stack locally.', 'lab:ui-automation', 'project:cicd-container-pipeline'),
    ],
  },
  'data-engineer': {
    start: 'Move one small dataset from a source file to a trusted table. Keep a record of what was transformed.',
    steps: [
      step('sql', 'Learn SQL and design the output table', 'SQL is a language for working with tables. A schema describes their structure, keys identify records and joins match related rows. Checking for missing or repeated values helps you decide what each output row should represent.', 'Write sample queries and document the intended grain of each output row.', 'Your output answers a clear business question without duplicating records.', 'lesson:sql-tables-joins'),
      step('pipeline', 'Build a repeatable ingestion pipeline', 'An ingestion pipeline is a repeatable way to collect and load data. It can process batches or handle records as they arrive. Checking for changes in the input columns and making repeat runs safe helps prevent lost or duplicate records.', 'Load a synthetic dataset twice and test a row with an invalid field.', 'Repeating the run produces the intended result and bad data is accounted for.', 'lesson:etl-vs-elt', 'lesson:data-quality-lineage'),
      step('operations', 'Demonstrate recovery and publish evidence', 'Data lineage traces each result back to its source. Lag tells you how far processing has fallen behind. Checking missing values, duplicates and totals after replaying records helps you confirm that a failed load recovered correctly.', 'Publish the pipeline, a lineage diagram, and a failed-run recovery note.', 'A reviewer can trace one output record to its source and rerun the job.', 'lesson:kafka-consumer-lag', 'lab:kafka', 'project:event-pipeline'),
    ],
  },
  'data-analyst': {
    start: 'Choose one question about a public or synthetic dataset. Produce a result another person can check.',
    steps: [
      step('question', 'Define the question and inspect the data', 'The grain of a table is what one row represents, such as one order or one item. Checking this, the units and any missing values helps you decide which rows can answer your question.', 'Write the question and profile the source data before calculating anything.', 'You can explain which rows are in scope and which are excluded.', 'lesson:data-quality-lineage', 'lesson:requirements-acceptance-criteria'),
      step('query', 'Answer the question with SQL', 'SQL is a language for asking questions about tables. A filter selects rows, a join matches related records and grouping lets you total each set. Checking what you divide by helps you explain exactly who or what a percentage covers.', 'Use the database terminal for simple filters. Open the sales chart lab for JOIN and GROUP BY, then check the totals by hand.', 'The result matches your hand calculation and joins do not inflate the totals.', 'lesson:sql-tables-joins', 'lab:database'),
      step('report', 'Publish a brief decision report', 'A decision report connects a finding to a choice someone needs to make. Showing how you got the result, what remains uncertain and what to check next helps the reader judge whether to act.', 'Publish your query, one chart, and a short discussion of the data limits.', 'Another analyst can reproduce your result from the supplied data.', 'lesson:data-modelling-normalisation', 'project:sql-performance-report'),
    ],
  },
  security: {
    start: 'Follow one request through a simulated app and check who can read or change a report.',
    steps: [
      step('access', 'Learn access controls and HTTPS', 'First, follow a request from a browser to a server. Which one should check access before sending a private report? The server checks who you are (authentication) and what you may do (authorization). HTTPS uses TLS to protect the message on its journey.', 'In the role lab, let an analyst read a report and check that editing is denied. Then expire the login and try reading again.', 'You can explain why an expired login blocks the read even when the connection is encrypted.', 'lesson:authn-vs-authz', 'lab:role-review', 'lesson:certificates-tls'),
      step('controls', 'Review secure defaults in a defensive lab', 'Secure defaults are settings that protect people from the first use of an app. Checking incoming data, verifying who may use each feature and keeping third-party software up to date can prevent avoidable harm.', 'Review a supplied configuration or code sample, identify the missing control, and record a safe correction.', 'Your review ties each finding to a specific recommended control.', 'lesson:web-vulnerabilities', 'lab:web-security', 'lesson:secrets-management', 'lesson:supply-chain-security'),
      step('response', 'Investigate an alert and write a runbook', 'A security alert flags activity that may need investigation. Logs are records of events. Checking their timing and reliability helps you decide what needs urgent attention, limit harm and verify that normal service has returned. A runbook records those steps.', 'Use the browser incident lab and write a defensive response checklist.', 'Your report ties the recommendation to evidence and includes a recovery check.', 'lesson:threat-detection-siem', 'lab:incident-response'),
    ],
  },
  'database-engineer': {
    start: 'Use a single practice database to learn schema design, query performance, and recovery.',
    steps: [
      step('schema', 'Design tables and write joins', 'A primary key identifies one row in a table. A foreign key links it to a record in another table. Keeping each fact in one place reduces conflicting copies, and a join brings related facts together when you need them.', 'Model an orders dataset and test a join with unmatched rows.', 'You can explain why each key exists and how the join treats missing data.', 'lesson:sql-tables-joins', 'lesson:data-modelling-normalisation', 'lesson:sql-indexes-query-plans', 'lab:database'),
      step('performance', 'Read a query plan and understand locks', 'A query plan shows how a database finds records. It might scan every row or use a lookup guide called an index. A transaction groups changes, and its locks can make other changes wait. These clues help explain delays.', 'Compare plans for the same query and work through a lock scenario.', 'You can describe the evidence that supports an index or transaction change.', 'lesson:sql-locks-deadlocks', 'lab:database'),
      step('recovery', 'Document tuning and recovery', 'A backup saves data for later restoration. A replica keeps a second copy up to date. Switching to that copy during an outage is called failover. Checking restored records matters because an accidental deletion can reach the replica too.', 'Publish a before-and-after query report and a recovery checklist for your database.', 'The report records how you measured performance and how to verify recovered data.', 'lesson:sql-replication-sharding', 'project:sql-performance-report'),
    ],
  },
  mobile: {
    start: 'Start with one screen and a single data flow. Design for the app being paused, resumed, or briefly offline.',
    steps: [
      step('screen', 'Build a simple screen and learn the app lifecycle', 'An app’s lifecycle covers opening, switching away and returning. A component is one part of a screen. Its state is what it remembers. Choose one set of mobile development tools to practise saving drafts so people can resume after interruptions.', 'Build a screen that preserves a form draft when the app is backgrounded.', 'You can leave and return to the app without losing the draft.', 'lesson:control-flow-functions', 'lesson:components-and-state', 'lesson:mobile-app-lifecycle'),
      step('data', 'Load remote data and handle failures', 'A remote request asks another computer for information, often in a format called JSON. A timeout limits the wait. Saving the screen state and offering a retry after a temporary failure can help people continue when a connection drops.', 'Show loading, offline, and successful states with sample data.', 'A temporary failure leaves the user with a clear way to recover.', 'lesson:http-methods-status-codes', 'lesson:async-programming'),
      step('test', 'Test on a small screen and document the release', 'A release check tests whether an app is ready for users. Trying the main task and a failure on a small screen helps you spot controls that are hard to reach, read or use with assistive tools.', 'Record a demo showing the main flow and one failure case on a small screen.', 'Your README shows how to reproduce the flow and states which devices you tested.', 'lesson:web-accessibility-testing', 'lab:ui-automation'),
    ],
  },
  'business-analyst': {
    start: 'Take one business request and turn it into requirements a team can build and test.',
    steps: [
      step('discovery', 'Clarify the problem and stakeholders', 'Stakeholders are the people affected by a change. Agreeing on the result they need, the limits you must respect and the checks that show success gives the team a shared goal. Those checks are called acceptance criteria.', 'Write a one-page problem statement for a sample checkout change.', 'Your statement identifies who needs the change and how success can be observed.', 'lesson:requirements-acceptance-criteria'),
      step('flows', 'Model the current and proposed flow', 'A user flow shows the steps someone takes to finish a task. Comparing today’s steps with a proposed change helps you separate confirmed rules from assumptions and spot unusual cases, such as a discount expiring during checkout.', 'Draw the user flow and write acceptance examples for a valid case and a rejection.', 'A tester can derive test cases directly from your examples.', 'lesson:test-design-techniques', 'lesson:data-modelling-normalisation'),
      step('handoff', 'Validate the change with evidence', 'Traceability means linking each requirement to the evidence that it works. These links help you see what a change affects and tell the release team which checks passed and which decisions remain open.', 'Publish a sample handoff with acceptance criteria, checks, and an open decision.', 'Each proposed requirement maps to a check or a clearly documented gap.', 'lesson:defect-lifecycle', 'lab:api-testing'),
    ],
  },
  fde: {
    start: 'Take a realistic customer problem from discovery through a small, reproducible integration demo.',
    steps: [
      step('scope', 'Agree on the problem and a success measure', 'Discovery is a conversation to understand what a customer needs and why. Agreeing on what data you may use and which results count as success gives both sides a clear way to judge the demo.', 'Write a customer brief with inputs, expected output, and what is out of scope.', 'A teammate can use the brief to decide whether the demo succeeded.', 'lesson:requirements-acceptance-criteria'),
      step('integration', 'Build and test the integration', 'An integration connects two apps. An API contract defines the information they exchange. A webhook tells one app when something happens in the other. Making repeat deliveries safe lets you retry a lost message without repeating the work.', 'Use synthetic data and build one happy-path example and one failed delivery.', 'You can trace a request and explain how the client recovers.', 'lesson:webhooks-integrations', 'lesson:retries-circuit-breakers', 'lab:api-testing'),
      step('handoff', 'Demonstrate and hand off the result', 'A handoff gives another team what it needs to run your solution. A decision record explains why you chose a design. A checklist for judging the urgency and impact of failures helps the team decide what to address first.', 'Publish a demo, operational checklist, and one decision record explaining a customer constraint.', 'Someone outside your team can reproduce the demo from the handoff.', 'lesson:architecture-decisions', 'lab:incident-response'),
    ],
  },
  'solutions-architect': {
    start: 'Use the same design problem throughout the roadmap so your trade-offs build on measurable requirements.',
    steps: [
      step('constraints', 'Collect requirements and set design constraints', 'A design constraint is a limit your solution must meet. Targets for requests per second, response time, time online, recovery time and acceptable data loss help you judge what the available budget can support.', 'Write a brief with expected traffic, data sensitivity, budget, and recovery needs.', 'Each constraint is measurable or explicitly marked as an assumption.', 'lesson:requirements-acceptance-criteria', 'lesson:ha-disaster-recovery'),
      step('alternatives', 'Compare two candidate designs', 'A system design describes how the parts of an application work together. Comparing who handles each task, which computers can communicate, where information lives and how each part handles more traffic helps you choose a design that fits the requirements.', 'Sketch two architectures and walk one request and one failure through both.', 'Your comparison links every major trade-off to a constraint.', 'lesson:load-balancing', 'lesson:vpc-subnets-security-groups', 'lab:terraform'),
      step('present', 'Present the design and operating plan', 'An operating plan explains how to keep a system working after launch. Recording design choices, expected costs, warning signs and risks from changes helps the team decide when to intervene and how to check that service has recovered.', 'Publish the chosen diagram, cost assumptions, and a runbook with a recovery check.', 'A reviewer can challenge one assumption and understand what changes as a result.', 'lesson:architecture-decisions', 'lesson:cloud-cost-optimisation', 'lab:incident-response'),
    ],
  },
};
