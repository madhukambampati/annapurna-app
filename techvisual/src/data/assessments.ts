/** Assessment definitions (light: used by search and the home page). The question bank is in assessmentBank.ts. */

export interface Assessment {
  id: string;
  title: string;
  summary: string;
  /** Career path this assessment supports, if any. */
  pathId?: string;
  topics: string[];
  /** Restrict a specialised assessment to questions from these published lessons. */
  lessonIds?: readonly string[];
  /** Filter to a question bank authored specifically for a lab. */
  labId?: string;
  /** Offer this lesson-based assessment after the linked practical lab. */
  practiceLab?: string;
  /** Questions per attempt (capped by the bank size). */
  count: number;
}

export const ASSESSMENTS: readonly Assessment[] = [
  { id: 'qa-automation', title: 'QA automation and API testing', summary: 'Testing, APIs, programming fundamentals and CI debugging, including flaky tests and test data.', pathId: 'qa-automation', topics: ['testing', 'apis', 'programming', 'cicd', 'git'], count: 15 },
  { id: 'devops', title: 'DevOps fundamentals', summary: 'Linux, networking, containers, Kubernetes, CI/CD, Git and infrastructure as code, with incident questions.', pathId: 'devops', topics: ['linux', 'networking', 'docker', 'kubernetes', 'cicd', 'iac', 'git'], count: 20 },
  { id: 'cloud', title: 'Cloud and infrastructure', summary: 'Cloud identity, networking, load balancing, containers, Kubernetes and databases in production.', pathId: 'cloud', topics: ['cloud', 'networking', 'system-design', 'docker', 'kubernetes', 'iac', 'databases'], count: 20 },
  { id: 'ai-engineering', title: 'AI engineering', summary: 'How LLMs work, RAG, agents and the production issues AI systems run into.', pathId: 'ai-engineer', topics: ['ai'], count: 15 },
  { id: 'inference-engineering', title: 'Inference engineering', summary: 'Prefill, decode, KV cache, GPU capacity, continuous batching and how to interpret a serving benchmark.', pathId: 'inference-engineering', topics: ['ai'], lessonIds: ['llm-inference-serving', 'attention-transformers'], count: 8 },
  { id: 'agentic-ai', title: 'Agentic AI', summary: 'LLMs, agents and tool calling, plus the API and security knowledge that safe agents depend on.', pathId: 'agentic-ai', topics: ['ai', 'apis', 'security'], count: 15 },
  { id: 'backend-data', title: 'Backend, databases and streaming', summary: 'Data structures, databases, Kafka and API behaviour under real-world failure.', pathId: 'backend', topics: ['programming', 'databases', 'kafka', 'apis', 'system-design'], count: 15 },
  { id: "qa-engineer", title: "Software QA fundamentals", summary: "Test design, defect management, APIs and basic SQL for manual and exploratory testers.", pathId: "qa-engineer", topics: ["testing", "apis", "databases"], count: 15 },
  { id: "ai-quality", title: "AI quality engineering", summary: "LLM behaviour, RAG, agents, evaluation and testing techniques for AI applications.", pathId: "ai-quality", topics: ["ai", "testing"], count: 15 },
  { id: "platform", title: "Platform engineering", summary: "Kubernetes, containers, CI/CD, infrastructure as code, GitOps and access control.", pathId: "platform", topics: ["kubernetes", "docker", "cicd", "iac", "security"], count: 20 },
  { id: "sre", title: "Site reliability engineering", summary: "Linux, networking, Kubernetes, system design and databases, with incident root-cause questions.", pathId: "sre", topics: ["linux", "networking", "kubernetes", "system-design", "databases"], count: 20 },
  { id: "ml-engineering", title: "ML engineering", summary: "Programming, data engineering, AI and deployment questions for production machine learning.", pathId: "ml-engineer", topics: ["ai", "data-engineering", "programming", "docker"], count: 15 },
  { id: "frontend", title: "Frontend development", summary: "Programming, HTTP and APIs, web security and UI testing for frontend developers.", pathId: "frontend", topics: ["programming", "apis", "security", "testing"], count: 15 },
  { id: "fullstack", title: "Full stack development", summary: "APIs, databases, programming, security, containers and CI/CD across the stack.", pathId: "fullstack", topics: ["apis", "databases", "programming", "security", "docker", "cicd"], count: 20 },
  { id: "data-engineering", title: "Data engineering", summary: "SQL and databases, pipelines, Kafka streaming and data quality.", pathId: "data-engineer", topics: ["data-engineering", "databases", "kafka"], count: 15 },
  { id: "data-analysis", title: "Data analysis", summary: "SQL, databases and data quality questions for analysts.", pathId: "data-analyst", topics: ["databases", "data-engineering"], count: 15 },
  { id: "security", title: "Security fundamentals", summary: "Security, networking, identity and container security questions.", pathId: "security", topics: ["security", "networking", "cloud", "docker"], count: 15 },
  { id: "networking", title: "Networking", summary: "IP addressing, TCP and UDP, DNS, TLS, proxies and network troubleshooting.", pathId: "network-engineer", topics: ["networking", "linux", "security"], count: 15 },
  { id: "databases", title: "Databases", summary: "SQL, indexes, transactions, locking, replication and database incidents.", pathId: "database-engineer", topics: ["databases"], count: 15 },
  { id: "mobile", title: "Mobile development", summary: "Programming, APIs, authentication, security and testing questions for app developers.", pathId: "mobile", topics: ["programming", "apis", "security", "testing"], count: 15 },
  { id: "business-analysis", title: "Business analysis", summary: "Testing, APIs and databases questions for technical business analysts.", pathId: "business-analyst", topics: ["testing", "apis", "databases"], count: 15 },
  { id: "forward-deployed", title: "Forward deployed engineering", summary: "APIs, AI, cloud and container questions for customer-facing engineers.", pathId: "fde", topics: ["apis", "ai", "cloud", "docker", "security"], count: 20 },
  { id: "solutions-architecture", title: "Solutions architecture", summary: "System design, cloud, networking, databases and security questions.", pathId: "solutions-architect", topics: ["system-design", "cloud", "networking", "databases", "security"], count: 20 },
  { id: 'etl-testing', title: 'ETL testing fundamentals', summary: 'Verify keys, units and safe retries in daily sales reports.', pathId: 'etl-testing', topics: ['data-engineering'], labId: 'etl-reconciliation', count: 15 },
  { id: 'aws', title: 'AWS object access', summary: 'Check EC2 role credentials, S3 actions and resource patterns.', pathId: 'aws', topics: ['cloud'], labId: 'aws-s3-access', count: 15 },
  { id: 'azure', title: 'Azure blob access', summary: 'Choose Azure data roles and review managed identity access at container scope.', pathId: 'azure', topics: ['cloud'], labId: 'azure-blob-access', count: 15 },
  { id: 'power-bi', title: "Power BI slicers and filter context", summary: "Answer 15 questions about DAX, the grain of sales data, slicers, relationship direction and report validation.", topics: ['data-engineering'], lessonIds: ['power-bi'], count: 15 },
  { id: 'spark', title: "Apache Spark partitions and slow tasks", summary: "Test your understanding of Spark transformations, task slots, driver memory, shuffles and partition skew in 15 questions.", topics: ['data-engineering'], lessonIds: ['spark'], count: 15 },
  { id: 'jenkins', title: "Jenkins pipelines and build evidence", summary: "Work through 15 Jenkins questions on agent selection, Pipeline syntax, test evidence and artifact retention.", topics: ['cicd'], lessonIds: ['jenkins'], count: 15 },
  { id: 'cypress', title: "Cypress queries and retryable assertions", summary: "Check your understanding of Cypress query retries, action boundaries, test fixtures and receipt assertions in 15 questions.", topics: ['testing'], lessonIds: ['cypress'], count: 15 },
  { id: 'selenium', title: "Selenium WebDriver and explicit waits", summary: "Practise 15 Selenium WebDriver decisions about waiting, stale elements, browser state and reliable locators.", topics: ['testing'], lessonIds: ['selenium'], count: 15 },
  { id: 'data-structures', title: 'Data Structures', summary: 'Choose storage and retrieval rules for queues, maps, linked records, search trees, graphs and heaps.', pathId: 'data-structures', topics: ['data-structures', 'programming'], lessonIds: ['array-operations', 'stack-and-queue', 'linked-list', 'hashing', 'binary-search-trees', 'graph-representations', 'priority-heaps'], practiceLab: 'structure-workbench', count: 15 },
  { id: 'algorithms', title: 'Algorithms', summary: 'Estimate search effort, compare sorting strategies and solve route and optimisation problems.', pathId: 'algorithms', topics: ['algorithms'], practiceLab: 'algorithm-race', count: 15 },
  { id: 'quantum-computing', title: 'Quantum Computing', summary: 'Interpret circuit measurements, interference, paired outcomes, noise and the limits of quantum algorithms.', pathId: 'quantum-computing', topics: ['quantum-computing'], practiceLab: 'quantum-circuits', count: 15 },
  { id: 'mixed', title: 'Mixed technical check', summary: 'A random mix from every topic. A quick way to find your weak areas.', topics: [], count: 20 },
];

export const findAssessment = (id: string | undefined) => ASSESSMENTS.find((a) => a.id === id);
export const assessmentPath = (id: string) => `/assessments/${id}`;
