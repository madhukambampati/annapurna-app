import type { ItemKey } from './types';

/**
 * The numbered steps a learner sees on each path (D-051).
 *
 * This is a view over the saved milestones in guidedRoadmaps.ts. Each topic is
 * a run of adjacent activities in one milestone, ending at `through`. It never
 * changes milestone IDs, activity order or what counts. `extra` lists lessons
 * and labs from the path's skill map that the milestones do not schedule.
 * pathTopics.test.ts checks that every activity and every extra has one home.
 */
export interface TopicPlan {
  title: string;
  /** One plain sentence. Without it, the milestone title is shown. */
  about?: string;
  /** Last activity in this step. Without it, the step runs to the end of the milestone. */
  through?: ItemKey;
  extra: readonly ItemKey[];
}

const keys = (list = ''): ItemKey[] => list.split(' ').filter(Boolean)
  .map(id => (id.includes(':') ? id : 'lesson:' + id) as ItemKey);
/** A topic that ends before its milestone does. */
const to = (last: string, title: string, about: string, extra?: string): TopicPlan =>
  ({ title, about, through: keys(last)[0], extra: keys(extra) });
/** The final topic of a milestone. Its practice and check belong here. */
const end = (title: string, about?: string, extra?: string): TopicPlan => ({ title, about, extra: keys(extra) });

const gitMore = 'git-branches-merging git-merge-conflicts git-rebase-cherry-pick-revert git-pull-requests lab:git';
const dockerMore = 'dockerfile-layers docker-volumes-networking multi-stage-builds container-security lab:docker';
const codeMore = 'exceptions-error-handling classes-and-objects async-programming';
const secure = 'hashing-vs-encryption certificates-tls pipeline-security secrets-management container-security lab:web-security';

const cloudRoute = (storage: string, identity: string, network: string, storageName: string): Record<string, TopicPlan[]> => ({
  [storage]: [end('Cloud basics and ' + storageName, 'Learn where cloud services run, then find a stored report.')],
  [identity === 'aws' ? 'role' : 'identity']: [
    to('lab:role-review', 'Sign-in and permissions', 'Tell who is asking from what they are allowed to do.'),
    end(identity === 'aws' ? 'AWS IAM' : 'Azure managed identity', 'Give one app only the access it needs.', secure),
  ],
  [identity === 'aws' ? 'resilience' : 'recovery']: [
    to('lab:private-network', network, 'Split a private network and control what can reach it.', 'lab:terraform'),
    to('replication-consistency', 'Databases', 'Store orders safely and keep copies in step.'),
    end('Backup and recovery', 'Plan for a failed zone and test the restore.', 'cloud-cost-optimisation'),
  ],
});

