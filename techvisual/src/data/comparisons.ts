/**
 * Technology comparisons at /compare/<id>. Neutral, criteria-based, with
 * "choose A when / choose B when" guidance. No sponsor influence.
 */
import type { Level } from './types';

export interface Comparison {
  id: string;
  title: string;
  summary: string;
  topic: string;
  level: Level;
  tags: string[];
  /** The two options compared, in table column order. */
  options: [string, string];
  intro: string[];
  rows: { criterion: string; a: string; b: string }[];
  chooseA: string[];
  chooseB: string[];
  /** Common misunderstandings. */
  myths: string[];
  /** Related lesson ids. */
  lessons: string[];
  references: { title: string; url: string }[];
}

export const COMPARISONS: readonly Comparison[] = [
  {
    id: 'containers-vs-virtual-machines',
    title: 'Containers vs virtual machines',
    summary: 'Both isolate workloads. Virtual machines virtualise hardware and run a full guest OS; containers share the host kernel and isolate processes.',
    topic: 'docker', level: 'beginner', tags: ['Docker', 'VM', 'hypervisor', 'isolation'],
    options: ['Containers', 'Virtual machines'],
    intro: ['A virtual machine runs a complete operating system on virtual hardware provided by a hypervisor. A container is a group of isolated processes on the host\'s kernel, packaged with its own filesystem.', 'They are often used together: containers usually run inside cloud virtual machines.'],
    rows: [
      { criterion: 'What is isolated', a: 'Processes, filesystem, network (kernel namespaces and cgroups)', b: 'A whole machine: virtual CPU, memory, disks and its own kernel' },
      { criterion: 'Start time', a: 'Usually under a second to a few seconds', b: 'Tens of seconds to minutes (boots an OS)' },
      { criterion: 'Size', a: 'Megabytes to a few hundred MB', b: 'Gigabytes' },
      { criterion: 'Kernel', a: 'Shared with the host', b: 'Own kernel; can run a different OS than the host' },
      { criterion: 'Isolation strength', a: 'Good, but a kernel vulnerability can affect all containers', b: 'Stronger boundary enforced by the hypervisor' },
      { criterion: 'Typical use', a: 'Packaging and running applications and microservices', b: 'Running whole servers, different operating systems, strong multi-tenant isolation' },
    ],
    chooseA: ['You want fast, repeatable deployments of applications.', 'You run many small services on shared hosts.', 'You use Kubernetes or another orchestrator.'],
    chooseB: ['You need a different operating system or kernel.', 'You need strong isolation between untrusted tenants.', 'You run legacy software that expects a full server.'],
    myths: ['"Containers are lightweight VMs." They do not have their own kernel; they are isolated processes.', '"Containers replace VMs." In the cloud, containers usually run on VMs.'],
    lessons: ['docker-image-vs-container'],
    references: [{ title: 'Docker docs: What is a container?', url: 'https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/' }],
  },
  {
    id: 'tcp-vs-udp',
    title: 'TCP vs UDP',
    summary: 'TCP gives reliable, ordered delivery over a connection; UDP sends independent datagrams with no delivery guarantees but less overhead.',
    topic: 'networking', level: 'beginner', tags: ['TCP', 'UDP', 'transport layer', 'QUIC'],
    options: ['TCP', 'UDP'],
    intro: ['Both are transport-layer protocols on top of IP. The difference is what they promise the application about delivery.'],
    rows: [
      { criterion: 'Connection', a: 'Connection set up with a three-way handshake', b: 'Connectionless: each datagram stands alone' },
      { criterion: 'Reliability', a: 'Lost segments are retransmitted', b: 'No retransmission; packets may be lost' },
      { criterion: 'Ordering', a: 'Data arrives in order', b: 'Datagrams may arrive out of order or duplicated' },
      { criterion: 'Flow and congestion control', a: 'Built in', b: 'None; the application must handle it if needed' },
      { criterion: 'Overhead and latency', a: 'Higher; one lost packet delays later data (head-of-line blocking)', b: 'Lower; no handshake for each message' },
      { criterion: 'Examples', a: 'HTTP/1.1 and HTTP/2, SSH, database connections', b: 'DNS queries, video calls, games, QUIC (HTTP/3)' },
    ],
    chooseA: ['Every byte must arrive, in order (files, web pages, APIs, databases).', 'You do not want to implement reliability yourself.'],
    chooseB: ['Late data is useless (live voice, video, games).', 'Messages are small and independent (DNS).', 'You build your own reliability on top, as QUIC does.'],
    myths: ['"UDP is unreliable, so it is bad." It is a deliberate trade-off; QUIC and HTTP/3 run on UDP.', '"TCP guarantees delivery." It guarantees in-order delivery or an error; the connection can still fail.'],
    lessons: ['open-a-website'],
    references: [{ title: 'RFC 9293: Transmission Control Protocol', url: 'https://www.rfc-editor.org/rfc/rfc9293' }, { title: 'RFC 768: User Datagram Protocol', url: 'https://www.rfc-editor.org/rfc/rfc768' }],
  },
  {
    id: 'sql-vs-nosql',
    title: 'SQL vs NoSQL databases',
    summary: 'Relational databases store tables with a schema and strong query power; NoSQL databases trade some of that for flexible models and easier horizontal scaling.',
    topic: 'databases', level: 'beginner', tags: ['PostgreSQL', 'MongoDB', 'DynamoDB', 'data modelling'],
    options: ['Relational (SQL)', 'NoSQL'],
    intro: ['"NoSQL" covers several models: document, key-value, wide-column and graph databases. The right choice depends on your data and access patterns more than on fashion.'],
    rows: [
      { criterion: 'Data model', a: 'Tables with rows and columns, relationships via keys', b: 'Documents, key-value pairs, wide columns or graphs' },
      { criterion: 'Schema', a: 'Defined and enforced by the database', b: 'Often flexible; enforced by the application or optional validation' },
      { criterion: 'Queries', a: 'SQL with joins, aggregations and ad-hoc queries', b: 'Usually optimised for known access patterns; joins limited or absent' },
      { criterion: 'Transactions', a: 'Multi-row ACID transactions are standard', b: 'Varies: many support transactions, often with limits' },
      { criterion: 'Scaling', a: 'Scale up first; read replicas and sharding for more', b: 'Many are designed to partition data across nodes' },
      { criterion: 'Examples', a: 'PostgreSQL, MySQL, SQL Server', b: 'MongoDB, DynamoDB, Cassandra, Redis, Neo4j' },
    ],
    chooseA: ['Data is relational and you need joins and ad-hoc reporting.', 'Correctness across multiple records matters (orders, payments, stock).', 'You are not sure yet: a relational database is a safe default.'],
    chooseB: ['Access patterns are simple and known (look up by key).', 'You need very high write throughput across many nodes.', 'Your data is naturally a document, graph or time series.'],
    myths: ['"NoSQL means no schema." The schema still exists, in your code.', '"SQL databases cannot scale." Large companies run huge relational systems; it needs design work.'],
    lessons: ['hashing'],
    references: [{ title: 'PostgreSQL documentation', url: 'https://www.postgresql.org/docs/' }],
  },
  {
    id: 'rest-vs-graphql',
    title: 'REST vs GraphQL',
    summary: 'REST exposes resources at URLs using HTTP methods; GraphQL exposes one endpoint where clients ask for exactly the fields they need.',
    topic: 'apis', level: 'intermediate', tags: ['REST', 'GraphQL', 'API design', 'HTTP'],
    options: ['REST', 'GraphQL'],
    intro: ['Both are ways to design an HTTP API. REST is an architectural style; GraphQL is a query language and runtime with a typed schema.'],
    rows: [
      { criterion: 'Endpoints', a: 'Many URLs, one per resource (/orders/42)', b: 'Usually one endpoint (/graphql)' },
      { criterion: 'Data fetched', a: 'Server decides the response shape; may over- or under-fetch', b: 'Client selects fields; related data in one request' },
      { criterion: 'Caching', a: 'Works naturally with HTTP caches (GET + URL)', b: 'Needs client or persisted-query caching' },
      { criterion: 'Errors', a: 'HTTP status codes', b: 'Often HTTP 200 with an errors array' },
      { criterion: 'Schema and types', a: 'Optional (e.g. OpenAPI)', b: 'Required, strongly typed and introspectable' },
      { criterion: 'Testing', a: 'Per endpoint and status code', b: 'Per query and resolver; watch query cost and depth' },
    ],
    chooseA: ['Simple resource APIs, public APIs, heavy HTTP caching.', 'Teams and tools already built around HTTP semantics.'],
    chooseB: ['Many clients (web, mobile) need different shapes of the same data.', 'Screens combine data from many resources.'],
    myths: ['"GraphQL replaces the backend." It is a layer in front of your services.', '"GraphQL is always faster." Badly designed resolvers cause many database calls (the N+1 problem).'],
    lessons: ['api-testing'],
    references: [{ title: 'GraphQL: Introduction', url: 'https://graphql.org/learn/' }, { title: 'OpenAPI Specification', url: 'https://spec.openapis.org/oas/latest.html' }],
  },
  {
    id: 'kafka-vs-rabbitmq',
    title: 'Kafka vs RabbitMQ',
    summary: 'Kafka is a distributed, replayable event log; RabbitMQ is a message broker that routes messages to queues and removes them once acknowledged.',
    topic: 'kafka', level: 'intermediate', tags: ['Kafka', 'RabbitMQ', 'messaging', 'event streaming'],
    options: ['Apache Kafka', 'RabbitMQ'],
    intro: ['Both move messages between services, but their core models differ: a log you read from versus queues that hand out work.'],
    rows: [
      { criterion: 'Model', a: 'Append-only log split into partitions', b: 'Exchanges route messages into queues' },
      { criterion: 'After consumption', a: 'Messages stay for the retention period; consumers track offsets', b: 'Messages are removed once acknowledged (classic queues)' },
      { criterion: 'Replay', a: 'Yes: reset offsets to reprocess history', b: 'Not by default (streams add log-like behaviour)' },
      { criterion: 'Ordering', a: 'Ordered within a partition', b: 'Ordered within a queue with a single consumer' },
      { criterion: 'Routing', a: 'By topic and partition key', b: 'Flexible routing: direct, topic, fanout, headers' },
      { criterion: 'Typical use', a: 'Event streaming, analytics pipelines, event sourcing, high throughput', b: 'Task queues, request/work distribution, complex routing' },
    ],
    chooseA: ['Several systems need to read the same events independently.', 'You need replay, high throughput and long retention.'],
    chooseB: ['You distribute jobs to workers and want per-message acknowledgement.', 'You need flexible routing rules or priorities.'],
    myths: ['"Kafka is just a faster RabbitMQ." The models differ; pick based on replay and routing needs.', '"Kafka delivers exactly once automatically." Consumers still need idempotent processing in most designs.'],
    lessons: ['stack-and-queue'],
    references: [{ title: 'Apache Kafka documentation', url: 'https://kafka.apache.org/documentation/' }, { title: 'RabbitMQ tutorials', url: 'https://www.rabbitmq.com/tutorials' }],
  },
  {
    id: 'terraform-vs-ansible',
    title: 'Terraform vs Ansible',
    summary: 'Terraform declares infrastructure and reconciles it using state; Ansible runs tasks over SSH to configure machines. Teams often use both.',
    topic: 'iac', level: 'intermediate', tags: ['Terraform', 'Ansible', 'IaC', 'configuration management'],
    options: ['Terraform', 'Ansible'],
    intro: ['Terraform is mainly for provisioning (networks, databases, clusters). Ansible is mainly for configuring what runs on servers. Their strengths overlap only partly.'],
    rows: [
      { criterion: 'Main job', a: 'Provision cloud and platform resources', b: 'Configure servers and deploy software' },
      { criterion: 'Style', a: 'Declarative (HCL): describe the desired end state', b: 'Procedural playbooks of tasks (modules are mostly idempotent)' },
      { criterion: 'State', a: 'Keeps a state file mapping config to real resources', b: 'No state file; inspects targets each run' },
      { criterion: 'Change preview', a: 'terraform plan shows exact changes', b: 'Check mode (--check) where modules support it' },
      { criterion: 'Agents', a: 'None; calls provider APIs', b: 'Agentless; connects over SSH or WinRM' },
    ],
    chooseA: ['Creating and changing cloud infrastructure.', 'You want a reviewed plan of changes before applying.'],
    chooseB: ['Installing packages, editing config files and restarting services on hosts.', 'Running operational procedures across many servers.'],
    myths: ['"Pick one." Many teams provision with Terraform and configure with Ansible or container images.', '"Terraform state is optional." Losing or corrupting state is a serious incident.'],
    lessons: ['terraform-plan-apply', 'ansible-config-management'],
    references: [{ title: 'Terraform documentation', url: 'https://developer.hashicorp.com/terraform/docs' }, { title: 'Ansible documentation', url: 'https://docs.ansible.com/' }],
  },
  {
    id: 'selenium-vs-playwright',
    title: 'Selenium vs Playwright',
    summary: 'Selenium WebDriver is the long-standing W3C standard for browser automation; Playwright is a newer framework with auto-waiting, isolation and tooling built in.',
    topic: 'testing', level: 'intermediate', tags: ['Selenium', 'Playwright', 'UI automation', 'SDET'],
    options: ['Selenium WebDriver', 'Playwright'],
    intro: ['Both automate real browsers for end-to-end tests. The choice usually depends on languages, existing frameworks and browser coverage needs.'],
    rows: [
      { criterion: 'Protocol', a: 'W3C WebDriver standard (with BiDi emerging)', b: 'Own protocol to browsers it controls' },
      { criterion: 'Languages', a: 'Java, Python, C#, JavaScript, Ruby and more', b: 'TypeScript/JavaScript, Python, Java, .NET' },
      { criterion: 'Waiting', a: 'Explicit waits written by the tester', b: 'Auto-waiting actions and retrying assertions' },
      { criterion: 'Test runner', a: 'Bring your own (JUnit, TestNG, pytest…)', b: 'Includes a runner for JS/TS with parallelism, traces and reports' },
      { criterion: 'Browsers', a: 'Chrome, Firefox, Edge, Safari via their drivers; Selenium Grid for scale', b: 'Chromium, Firefox and WebKit builds; branded Chrome and Edge' },
      { criterion: 'Ecosystem', a: 'Very large and mature; many existing suites', b: 'Growing fast; strong built-in tooling' },
    ],
    chooseA: ['A large existing Selenium suite or a Java-first team with established frameworks.', 'You need real Safari via safaridriver or a WebDriver-based cloud grid.'],
    chooseB: ['New projects wanting fast, stable tests with less wait code.', 'You value traces, network mocking and parallel runs out of the box.'],
    myths: ['"Playwright tests never flake." Shared test data and timing assumptions still cause flakiness.', '"Selenium is outdated." It is actively developed and widely used.'],
    lessons: ['api-testing'],
    references: [{ title: 'Selenium documentation', url: 'https://www.selenium.dev/documentation/' }, { title: 'Playwright documentation', url: 'https://playwright.dev/docs/intro' }],
  },
  {
    id: 'rag-vs-fine-tuning',
    title: 'RAG vs fine-tuning',
    summary: 'RAG gives a model relevant documents at question time; fine-tuning changes the model\'s weights with training examples. They solve different problems.',
    topic: 'ai', level: 'intermediate', tags: ['RAG', 'fine-tuning', 'LLM', 'knowledge'],
    options: ['Retrieval-augmented generation', 'Fine-tuning'],
    intro: ['A common mistake is to fine-tune a model to "teach it our documents". RAG is usually the better tool for knowledge; fine-tuning is better for behaviour and format.'],
    rows: [
      { criterion: 'What changes', a: 'The prompt: retrieved text is added at question time', b: 'The model weights, through training' },
      { criterion: 'Fresh knowledge', a: 'Update the index and answers change immediately', b: 'Needs retraining to learn new facts' },
      { criterion: 'Citations', a: 'Easy: show the retrieved sources', b: 'Hard: knowledge is not traceable to a document' },
      { criterion: 'Good for', a: 'Answering from private, changing documents', b: 'Consistent style, format, or a narrow task' },
      { criterion: 'Cost profile', a: 'Indexing and longer prompts per request', b: 'Training cost and data preparation up front' },
      { criterion: 'Main failure mode', a: 'Retrieving the wrong or stale chunks', b: 'Overfitting, forgetting, confident wrong facts' },
    ],
    chooseA: ['Answers must come from your current documents, with sources.', 'Content changes often.'],
    chooseB: ['You need a specific output style or format very reliably.', 'Prompting with examples is not enough for a narrow task.'],
    myths: ['"Fine-tuning is how you add knowledge." It is unreliable for facts; use retrieval.', '"RAG stops hallucinations." It reduces them when retrieval works; evaluate it.'],
    lessons: ['rag', 'how-llms-work'],
    references: [{ title: 'Lewis et al. (2020): Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', url: 'https://arxiv.org/abs/2005.11401' }],
  },
  {
    id: 'deployment-vs-statefulset',
    title: 'Kubernetes Deployment vs StatefulSet',
    summary: 'Deployments run interchangeable pods; StatefulSets give each pod a stable name and its own persistent storage, for databases and clustered systems.',
    topic: 'kubernetes', level: 'intermediate', tags: ['Kubernetes', 'Deployment', 'StatefulSet', 'storage'],
    options: ['Deployment', 'StatefulSet'],
    intro: ['Both keep a desired number of pods running. They differ in whether pods have an identity.'],
    rows: [
      { criterion: 'Pod names', a: 'Random suffix (web-7d9f-abcde)', b: 'Stable ordinal (db-0, db-1, db-2)' },
      { criterion: 'Storage', a: 'Usually shared or none; pods are interchangeable', b: 'volumeClaimTemplates give each pod its own volume, kept across restarts' },
      { criterion: 'Network identity', a: 'Reached through a Service; pods are anonymous', b: 'Headless Service gives each pod a stable DNS name' },
      { criterion: 'Rollout order', a: 'Rolling update in parallel (maxSurge, maxUnavailable)', b: 'Ordered by default, one pod at a time' },
      { criterion: 'Typical use', a: 'Stateless web apps and APIs', b: 'Databases, Kafka, ZooKeeper, Elasticsearch' },
    ],
    chooseA: ['Any pod can handle any request and holds no local data.'],
    chooseB: ['Each replica has its own data or a role in a cluster that peers address by name.'],
    myths: ['"StatefulSets make databases highly available." They give identity and storage; replication is still the database\'s job.', '"Use a StatefulSet for anything with a volume." Shared or no state fits a Deployment better.'],
    lessons: ['kubernetes-node-failure'],
    references: [{ title: 'Kubernetes: Deployments', url: 'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/' }, { title: 'Kubernetes: StatefulSets', url: 'https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/' }],
  },
  {
    id: 'monolith-vs-microservices',
    title: 'Monolith vs microservices',
    summary: 'A monolith is deployed as one unit; microservices split a system into independently deployable services. Microservices trade simplicity for team and scaling independence.',
    topic: 'system-design', level: 'intermediate', tags: ['architecture', 'microservices', 'monolith', 'trade-offs'],
    options: ['Monolith', 'Microservices'],
    intro: ['Neither is "modern" or "legacy". The right choice depends on team size, domain clarity and operational maturity.'],
    rows: [
      { criterion: 'Deployment', a: 'One artifact, deployed together', b: 'Many services, deployed independently' },
      { criterion: 'Calls between parts', a: 'In-process function calls', b: 'Network calls that can fail and add latency' },
      { criterion: 'Data', a: 'Usually one database; transactions are simple', b: 'Database per service; consistency across services needs design' },
      { criterion: 'Debugging', a: 'One process and one log stream', b: 'Needs distributed tracing, central logs and metrics' },
      { criterion: 'Scaling', a: 'Scale the whole application', b: 'Scale each service separately' },
      { criterion: 'Team fit', a: 'Small to medium teams', b: 'Many teams that need to ship independently' },
    ],
    chooseA: ['Small team, new product, domain still changing.', 'You lack mature CI/CD, observability and on-call practices.'],
    chooseB: ['Many teams blocked by one shared release.', 'Parts of the system have very different scaling or reliability needs.'],
    myths: ['"Microservices are automatically scalable." Poorly split services just move bottlenecks onto the network.', '"A monolith must be messy." A modular monolith keeps clear boundaries without network calls.'],
    lessons: ['load-balancing'],
    references: [{ title: 'Martin Fowler: Microservices', url: 'https://martinfowler.com/articles/microservices.html' }, { title: 'Martin Fowler: MonolithFirst', url: 'https://martinfowler.com/bliki/MonolithFirst.html' }],
  },
];

export const findComparison = (id: string | undefined) => COMPARISONS.find((c) => c.id === id);
export const comparisonPath = (id: string) => `/compare/${id}`;
