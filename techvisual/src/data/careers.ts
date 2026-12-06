/**
 * Career paths. Every path has a roadmap built from the shared skill graph
 * (src/data/skills.ts). `focus` paths have full guidance written; the others
 * show their roadmap and are clearly labelled as early drafts. Whether a skill
 * has learning material is derived from the skill graph, never claimed here.
 */

export interface CareerPath {
  id: string;
  title: string;
  summary: string;
  /** Focus paths are the first to be completed (owner brief §5). */
  focus: boolean;
  intro: string[];
  whoFor: string;
  dayToDay: string[];
  foundations: string[];
  beginner: string[];
  intermediate: string[];
  advanced: string[];
  tools: string[];
  completion: string[];
  portfolio: string[];
  /** Related path ids, for "where this can lead". */
  related: string[];
}

type Draft = Omit<CareerPath, 'focus' | 'intro' | 'dayToDay' | 'completion' | 'portfolio'> & Partial<Pick<CareerPath, 'intro' | 'dayToDay' | 'completion' | 'portfolio'>>;

const draft = (d: Draft): CareerPath => ({
  focus: false,
  intro: d.intro ?? [d.summary],
  dayToDay: d.dayToDay ?? [],
  completion: d.completion ?? [],
  portfolio: d.portfolio ?? [],
  ...d,
});