export const PATH_TOPICS: Readonly<Record<string, Readonly<Record<string, readonly TopicPlan[]>>>> = {
  'qa-engineer': {
    requirements: [end('Requirements and test cases', 'Turn what a customer needs into checks you can run by hand.')],
    defects: [
      to('defect-lifecycle', 'Bug reports', 'Write a report another person can follow and fix.'),
      to('api-testing', 'Web and API testing', 'See how a page talks to a server, then check the reply.', 'rest-graphql-grpc lab:api-testing'),
      to('sql-tables-joins', 'SQL for testers', 'Look up saved orders to confirm what the screen shows.', 'sql-indexes-query-plans sql-transactions-acid lab:database'),
      end('Browser and accessibility checks', 'Check a page in the browser, including with a keyboard.', 'lab:ui-automation'),
    ],
    release: [
      to('performance-load-testing', 'Performance testing', 'Find out what happens when many people use the site at once.'),
      end('Git and release summary', 'Track file changes and report what is ready to release.', gitMore),
    ],
  },
  'qa-automation': {
    'manual-qa': [end('Manual testing', 'Finish the Software QA path first. Automation builds on it.')],
    cases: [
      to('control-flow-functions', 'Coding basics', 'Use variables, decisions, loops and functions.', codeMore),
      to('git-commits-history', 'Git', 'Save versions of your work and see what changed.', gitMore),
      to('lab:test-pyramid', 'Test cases', 'Choose what to check and at which level.', 'defect-lifecycle'),
      end('SQL for testers', 'Read test data and confirm what was saved.', 'sql-indexes-query-plans sql-transactions-acid lab:database'),
    ],
    'api-ui': [
      to('lab:cypress', 'Selenium and Cypress', 'Automate one purchase and wait for the page correctly.'),
      to('api-testing', 'API testing', 'Send a request and check the status and the data.', 'rest-graphql-grpc lab:api-testing'),
      to('performance-load-testing', 'Accessibility and load testing', 'Check that everyone can use the page, even when it is busy.'),
      end('Playwright', 'Build browser tests that stay reliable, then test a checkout.', 'lab:ui-automation'),
    ],
    ci: [
      to('lab:parallel-runs', 'CI/CD with Jenkins', 'Run your tests automatically after each change.', dockerMore + ' artifacts-registries pipeline-security'),
      to('lab:request-dashboard', 'Linux and monitoring', 'Find out why a test server is slow or failing.', 'rolling-updates canary-releases gitops-argocd kafka-consumer-lag lab:incident-response'),
      end('AI testing and final project', 'Check AI answers, then present your test suite.', 'testing-llm-rag lab:ai-evaluation'),
    ],
  },
  devops: {
    'shell-git': [
      to('lab:linux-server', 'Linux', 'Find files, set permissions and check a running server.'),
      to('lab:git', 'Git', 'Save versions, use branches and fix a merge conflict.', 'git-rebase-cherry-pick-revert git-pull-requests'),
      end('Scripting with Python', 'Automate a small repeated job.', codeMore),
    ],
    delivery: [
      to('http-methods-status-codes', 'Networking', 'Follow a request from a browser to a server and back.', 'tcp-udp tls-https hashing-vs-encryption certificates-tls reverse-proxy-nat network-troubleshooting lab:networking'),
      to('lab:docker', 'Docker', 'Package an app so it runs the same everywhere.', 'dockerfile-layers multi-stage-builds container-security'),
      to('lab:jenkins', 'CI/CD', 'Build and test every change automatically.', 'artifacts-registries'),
      to('authn-vs-authz', 'Access and security', 'Check who is calling and what they may do.', 'lab:web-security'),
      to('lab:private-network', 'Cloud networks', 'Spread an app across zones and keep its servers private.', 'cloud-storage-types identity-access-management pipeline-security secrets-management caching-cdns rate-limiting message-queues replication-consistency'),
      end('Terraform and pipeline project', 'Describe servers in files, then build a full pipeline.', 'terraform-state-locking terraform-modules-variables infrastructure-drift ansible-config-management lab:terraform'),
    ],
    operate: [
      to('lab:kubernetes-cluster', 'Kubernetes', 'Run containers, replace failed ones and update them safely.', 'services-ingress rbac-network-policies horizontal-pod-autoscaler'),
      to('canary-releases', 'Safe releases', 'Send a new version to a few users first.', 'gitops-argocd'),
      end('Monitoring and incidents', 'Read the signals, restore the service and write down what happened.', 'kafka-consumer-lag'),
    ],
  },
  cloud: {
    systems: [
      to('lab:linux-server', 'Linux', 'Find files, set permissions and check a running server.'),
      end('Networking', 'Follow a request from a browser to a server and back.', 'tcp-udp tls-https hashing-vs-encryption certificates-tls lab:web-security'),
    ],
    provider: [
      to('cloud-storage-types', 'Core cloud services', 'Compare regions, zones, load balancers and storage.', 'caching-cdns message-queues'),
      end('Docker', 'Package an app so it runs the same everywhere.', dockerMore),
    ],
    'network-iam': [
      to('vpc-subnets-security-groups', 'Cloud networks', 'Plan addresses and decide which traffic to allow.', 'reverse-proxy-nat network-troubleshooting'),
      end('Access and IAM', 'Give each person and app only the access it needs.', 'pipeline-security secrets-management rate-limiting'),
    ],
    terraform: [end('Terraform', 'Describe servers in files and review a change before making it.', 'terraform-modules-variables ansible-config-management')],
    operate: [
      to('replication-consistency', 'Databases', 'Store orders safely and keep copies in step.', 'sql-indexes-query-plans lab:database'),
      to('cloud-cost-optimisation', 'Recovery and cost', 'Plan for an outage and keep the bill under control.'),
      to('rolling-updates', 'Kubernetes', 'Run containers, replace failed ones and update them safely.', 'services-ingress lab:kubernetes-cluster'),
      end('Monitoring and incidents', 'Read the signals and practise restoring a service.', 'kafka-consumer-lag'),
    ],
  },
  'ai-engineer': {
    python: [end('Python', 'Write small programs and save your first script.', codeMore + ' concurrency-threads hashing')],
    ml: [end('Machine learning basics', 'See how a model learns from examples and how to check it.')],
    'llm-api': [
      to('lab:prompt-contract', 'Language models', 'See how an LLM writes text and ask for a fixed format.'),
      to('http-methods-status-codes', 'Web APIs', 'Learn how your program asks another service for data.', 'rest-graphql-grpc'),
      to('lab:api-testing', 'API testing', 'Decide what to check, then test a real request.', 'defect-lifecycle'),
      end('SQL and saved data', 'Read orders from a database through an API.', 'sql-indexes-query-plans sql-transactions-acid lab:database'),
    ],
    retrieval: [end('RAG', 'Answer questions using your own documents.', 'attention-transformers')],
    agent: [end('AI agents', 'Let a model use one tool, with safe limits.', 'model-context-protocol linked-list')],
    portfolio: [
      to('lab:git', 'Git', 'Save versions of your project and share it.'),
      to('llm-production-cost-latency', 'AI evaluation and cost', 'Measure answer quality, speed and price.', 'testing-llm-rag'),
      to('mlops-model-drift', 'Docker and deployment', 'Package your app and release it automatically.'),
      end('Monitoring and portfolio project', 'Keep your app healthy, then finish and publish it.', 'kafka-consumer-lag lab:incident-response'),
    ],
  },
  'inference-engineering': {
    serve: [
      to('http-methods-status-codes', 'Web requests', 'Follow one request to a server and back.', 'rest-graphql-grpc'),
      to('llm-inference-serving', 'How models answer', 'See what a model does between the question and the reply.'),
      end('Python, Linux and Docker', 'Learn the tools used to run a model server.', 'control-flow-functions ' + codeMore + ' ' + dockerMore),
    ],
    memory: [end('GPU memory', 'Work out whether a model fits on the hardware.')],
    measure: [
      to('performance-load-testing', 'Load testing', 'Send many requests and compare the response times.'),
      end('Linux and monitoring', 'Find what is slowing the server down.', 'linux-resource-troubleshooting kafka-consumer-lag lab:linux-server lab:incident-response'),
    ],
    portfolio: [end('Benchmark project', 'Publish your results and practise for interviews.')],
  },
  'agentic-ai': {
    model: [
      to('http-methods-status-codes', 'Web APIs', 'Learn how a program asks another service for data.', 'rest-graphql-grpc'),
      to('structured-output', 'Language models', 'See how an LLM writes text and ask for a fixed format.', 'tokenization-embeddings attention-transformers'),
      to('lab:api-testing', 'API testing', 'Decide what to check, then test a real request.'),
      end('Python and prompts', 'Write small programs and check a model’s reply.', codeMore + ' concurrency-threads'),
    ],
    tool: [
      to('model-context-protocol', 'AI agents and MCP', 'Let a model choose a tool and use the result.'),
      to('lab:rest-orders', 'Tool permissions', 'Limit what an agent can read or change.', 'lab:web-security'),
      end('Reliable tools', 'Handle slow or failed tools without repeating an action.', 'message-queues'),
    ],
    evaluate: [
      to('lab:ai-evaluation', 'Safety and evaluation', 'Block unsafe actions and measure the answers.', 'testing-llm-rag'),
      end('Cost and final project', 'Check speed and price, then publish your agent.'),
    ],
  },
  'ai-quality': {
    rubric: [
      to('lab:test-pyramid', 'Test design for AI', 'Decide what a good answer looks like before you test.', 'defect-lifecycle'),
      end('Python basics', 'Write a small script that checks sample answers.', codeMore),
    ],
    retrieval: [
      to('testing-llm-rag', 'RAG testing', 'Check the search results and the answer separately.', 'tokenization-embeddings attention-transformers'),
      end('AI evaluation', 'Score answers the same way every time.'),
    ],
    regression: [
      to('llm-evaluation', 'Agent safety', 'Check that an AI tool stays within its limits.', 'model-context-protocol'),
      to('api-testing', 'API testing', 'Send a request and check the status and the data.', 'lab:api-testing'),
      end('Browser tests and final project', 'Automate your checks and recommend a release.'),
    ],
  },
  platform: {
    workload: [
      to('docker-image-vs-container', 'Linux and containers', 'Move around a server and start one packaged app.'),
      to('http-methods-status-codes', 'Networking', 'Follow a request from a browser to a server and back.', 'tcp-udp tls-https reverse-proxy-nat network-troubleshooting lab:networking'),
      to('lab:docker', 'Docker', 'Connect containers and keep their data.'),
      end('Kubernetes', 'Run containers, replace failed ones and check their health.', 'rolling-updates horizontal-pod-autoscaler'),
    ],
    templates: [
      to('ci-pipelines', 'Git and CI', 'Track changes and test each one automatically.', gitMore),
      to('gitops-argocd', 'Images and GitOps', 'Store app versions and deploy them from Git.', 'multi-stage-builds container-security canary-releases'),
      to('lab:terraform', 'Terraform', 'Describe servers and networks in files a team can reuse.', 'terraform-modules-variables cloud-storage-types'),
      end('Access control', 'Check who is asking and what they may do.'),
    ],
    handoff: [
      to('rbac-network-policies', 'Kubernetes access', 'Decide who and what can reach each service.', 'pipeline-security'),
      end('Operations and final project', 'Monitor the service and write a guide for other teams.', 'linux-resource-troubleshooting lab:linux-server ansible-config-management kafka-consumer-lag lab:incident-response'),
    ],
  },
  sre: {
    signals: [
      to('linux-services-logs', 'Linux and the web', 'Follow a request to a server and read its logs.', 'linux-resource-troubleshooting lab:linux-server ip-subnets tcp-udp'),
      to('api-testing', 'API testing', 'Send a request and check the status and the data.', 'tls-https'),
      end('Load and response time', 'Find where a slow request spends its time.', 'reverse-proxy-nat network-troubleshooting lab:networking caching-cdns rate-limiting'),
    ],
    objective: [
      to('docker-image-vs-container', 'Docker', 'Package an app so it runs the same everywhere.', dockerMore),
      to('lab:incident-response', 'Kubernetes', 'Replace failed containers and undo a bad release.', 'services-ingress rbac-network-policies horizontal-pod-autoscaler lab:kubernetes-cluster gitops-argocd'),
      to('control-flow-functions', 'Python scripting', 'Automate a small check.', codeMore),
      to('sql-indexes-query-plans', 'SQL', 'Read data and find out why a query is slow.'),
      to('lab:managed-recovery', 'Databases and recovery', 'Keep copies of data and test a restore.', 'sql-locks-deadlocks message-queues cloud-cost-optimisation'),
      end('Monitoring project', 'Set a reliability target and alert when it is at risk.', 'kafka-consumer-lag'),
    ],
    incident: [end('Incident response', 'Restore a service, then write a blame-free review.')],
  },
  'ml-engineer': {
    data: [
      to('control-flow-functions', 'Python', 'Use variables, decisions, loops and functions.', codeMore + ' hashing'),
      end('SQL and data pipelines', 'Find the right records and move them safely.', 'sql-indexes-query-plans sql-transactions-acid lab:database data-lakes-warehouses batch-vs-stream linked-list'),
    ],
    baseline: [
      to('lab:ml-training', 'Machine learning basics', 'Train a small model and test it on new examples.'),
      end('Neural networks', 'See how a network learns and where LLMs fit.', 'tokenization-embeddings attention-transformers'),
    ],
    drift: [
      to('ci-pipelines', 'Git, Docker and CI', 'Track, package and test your code.', dockerMore),
      to('lab:ml-training', 'MLOps and model drift', 'Notice when a released model gets worse.'),
      end('Linux and monitoring', 'Watch the server that runs your model.', 'kafka-consumer-lag lab:incident-response'),
    ],
  },
  frontend: {
    page: [end('HTML, CSS and accessibility', 'Build a page that works on a phone and with a keyboard.')],
    states: [
      to('control-flow-functions', 'JavaScript', 'Use variables, decisions, loops and functions.', codeMore),
      end('Components and data', 'Show loading, empty and error states.', 'rest-graphql-grpc'),
    ],
    portfolio: [
      to('test-design-techniques', 'Test planning', 'Agree what the page must do and choose your checks.'),
      to('lab:ui-automation', 'Browser testing', 'Automate one user journey and keep it reliable.'),
      to('performance-load-testing', 'API and load testing', 'Check the data and what happens when the site is busy.', 'caching-cdns rate-limiting message-queues replication-consistency'),
      end('Git and publishing', 'Save versions of your work and share it.', gitMore),
    ],
  },
  backend: {
    http: [
      to('control-flow-functions', 'Coding basics', 'Use variables, decisions, loops and functions.', 'exceptions-error-handling classes-and-objects stack-and-queue linked-list'),
      to('http-methods-status-codes', 'Web APIs', 'See what a request asks for and what a server replies.', 'rest-graphql-grpc'),
      to('lab:api-testing', 'API testing', 'Decide what to check, then test a real request.'),
      end('Sign-in and permissions', 'Let customers see only their own orders.', 'lab:web-security'),
    ],
    sql: [end('SQL and databases', 'Store orders, find them quickly and keep them correct.', 'sql-locks-deadlocks sql-replication-sharding')],
    reliability: [
      to('lab:service-boundaries', 'Reliable services', 'Handle a slow or failed service without a double charge.', 'caching-cdns rate-limiting replication-consistency'),
      to('kafka-topics-partitions', 'Queues and Kafka', 'Do slow work later and share events between services.', 'concurrency-threads kafka-consumer-groups kafka-consumer-lag kafka-delivery-guarantees lab:kafka'),
      end('Git, Docker and delivery', 'Package your service and release it automatically.', gitMore + ' ' + dockerMore),
    ],
  },
  fullstack: {
    interface: [
      to('control-flow-functions', 'JavaScript', 'Use variables, decisions, loops and functions.', codeMore + ' concurrency-threads'),
      to('http-methods-status-codes', 'How the web works', 'Follow a page from the address bar to the screen.', 'rest-graphql-grpc'),
      end('User interface', 'Build a page that updates and fits a phone.'),
    ],
    persist: [
      to('sql-tables-joins', 'SQL', 'Store orders and find them again.', 'sql-indexes-query-plans sql-transactions-acid lab:database'),
      to('lab:api-testing', 'API testing', 'Decide what to check, then test a real request.'),
      end('Sign-in and permissions', 'Let customers see only their own orders.', 'lab:web-security'),
    ],
    package: [
      to('lab:ui-automation', 'Browser testing', 'Automate one user journey and keep it reliable.'),
      to('linux-filesystem-paths', 'Git and Linux', 'Track your changes and move around a server.', gitMore + ' caching-cdns rate-limiting message-queues replication-consistency'),
      end('Docker and CI/CD', 'Package the app and release it automatically.', dockerMore + ' artifacts-registries pipeline-security rolling-updates canary-releases gitops-argocd'),
    ],
  },
  'data-engineer': {
    sql: [end('SQL and table design', 'Find the right records and design a table for them.', 'sql-transactions-acid sql-locks-deadlocks sql-replication-sharding')],
    pipeline: [
      to('lab:pipeline-replay', 'Data pipelines', 'Move data, check it and run a job again safely.', 'data-lakes-warehouses'),
      to('async-programming', 'Python and web basics', 'Write small programs and see how services talk.', 'exceptions-error-handling classes-and-objects'),
      end('Kafka and Spark', 'Process events as they arrive and split up large jobs.'),
    ],
    operations: [
      to('lab:kafka', 'Kafka operations', 'Notice a growing backlog and clear it.', 'kafka-delivery-guarantees'),
      to('terraform-plan-apply', 'Cloud and Terraform', 'Learn where data runs and describe it in files.', 'cloud-storage-types identity-access-management terraform-state-locking terraform-modules-variables infrastructure-drift lab:terraform'),
      end('Linux and final project', 'Watch a pipeline, recover it and show your evidence.', 'ansible-config-management lab:incident-response'),
    ],
  },
  'data-scientist': {
    python: [end('Python')], sql: [end('SQL')], samples: [end('Statistics')], clean: [end('pandas and NumPy')],
    chart: [end('Data visualisation')], predict: [end('Machine learning')], experiment: [end('A/B testing')],
    decision: [end('Portfolio project')],
  },
  'data-analyst': {
    question: [
      to('data-quality-lineage', 'SQL and data quality', 'Find records and spot missing or repeated ones.', 'data-lakes-warehouses batch-vs-stream'),
      end('Business questions', 'Agree on the question before you open the data.'),
    ],
    query: [end('SQL analysis', 'Answer the question with a query you can explain.', 'sql-indexes-query-plans sql-transactions-acid')],
    report: [
      to('lab:pipeline-replay', 'Power BI', 'Build a report that shows the right totals.'),
      end('Python and final report', 'Automate a check, then present your answer.', codeMore + ' lab:ml-training'),
    ],
  },
  security: {
    access: [
      to('http-methods-status-codes', 'Web requests', 'Follow one request to a server and back.', 'rest-graphql-grpc api-testing'),
      to('lab:role-review', 'Access control', 'Check who is asking and what they may do.'),
      end('Encryption and HTTPS', 'Keep data private while it travels.'),
    ],
    controls: [
      to('lab:web-security', 'Web security', 'Find common weaknesses and fix them.'),
      to('artifacts-registries', 'Git, Docker and CI', 'See how code becomes a running app.', 'container-security'),
      to('identity-access-management', 'Cloud access', 'Give each person and app only the access it needs.'),
      to('supply-chain-security', 'Secrets and supply chain', 'Protect passwords, builds and the code you reuse.'),
      to('lab:private-network', 'Private networks', 'Decide which traffic may reach a server.', 'reverse-proxy-nat network-troubleshooting lab:networking lab:terraform'),
      end('AI security', 'Limit what an AI tool can read or do.', 'model-context-protocol'),
    ],
    response: [
      to('threat-detection-siem', 'Linux and threat detection', 'Read logs and spot unusual activity.', 'linux-resource-troubleshooting lab:linux-server'),
      to('rolling-updates', 'Kubernetes', 'Run containers, replace failed ones and update them safely.'),
      end('Incident response', 'Contain a problem and write down what happened.'),
    ],
  },
  'network-engineer': {
    request: [end('How the internet works', 'Trace what happens when a website opens.')],
    addressing: [end('IP addresses and subnets', 'Read an address and split a network in two.')],
    transport: [end('TCP, UDP and HTTPS', 'Follow how data travels and stays private.')],
    routing: [
      to('lab:vpn-monitor', 'Routing and switching', 'Connect networks and choose where traffic goes.'),
      end('Cloud networks', 'Build a private network across cloud zones.', 'authn-vs-authz pipeline-security secrets-management container-security lab:web-security lab:terraform'),
    ],
    'network-portfolio': [
      to('lab:networking', 'Network troubleshooting', 'Find the broken link one check at a time.'),
      end('Linux and monitoring', 'Check the server and document your network.', 'kafka-consumer-lag lab:incident-response'),
    ],
  },
  'database-engineer': {
    schema: [
      to('lab:database', 'SQL and table design', 'Design tables, join them and find records quickly.'),
      end('Python basics', 'Use variables to describe one record.', 'control-flow-functions ' + codeMore),
    ],
    performance: [
      to('lab:database', 'Transactions and locks', 'Keep changes safe when two people save at once.'),
      end('Linux', 'Find files, set permissions and read database logs.', 'linux-resource-troubleshooting lab:linux-server'),
    ],
    recovery: [end('Replication and recovery', 'Keep copies of data and plan for a failure.', 'caching-cdns rate-limiting message-queues cloud-storage-types identity-access-management lab:terraform')],
  },
  mobile: {
    screen: [
      to('control-flow-functions', 'Coding basics', 'Use variables, decisions, loops and functions.', 'exceptions-error-handling classes-and-objects hashing'),
      to('http-methods-status-codes', 'How the web works', 'See how a phone asks a server for data.', 'rest-graphql-grpc'),
      end('Screens and app lifecycle', 'Build a screen and keep a draft when the app closes.'),
    ],
    data: [end('Remote data', 'Load data and handle a lost connection.', 'linked-list concurrency-threads')],
    test: [
      to('test-design-techniques', 'Test planning', 'Agree what the screen must do and choose your checks.', 'api-testing'),
      to('lab:ui-automation', 'App testing', 'Automate one user journey and keep it reliable.'),
      end('Git and release', 'Track your changes and record what you released.', gitMore),
    ],
  },
  'business-analyst': {
    discovery: [end('Requirements', 'Find out who needs a change and why.')],
    flows: [
      to('data-modelling-normalisation', 'Test scenarios and data', 'Check a rule against real business records.', 'sql-indexes-query-plans sql-transactions-acid lab:database data-quality-lineage data-lakes-warehouses'),
      to('load-balancing', 'How systems connect', 'Follow a customer request through the system.', 'caching-cdns replication-consistency'),
      to('control-flow-functions', 'Business rules in code', 'Read a simple rule the way a program does.'),
      end('Delayed updates and reports', 'Explain why a report can lag behind an order.'),
    ],
    handoff: [end('Testing and handoff', 'Show evidence that the change works.', 'rate-limiting')],
  },
  fde: {
    scope: [
      to('requirements-acceptance-criteria', 'Requirements', 'Agree on the problem and how you will measure success.'),
      to('git-commits-history', 'Git', 'Save versions of your work and see what changed.', gitMore),
      end('SQL', 'Look up the customer’s data.', 'sql-indexes-query-plans sql-transactions-acid lab:database'),
    ],
    integration: [
      to('rest-graphql-grpc', 'Web APIs', 'Compare the ways two systems can exchange data.'),
      to('api-testing', 'API testing', 'Decide what to check, then test a real request.'),
      to('lab:rest-orders', 'Reliable integrations', 'Receive updates and handle a failed connection.'),
      end('AI agents', 'Let a model use a customer’s tool safely.', 'model-context-protocol'),
    ],
    handoff: [
      to('async-programming', 'Python', 'Use variables, loops and functions, then wait for slow work.', 'exceptions-error-handling classes-and-objects concurrency-threads'),
      to('architecture-decisions', 'System design', 'Choose between designs and record why.'),
      to('linux-services-logs', 'Linux', 'Find files and read what a service reported.', 'linux-resource-troubleshooting lab:linux-server'),
      to('lab:incident-response', 'Docker and Kubernetes', 'Run the app, update it and recover from a bad release.', dockerMore),
      end('Review and handoff', 'Explain an outage and leave clear notes.', 'cloud-storage-types identity-access-management lab:terraform'),
    ],
  },
  'solutions-architect': {
    constraints: [
      to('regions-availability-zones', 'Requirements and availability', 'Find out what the system must survive.'),
      to('ha-disaster-recovery', 'Databases and recovery', 'Keep data correct and plan for an outage.'),
      end('Access control', 'Check who is asking and what they may do.', 'identity-access-management'),
    ],
    alternatives: [
      to('vpc-subnets-security-groups', 'Cloud networks', 'Plan addresses and decide which traffic to allow.', 'tcp-udp tls-https reverse-proxy-nat network-troubleshooting lab:networking'),
      to('lab:private-network', 'Terraform', 'Describe servers in files and review a change before making it.'),
      to('api-testing', 'API checks', 'Test how two parts of a design talk.', 'rest-graphql-grpc'),
      end('Reliable design', 'Compare how two designs handle a failure.', 'caching-cdns rate-limiting'),
    ],
    present: [
      to('async-programming', 'Coding basics', 'Read simple code and see how programs wait.'),
      to('cloud-cost-optimisation', 'System design and cost', 'Choose between designs and record why.'),
      to('linux-services-logs', 'Linux', 'Find files and read what a service reported.'),
      end('Kubernetes and operations', 'Explain how your design runs and recovers.'),
    ],
  },
  'etl-testing': {
    mapping: [
      to('lab:map-refunds', 'SQL and mapping rules', 'Write down how each field should move.', 'sql-transactions-acid'),
      end('Test design', 'Choose cases that would catch a wrong rule.', 'defect-lifecycle'),
    ],
    reconcile: [end('ETL testing', 'Compare source and target records and explain a mismatch.', 'data-lakes-warehouses batch-vs-stream')],
    rerun: [end('Reruns and query speed', 'Prove a daily job can run twice safely.', 'sql-locks-deadlocks sql-replication-sharding lab:database')],
  },
  aws: cloudRoute('objects', 'aws', 'AWS networks (VPC)', 'Amazon S3'),
  azure: cloudRoute('blob', 'azure', 'Azure virtual networks', 'Blob Storage'),
  'data-structures': {
    positions: [end('Arrays')], order: [end('Stacks, queues and linked lists')], lookup: [end('Hash tables and trees')],
    relationships: [end('Graphs and heaps')], triage: [end('Final project')],
  },
  algorithms: {
    search: [end('Searching')], sort: [end('Sorting')], reuse: [end('Sliding windows and recursion')],
    routes: [end('Graph search and dynamic programming')], audit: [end('Final project')],
  },
  'quantum-computing': {
    chance: [end('Qubits')], circuit: [end('Quantum gates')], pairs: [end('Entanglement')],
    noise: [end('Noise and error correction')], evidence: [end('Quantum algorithms and final project')],
  },
};