export const CAREER_PATHS: readonly CareerPath[] = [
  {
    id: 'qa-automation',
    title: 'QA Automation Engineer / SDET',
    summary: 'Design tests, automate them at the API and UI level, run them in CI and decide whether a release is safe.',
    focus: true,
    intro: [
      'A QA automation engineer (often called an SDET, Software Development Engineer in Test) makes sure software works before customers use it. They design what to test, write code that tests it automatically, and keep those tests fast and reliable as the product changes.',
      'Companies hire SDETs because manual testing alone cannot keep up with teams that release every day. A good automation suite catches regressions within minutes of a code change and gives the team confidence to ship.',
      'You do not need a computer science degree to start. You need to understand how web applications and APIs work, how to think about what can go wrong, and enough programming to write clean, maintainable test code.',
    ],
    whoFor: 'Manual testers moving to automation, graduates who like finding problems, and developers who enjoy quality engineering.',
    dayToDay: [
      'Read user stories and turn acceptance criteria into test scenarios.',
      'Write and maintain API tests and end-to-end UI tests.',
      'Investigate failing and flaky tests in the CI pipeline.',
      'Report defects with clear steps, evidence and impact.',
      'Give a release recommendation based on test results and known risks.',
    ],
    foundations: ['computer-basics', 'programming-basics', 'testing-fundamentals'],
    beginner: ['http-apis', 'api-testing', 'git-basics', 'requirements-analysis', 'sql-basics'],
    intermediate: ['ui-automation', 'automation-frameworks', 'ci-cd', 'performance-testing', 'accessibility'],
    advanced: ['flaky-tests', 'containers', 'ai-evaluation', 'observability'],
    tools: ['Playwright', 'Selenium WebDriver', 'Cypress', 'Postman', 'REST Assured', 'TestNG / JUnit', 'Cucumber', 'JMeter or k6', 'Git', 'GitHub Actions or Jenkins'],
    completion: [
      'Finish every published lesson and quiz in the beginner and intermediate stages with at least 80%.',
      'Solve the testing troubleshooting scenarios (flaky test, locator failure, API automation failure, test data collision).',
      'Complete the virtual workplace QA assignment and submit a test summary.',
      'Build the API testing and Playwright framework projects and publish them on GitHub.',
      'Pass the QA Automation assessment with 70% or more.',
    ],
    portfolio: [
      'A public API test suite with positive and negative cases, a README and a CI badge.',
      'A Playwright framework using page objects, fixtures, test data builders and HTML reports.',
      'A sample defect report and test summary written for a demo application.',
      'A short write-up of a flaky test you diagnosed and how you fixed it.',
    ],
    related: ['qa-engineer', 'ai-quality', 'devops'],
  },
  {
    id: 'devops',
    title: 'DevOps Engineer',
    summary: 'Automate how software is built, tested, deployed and run, with containers, CI/CD, infrastructure as code and monitoring.',
    focus: true,
    intro: [
      'A DevOps engineer shortens the path from a developer\'s commit to a running, healthy production system. They build pipelines that test and release software automatically, package applications in containers, run them on platforms such as Kubernetes, and make sure the team can see and fix problems quickly.',
      'The role exists because manual deployments are slow and risky. Automation, small frequent releases and good monitoring let teams ship more often with fewer outages.',
      'Start with Linux, networking and Git: almost every DevOps task touches them. Then learn containers, CI/CD and one cloud provider well before moving to Kubernetes and infrastructure as code.',
    ],
    whoFor: 'System administrators, support engineers, developers and testers who enjoy automation and keeping systems running.',
    dayToDay: [
      'Build and fix CI/CD pipelines.',
      'Write Dockerfiles and Kubernetes manifests or Helm charts.',
      'Manage infrastructure with Terraform and review infrastructure changes.',
      'Set up dashboards and alerts, and respond to incidents.',
      'Improve build times, release safety and cloud costs.',
    ],
    foundations: ['computer-basics', 'linux-basics', 'networking-core', 'git-basics'],
    beginner: ['programming-basics', 'containers', 'load-balancing', 'cloud-fundamentals'],
    intermediate: ['ci-cd', 'kubernetes-core', 'iac', 'observability', 'security-basics'],
    advanced: ['kubernetes-operations', 'incident-response', 'cloud-networking', 'system-design-basics'],
    tools: ['Linux & Bash', 'Git', 'Docker', 'Kubernetes & Helm', 'GitHub Actions / GitLab CI / Jenkins', 'Terraform', 'Ansible', 'Prometheus & Grafana', 'Argo CD', 'AWS / Azure / Google Cloud'],
    completion: [
      'Finish every published lesson and quiz in the beginner and intermediate stages with at least 80%.',
      'Complete every task in the Kubernetes cluster lab.',
      'Solve the Kubernetes and CI/CD troubleshooting scenarios.',
      'Build the Dockerised web application and Kubernetes deployment projects.',
      'Pass the DevOps assessment with 70% or more.',
    ],
    portfolio: [
      'A repository with a Dockerfile, a CI pipeline that tests and builds an image, and Kubernetes manifests.',
      'A Terraform configuration for a small, free-tier-friendly environment, with a README explaining state and cost.',
      'A runbook and postmortem for an incident you reproduced in a lab.',
    ],
    related: ['cloud', 'sre', 'platform'],
  },
  {
    id: 'cloud',
    title: 'Cloud Engineer',
    summary: 'Design, build and secure systems on AWS, Azure or Google Cloud: networks, compute, storage, identity and cost.',
    focus: true,
    intro: [
      'A cloud engineer builds and runs systems on a public cloud. They choose the right services, design networks and permissions, automate infrastructure and keep systems available and affordable.',
      'Cloud skills transfer between providers: a virtual network, a load balancer or an IAM role works on the same principles on AWS, Azure and Google Cloud, even though names and details differ. TechVisual teaches the principle first and points out provider differences.',
      'You can learn most cloud concepts without spending money. TechVisual never asks you to create paid resources; where a project needs a real account, it says so and suggests free-tier or local alternatives.',
    ],
    whoFor: 'System administrators, network engineers, developers and DevOps learners who want to specialise in cloud platforms.',
    dayToDay: [
      'Design virtual networks, subnets and security rules.',
      'Set up identity and access with least privilege.',
      'Provision infrastructure with Terraform or provider templates.',
      'Plan high availability, backups and disaster recovery.',
      'Review cloud bills and remove waste.',
    ],
    foundations: ['computer-basics', 'linux-basics', 'networking-core'],
    beginner: ['cloud-fundamentals', 'security-basics', 'load-balancing', 'containers'],
    intermediate: ['cloud-networking', 'identity-access', 'iac', 'observability', 'sql-basics'],
    advanced: ['cloud-architecture', 'kubernetes-core', 'system-design-basics', 'incident-response'],
    tools: ['AWS, Azure or Google Cloud console and CLI', 'Terraform', 'Docker', 'Kubernetes (EKS, AKS, GKE)', 'CloudWatch / Azure Monitor / Cloud Monitoring', 'IAM policy tools', 'Cost explorer tools'],
    completion: [
      'Finish every published lesson and quiz in the beginner and intermediate stages with at least 80%.',
      'Solve the networking, DNS and infrastructure troubleshooting scenarios.',
      'Build the Terraform infrastructure design project (plan only is fine; no paid resources required).',
      'Pass the Cloud assessment with 70% or more.',
    ],
    portfolio: [
      'An architecture diagram and written design for a highly available web application, with cost estimates.',
      'A Terraform module with variables, outputs and documentation.',
      'A least-privilege IAM policy with an explanation of each permission.',
    ],
    related: ['devops', 'solutions-architect', 'platform'],
  },
  {
    id: 'ai-engineer',
    title: 'AI Engineer',
    summary: 'Build applications on large language models: prompting, RAG, tool calling, evaluation and production operations.',
    focus: true,
    intro: [
      'An AI engineer builds products on top of large language models (LLMs). They do not usually train models from scratch; they design prompts, connect models to company data with retrieval-augmented generation (RAG), give models tools, and measure whether the results are good enough to ship.',
      'The hard part is not calling a model API. It is making answers grounded, safe, fast and affordable, and proving it with evaluations, because a model can sound confident while being wrong.',
      'Start with how LLMs actually generate text. Then learn RAG and agents, and spend real time on evaluation and security: they separate demos from production systems.',
    ],
    whoFor: 'Software developers, data engineers and testers who want to build reliable LLM applications.',
    dayToDay: [
      'Design prompts and structured outputs for product features.',
      'Build RAG pipelines: chunking, embeddings, retrieval and citations.',
      'Give agents tools with clear schemas, limits and approvals.',
      'Build evaluation sets and track quality, latency and cost.',
      'Defend against prompt injection and data leakage.',
    ],
    foundations: ['computer-basics', 'programming-basics', 'http-apis'],
    beginner: ['llm-fundamentals', 'prompting', 'data-structures', 'sql-basics'],
    intermediate: ['rag', 'ai-agents', 'backend-services', 'testing-fundamentals'],
    advanced: ['ai-evaluation', 'ai-security', 'ai-production', 'observability'],
    tools: ['Python or TypeScript', 'An LLM provider SDK or local models (Ollama, llama.cpp)', 'Vector databases (pgvector, Qdrant, Chroma)', 'Embedding models', 'Evaluation frameworks', 'Model Context Protocol (MCP)', 'Docker'],
    completion: [
      'Finish every published AI lesson and quiz with at least 80%.',
      'Solve the AI troubleshooting scenarios (RAG retrieval failure, hallucination, tool-call failure, prompt injection).',
      'Build the RAG application and AI evaluation projects using a local model or a free tier.',
      'Pass the AI Engineering assessment with 70% or more.',
    ],
    portfolio: [
      'A RAG application with citations, a "don\'t know" path and an evaluation report.',
      'An agent with two tools, a step limit, logging and human approval for a risky action.',
      'An evaluation suite with retrieval recall and faithfulness metrics tracked over versions.',
    ],
    related: ['agentic-ai', 'ai-quality', 'ml-engineer'],
  },
  {
    id: 'agentic-ai',
    title: 'Agentic AI Engineer',
    summary: 'Design AI agents that plan, call tools, use memory and coordinate with other agents, safely and observably.',
    focus: true,
    intro: [
      'An agentic AI engineer builds systems where a language model works towards a goal over many steps: it plans, calls tools, reads results and decides what to do next. Some systems use several agents that hand work to each other.',
      'Agents can do far more than a single prompt, but they also fail in new ways: runaway loops, wrong tools, hijacking by injected text and rising costs. This path focuses on building agents that stay within limits and can be traced and tested.',
    ],
    whoFor: 'Developers and AI engineers who want to specialise in tool-using, multi-step AI systems.',
    dayToDay: [
      'Define tools with precise schemas and least privilege.',
      'Build the orchestration loop with step limits, budgets and approvals.',
      'Connect agents to systems through APIs or the Model Context Protocol.',
      'Trace agent runs and build scenario tests for agent behaviour.',
    ],
    foundations: ['computer-basics', 'programming-basics', 'http-apis'],
    beginner: ['llm-fundamentals', 'prompting'],
    intermediate: ['ai-agents', 'rag', 'backend-services', 'api-security'],
    advanced: ['ai-security', 'ai-evaluation', 'microservices', 'ai-production'],
    tools: ['Python or TypeScript', 'Tool/function calling APIs', 'Model Context Protocol', 'Workflow orchestration', 'Tracing and logging tools', 'Local models for testing'],
    completion: [
      'Finish the LLM, RAG and agent loop lessons and quizzes with at least 80%.',
      'Solve the agent tool-call failure and prompt injection scenarios.',
      'Build the AI agent application project with guardrails and traces.',
      'Pass the AI Engineering assessment with 70% or more.',
    ],
    portfolio: [
      'An agent that completes a multi-step task with logged traces, a step limit and an approval gate.',
      'A test suite of agent scenarios, including tool errors and injected instructions.',
    ],
    related: ['ai-engineer', 'ai-quality', 'fde'],
  },
  draft({ id: 'qa-engineer', title: 'Software QA Engineer', summary: 'Plan and run tests, find and report defects, and judge release readiness, with or without automation.', whoFor: 'Beginners entering IT, detail-oriented career switchers and support staff.', foundations: ['computer-basics', 'testing-fundamentals'], beginner: ['requirements-analysis', 'http-apis', 'api-testing', 'sql-basics'], intermediate: ['accessibility', 'performance-testing', 'git-basics'], advanced: ['ui-automation'], tools: ['Jira or similar', 'Postman', 'Browser developer tools', 'SQL client', 'TestRail or spreadsheets'], related: ['qa-automation', 'business-analyst'] }),
  draft({ id: 'ai-quality', title: 'AI Quality Engineer', summary: 'Test LLM, RAG and agent applications: evaluation sets, hallucination checks, injection testing and responsible AI.', whoFor: 'Testers and SDETs moving into AI products.', foundations: ['testing-fundamentals', 'programming-basics'], beginner: ['llm-fundamentals', 'api-testing'], intermediate: ['rag', 'ai-agents', 'automation-frameworks'], advanced: ['ai-evaluation', 'ai-security'], tools: ['Python or TypeScript', 'Evaluation frameworks', 'Playwright', 'Local models'], related: ['qa-automation', 'ai-engineer'] }),
  draft({ id: 'platform', title: 'Platform Engineer', summary: 'Build the internal platform developers deploy on: Kubernetes, golden paths, self-service infrastructure and guardrails.', whoFor: 'DevOps and cloud engineers who like building tools for other engineers.', foundations: ['linux-basics', 'networking-core', 'git-basics'], beginner: ['containers', 'cloud-fundamentals'], intermediate: ['kubernetes-core', 'ci-cd', 'iac'], advanced: ['kubernetes-operations', 'observability', 'identity-access'], tools: ['Kubernetes', 'Helm', 'Terraform', 'Argo CD', 'Backstage'], related: ['devops', 'sre'] }),
  draft({ id: 'sre', title: 'Site Reliability Engineer', summary: 'Keep production reliable with SLOs, monitoring, automation, capacity planning and incident response.', whoFor: 'Operations, DevOps and backend engineers who enjoy debugging production.', foundations: ['linux-basics', 'networking-core', 'programming-basics'], beginner: ['load-balancing', 'containers', 'observability'], intermediate: ['kubernetes-core', 'system-design-basics', 'database-performance'], advanced: ['incident-response', 'kubernetes-operations', 'cloud-architecture'], tools: ['Prometheus', 'Grafana', 'OpenTelemetry', 'Kubernetes', 'PagerDuty-style alerting'], related: ['devops', 'platform'] }),
  draft({ id: 'ml-engineer', title: 'Machine Learning Engineer', summary: 'Train, deploy and monitor machine learning models in production.', whoFor: 'Developers and data scientists who want to put models into production.', foundations: ['programming-basics', 'data-structures', 'sql-basics'], beginner: ['data-analysis', 'ml-fundamentals'], intermediate: ['deep-learning', 'data-pipelines', 'containers'], advanced: ['mlops', 'llm-fundamentals', 'observability'], tools: ['Python', 'scikit-learn', 'PyTorch', 'MLflow', 'Docker'], related: ['ai-engineer', 'data-engineer'] }),
  draft({ id: 'frontend', title: 'Frontend Developer', summary: 'Build fast, accessible user interfaces for the web.', whoFor: 'Beginners who like visual, interactive work.', foundations: ['computer-basics', 'programming-basics'], beginner: ['web-frontend', 'git-basics', 'http-apis'], intermediate: ['frontend-frameworks', 'accessibility', 'ui-automation'], advanced: ['system-design-basics', 'performance-testing'], tools: ['HTML/CSS/JavaScript', 'TypeScript', 'React', 'Vite', 'Playwright'], related: ['fullstack', 'mobile'] }),
  draft({ id: 'backend', title: 'Backend Developer', summary: 'Build APIs, business logic and data storage behind applications.', whoFor: 'Developers who like data, logic and systems.', foundations: ['computer-basics', 'programming-basics', 'data-structures'], beginner: ['http-apis', 'sql-basics', 'git-basics'], intermediate: ['backend-services', 'api-security', 'containers', 'data-modelling'], advanced: ['microservices', 'database-performance', 'kafka-streaming', 'system-design-basics'], tools: ['Java, Python, Go or Node.js', 'PostgreSQL', 'Redis', 'Docker', 'Kafka'], related: ['fullstack', 'devops'] }),
  draft({ id: 'fullstack', title: 'Full Stack Developer', summary: 'Build complete features across frontend, backend, database and deployment.', whoFor: 'Developers who want to own features end to end.', foundations: ['computer-basics', 'programming-basics'], beginner: ['web-frontend', 'http-apis', 'sql-basics', 'git-basics'], intermediate: ['frontend-frameworks', 'backend-services', 'containers'], advanced: ['system-design-basics', 'ci-cd', 'api-security'], tools: ['TypeScript', 'React', 'Node.js or Python', 'PostgreSQL', 'Docker'], related: ['frontend', 'backend'] }),
  draft({ id: 'data-engineer', title: 'Data Engineer', summary: 'Build pipelines that move, clean and model data for analytics and machine learning.', whoFor: 'SQL-minded developers and analysts who like building systems.', foundations: ['programming-basics', 'sql-basics'], beginner: ['data-analysis', 'data-modelling'], intermediate: ['data-pipelines', 'kafka-streaming', 'cloud-fundamentals'], advanced: ['database-performance', 'observability', 'iac'], tools: ['SQL', 'Python', 'Apache Spark', 'Apache Airflow', 'Kafka', 'dbt', 'Parquet / Iceberg'], related: ['data-analyst', 'ml-engineer'] }),
  draft({ id: 'data-analyst', title: 'Data Analyst', summary: 'Turn data into answers with SQL, spreadsheets, statistics and dashboards.', whoFor: 'Beginners from business, finance or science backgrounds.', foundations: ['computer-basics'], beginner: ['sql-basics', 'data-analysis'], intermediate: ['data-modelling', 'programming-basics'], advanced: ['data-pipelines', 'ml-fundamentals'], tools: ['SQL', 'Spreadsheets', 'Python (pandas)', 'Power BI or similar'], related: ['data-engineer', 'business-analyst'] }),
  draft({ id: 'security', title: 'Cybersecurity Engineer', summary: 'Protect systems with secure design, identity, monitoring and incident response.', whoFor: 'IT and networking professionals with a protective mindset.', foundations: ['computer-basics', 'linux-basics', 'networking-core'], beginner: ['security-basics', 'http-apis'], intermediate: ['identity-access', 'appsec', 'cloud-networking'], advanced: ['threat-detection', 'incident-response', 'ai-security'], tools: ['Linux', 'Wireshark', 'Burp Suite (in labs you own)', 'SIEM tools', 'Cloud security tools'], related: ['network-engineer', 'cloud'] }),
  draft({ id: 'network-engineer', title: 'Network Engineer', summary: 'Design and operate networks: routing, switching, firewalls, VPNs and troubleshooting.', whoFor: 'Hardware and support staff and anyone curious how data moves.', foundations: ['computer-basics', 'linux-basics'], beginner: ['networking-core'], intermediate: ['network-engineering', 'security-basics'], advanced: ['cloud-networking', 'observability'], tools: ['Cisco/Juniper CLIs', 'Wireshark', 'tcpdump', 'dig, ping, traceroute'], related: ['security', 'cloud'] }),
  draft({ id: 'database-engineer', title: 'Database Engineer', summary: 'Design, tune and operate databases for performance and reliability.', whoFor: 'Developers and analysts who enjoy data and performance work.', foundations: ['programming-basics', 'sql-basics'], beginner: ['data-modelling'], intermediate: ['database-performance', 'linux-basics'], advanced: ['system-design-basics', 'cloud-fundamentals'], tools: ['PostgreSQL', 'MySQL', 'SQL Server', 'MongoDB', 'Redis'], related: ['backend', 'data-engineer'] }),
  draft({ id: 'mobile', title: 'Mobile Application Developer', summary: 'Build apps for Android and iOS.', whoFor: 'Developers who want to build products people carry every day.', foundations: ['programming-basics', 'data-structures'], beginner: ['http-apis', 'git-basics'], intermediate: ['mobile-dev', 'accessibility'], advanced: ['backend-services', 'ui-automation'], tools: ['Kotlin', 'Swift', 'Flutter or React Native', 'Android Studio / Xcode'], related: ['frontend', 'fullstack'] }),
  draft({ id: 'business-analyst', title: 'Business Analyst', summary: 'Bridge business needs and technology: requirements, processes, data and acceptance criteria.', whoFor: 'Career switchers from business roles and testers who like requirements work.', foundations: ['computer-basics'], beginner: ['requirements-analysis', 'sql-basics'], intermediate: ['data-analysis', 'testing-fundamentals'], advanced: ['system-design-basics'], tools: ['Jira or similar', 'BPMN / process diagrams', 'SQL', 'Spreadsheets'], related: ['qa-engineer', 'data-analyst'] }),
  draft({ id: 'fde', title: 'Forward Deployed Engineer', summary: 'Work directly with customers to integrate and adapt a product in their environment.', whoFor: 'Engineers who enjoy both coding and customer conversations.', foundations: ['programming-basics', 'http-apis', 'sql-basics'], beginner: ['linux-basics', 'git-basics'], intermediate: ['backend-services', 'containers', 'cloud-fundamentals'], advanced: ['customer-integration', 'incident-response', 'ai-agents'], tools: ['Python or TypeScript', 'SQL', 'Docker', 'Cloud CLIs'], related: ['solutions-architect', 'ai-engineer'] }),
  draft({ id: 'solutions-architect', title: 'Solutions Architect', summary: 'Design end-to-end systems that meet business requirements, budgets and risk limits.', whoFor: 'Experienced engineers moving into design and customer-facing roles.', foundations: ['computer-basics', 'networking-core'], beginner: ['cloud-fundamentals', 'load-balancing'], intermediate: ['system-design-basics', 'cloud-networking', 'identity-access'], advanced: ['architecture-tradeoffs', 'cloud-architecture', 'microservices'], tools: ['Architecture diagrams', 'Cloud pricing calculators', 'Decision records'], related: ['cloud', 'fde'] }),
];

export const findPath = (id: string | undefined) => CAREER_PATHS.find((p) => p.id === id);

export const pathSkills = (p: CareerPath) => [...p.foundations, ...p.beginner, ...p.intermediate, ...p.advanced];
