/**
 * Career paths. Every path has a roadmap built from the shared skill graph
 * (src/data/skills.ts). `focus` paths have full guidance written; a path
 * without it would be labelled as an early draft. Whether a skill has learning
 * material is derived from the skill graph, never claimed here.
 */

export interface CareerPath {
  id: string;
  title: string;
  summary: string;
  /** True when the path has full guidance written (intro, week, completion, portfolio). */
  focus: boolean;
  /** Subject-based learning paths share the roadmap and local progress UI. */
  course?: boolean;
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

/** The owner's priority paths (brief §5), featured on the home page. */
export const FEATURED_PATH_IDS: readonly string[] = [
  'data-scientist', 'ai-engineer', 'qa-automation', 'devops', 'cloud', 'qa-engineer', 'agentic-ai', 'network-engineer', 'inference-engineering',
];

export const CAREER_PATHS: readonly CareerPath[] = [
  {
    id: 'qa-engineer', title: 'Software QA Engineer', summary: 'Plan and run tests, find and report defects, and judge release readiness, with or without automation.', whoFor: 'Beginners entering IT, detail-oriented career switchers and support staff.', foundations: ['computer-basics', 'requirements-analysis', 'testing-fundamentals'], beginner: ['http-apis', 'api-testing', 'sql-basics'], intermediate: ['accessibility', 'git-basics'], advanced: ['performance-testing'], tools: ['Jira or similar', 'Postman', 'Browser developer tools', 'SQL client', 'TestRail or spreadsheets'], related: ['qa-automation', 'business-analyst'],
    focus: true,
    intro: ["A software QA engineer makes sure a product does what users need before it ships. They study requirements, design test cases that cover normal use and edge cases, run exploratory testing, report defects clearly and give an honest view of release risk.", "Automation helps, but many teams still need people who think like users and ask awkward questions early. Good QA engineers find gaps in requirements before code is written, which is far cheaper than finding them in production.", "Start with testing fundamentals and how web applications and APIs work. Learn to read requirements critically, write clear defect reports, query a database and test APIs with a tool like Postman. Automation can come later."],
    dayToDay: ["Review user stories and acceptance criteria, and raise questions before development starts.", "Design test cases with techniques such as boundary values and decision tables.", "Run exploratory and regression testing on web and API features.", "Log defects with steps, evidence, severity and priority, and retest fixes.", "Report test progress and release risks to the team."],
    completion: ["Finish every published lesson and quiz in the foundations, beginner and intermediate stages with at least 80%.", "Solve the testing and API troubleshooting scenarios (test data collision, expired token, CORS error).", "Complete the virtual workplace test plan assignment.", "Complete the checkout browser project checklist, including the seeded quantity defect.", "Pass the Software QA fundamentals assessment with 70% or more."],
    portfolio: ["A test plan and set of test cases for a demo application, using boundary values and decision tables.", "Three defect reports with screenshots, logs and impact. Include a manual checkout test and the retest result.", "A Postman collection with positive and negative API tests and a short test summary report."],
  },
  {
    id: 'qa-automation',
    title: 'QA Automation Engineer / SDET',
    summary: 'Build on manual QA, then automate API and UI checks, run them in CI, and report release risk.',
    focus: true,
    intro: [
      'A QA automation engineer (often called an SDET, Software Development Engineer in Test) makes sure software works before customers use it. They design what to test, write code that tests it automatically, and keep those tests fast and reliable as the product changes.',
      'Companies hire SDETs because manual testing alone cannot keep up with teams that release every day. A good automation suite catches regressions within minutes of a code change and gives the team confidence to ship.',
      'Start with the manual testing foundation on the Software QA Engineer roadmap. Once you can design and run tests, write reproducible bug reports, and explain release risk, learn the programming and API skills that turn those checks into code.',
    ],
    whoFor: 'Manual testers moving to automation, graduates who like finding problems, and developers who enjoy quality engineering.',
    dayToDay: [
      'Read user stories and turn acceptance criteria into test scenarios.',
      'Write and maintain API tests and end-to-end UI tests.',
      'Investigate failing and flaky tests in the CI pipeline.',
      'Report defects with clear steps, evidence and impact.',
      'Give a release recommendation based on test results and known risks.',
    ],
    foundations: ['computer-basics', 'requirements-analysis', 'testing-fundamentals'],
    beginner: ['programming-basics', 'http-apis', 'api-testing', 'git-basics', 'sql-basics'],
    intermediate: ['ui-automation', 'selenium', 'cypress', 'automation-frameworks', 'ci-cd', 'jenkins', 'performance-testing', 'accessibility'],
    advanced: ['flaky-tests', 'containers', 'ai-evaluation', 'observability'],
    tools: ['Playwright', 'Selenium WebDriver', 'Cypress', 'Postman', 'REST Assured', 'TestNG / JUnit', 'Cucumber', 'JMeter or k6', 'Git', 'GitHub Actions or Jenkins'],
    completion: [
      'Complete the Software QA Engineer roadmap.',
      'Finish every published lesson and quiz in the beginner and intermediate stages with at least 80%.',
      'Solve the flaky test and test data collision scenarios.',
      'Complete the discount code test plan and the flaky test review in the virtual workplace.',
      'Complete the API test automation framework and UI end-to-end suite projects.',
      'Pass the QA automation and API testing assessment with 70% or more.',
    ],
    portfolio: [
      'A public API test suite with positive and negative cases, a README and a CI badge.',
      'A Playwright framework using page objects, fixtures, test data builders and HTML reports.',
      'A sample defect report and release summary with manual test cases and actual results. Include locator and API failure examples in your GitHub projects.',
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
    intermediate: ['ci-cd', 'jenkins', 'kubernetes-core', 'iac', 'observability', 'security-basics'],
    advanced: ['kubernetes-operations', 'incident-response', 'cloud-networking', 'system-design-basics'],
    tools: ['Linux & Bash', 'Git', 'Docker', 'Kubernetes & Helm', 'GitHub Actions / GitLab CI / Jenkins', 'Terraform', 'Ansible', 'Prometheus & Grafana', 'Argo CD', 'AWS / Azure / Google Cloud'],
    completion: [
      'Finish every published lesson and quiz in the beginner and intermediate stages with at least 80%.',
      'Complete every task in the Kubernetes cluster lab.',
      'Solve the Kubernetes and CI/CD troubleshooting scenarios.',
      'Complete the containerised CI/CD pipeline and Kubernetes deployment projects.',
      'Pass the DevOps fundamentals assessment with 70% or more.',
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
      'Pass the Cloud and infrastructure assessment with 70% or more.',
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
      'If you are new to coding, start with Python, then learn how machine learning is evaluated and call a model through an API. Work up to document retrieval, a bounded agent, and a portfolio project you can test and explain.',
    ],
    whoFor: 'Freshers and career switchers starting with Python, as well as developers and testers who want to build reliable LLM applications.',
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
      'Solve the wrong RAG answers, agent loop and truncated output scenarios.',
      'Complete the RAG assistant project and the AI evaluation lab.',
      'Pass the AI engineering assessment with 70% or more.',
    ],
    portfolio: [
      'A RAG application with citations, a "don\'t know" path and an evaluation report.',
      'An agent with two tools, a step limit, logging and human approval for a risky action.',
      'An evaluation suite with retrieval recall and faithfulness metrics tracked over versions. Include cases for hallucinations, tool failures and prompt injection.',
    ],
    related: ['agentic-ai', 'ai-quality', 'ml-engineer', 'inference-engineering'],
  },
  {
    id: 'inference-engineering',
    title: 'Inference Engineering',
    summary: 'Serve LLMs and measure how batching, quantization and GPU memory affect latency, throughput and reliability.',
    focus: true,
    intro: [
      'Inference engineers make trained models usable as reliable services. They decide how to serve a model, fit it in device memory and handle many requests with clear latency, error and quality targets.',
      'Start with Python, HTTP and the token-generation basics. Then trace a request through prefill and decode and compare settings on a repeatable workload. The required practice runs entirely in your browser. A local model server is optional.',
    ],
    whoFor: 'Learners who can write a small script and read an HTTP response, including AI, ML and platform engineers specialising in model serving.',
    dayToDay: [
      'Measure warm and cold serving behaviour with short and long prompts.',
      'Tune batching and context limits against latency, throughput and memory.',
      'Investigate startup failures, saturated queues and rejected requests.',
      'Document benchmark fixtures, evaluation results, and rollback thresholds for a model change.',
    ],
    foundations: ['programming-basics', 'http-apis', 'linux-basics'],
    beginner: ['llm-fundamentals', 'containers'],
    intermediate: ['inference-serving', 'performance-testing'],
    advanced: ['inference-performance', 'observability'],
    tools: ['Python', 'Ollama (optional local runtime)', 'vLLM (optional compatible hardware)', 'Prometheus-style metrics', 'Docker'],
    completion: [
      'Finish the inference serving lesson on the serving timeline and memory capacity.',
      'Complete all four tasks in the Inference serving benchmark lab.',
      'Complete the inference serving benchmark and capacity report project.',
      'Pass the Inference engineering assessment with at least 75%.',
    ],
    portfolio: [
      'A reproducible benchmark with p95 first-token latency, output throughput, rejection rate and memory for two configurations. Document the workload, quality caveats and a rollback rule.',
      'A short incident write-up distinguishing model startup failure, queue overload and slow decoding.',
    ],
    related: ['ai-engineer', 'ml-engineer', 'platform'],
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
      'Solve the agent loop incident and complete the AI evaluation lab.',
      'Build the AI agent application project with guardrails and traces.',
      'Pass the Agentic AI assessment with 70% or more.',
    ],
    portfolio: [
      'An agent that completes a multi-step task with logged traces, a step limit and an approval gate.',
      'A test suite of agent scenarios, including tool errors and injected instructions.',
    ],
    related: ['ai-engineer', 'ai-quality', 'fde'],
  },
  {
    id: 'ai-quality', title: 'AI Quality Engineer', summary: 'Test LLM, RAG and agent applications: evaluation sets, hallucination checks, injection testing and responsible AI.', whoFor: 'Testers and SDETs moving into AI products.', foundations: ['testing-fundamentals', 'programming-basics'], beginner: ['llm-fundamentals', 'api-testing'], intermediate: ['rag', 'ai-agents', 'automation-frameworks'], advanced: ['ai-evaluation', 'ai-security'], tools: ['Python or TypeScript', 'Evaluation frameworks', 'Playwright', 'Local models'], related: ['qa-automation', 'ai-engineer'],
    focus: true,
    intro: ["An AI quality engineer tests applications built on large language models, retrieval and agents. Their results are not deterministic, so classic pass-or-fail assertions are not enough: you need evaluation sets, scoring rubrics and checks for hallucinations, unsafe output and prompt injection.", "Teams shipping AI features need people who can measure quality, catch regressions when prompts or models change, and show that the system behaves safely. This is one of the fastest-growing testing specialities.", "Build on solid testing skills first. Then learn how LLMs, RAG and agents work, how to design evaluation datasets, how to use LLM-as-judge carefully, and how to automate evaluations in CI."],
    dayToDay: ["Build and maintain evaluation datasets with expected behaviours.", "Run automated evaluations when prompts, models or retrieval change.", "Test for hallucinations, unsafe content and prompt injection.", "Review traces of agent runs to find failure patterns.", "Report quality metrics and risks to product and engineering teams."],
    completion: ["Finish every published lesson and quiz in the beginner and intermediate stages with at least 80%.", "Complete every task in the AI evaluation lab.", "Solve the AI troubleshooting scenarios (wrong RAG answers, agent loop, truncated output).", "Complete the virtual workplace RAG quality complaint ticket.", "Pass the AI quality engineering assessment with 70% or more."],
    portfolio: ["An evaluation suite for a small RAG application with a labelled dataset, metrics and a CI job.", "A prompt-injection test set and a short report of what passed and failed.", "A write-up comparing two prompts or models with evidence, not opinions."],
  },
  {
    id: 'platform', title: 'Platform Engineer', summary: 'Build the internal platform developers deploy on: Kubernetes, golden paths, self-service infrastructure and guardrails.', whoFor: 'DevOps and cloud engineers who like building tools for other engineers.', foundations: ['linux-basics', 'networking-core', 'git-basics'], beginner: ['containers', 'cloud-fundamentals'], intermediate: ['kubernetes-core', 'ci-cd', 'iac'], advanced: ['kubernetes-operations', 'observability', 'identity-access'], tools: ['Kubernetes', 'Helm', 'Terraform', 'Argo CD', 'Backstage'], related: ['devops', 'sre'],
    focus: true,
    intro: ["A platform engineer builds the internal platform that other engineers use to build, deploy and run software. Instead of every team solving Kubernetes, pipelines and cloud access on their own, the platform team offers paved roads: templates, self-service tools and guardrails.", "The goal is developer productivity with safety. A good platform makes the right way the easy way, so teams ship faster while security, cost and reliability rules are applied automatically.", "You need strong DevOps foundations: Linux, networking, containers, CI/CD, Kubernetes and infrastructure as code. Then add product thinking: treat other engineers as your customers and measure whether the platform helps them."],
    dayToDay: ["Maintain Kubernetes clusters and shared services such as ingress, certificates and secrets.", "Build golden-path templates for new services, pipelines and infrastructure.", "Write policies and guardrails (RBAC, network policies, admission rules).", "Automate environment creation with Terraform and GitOps.", "Gather feedback from developer teams and improve the developer experience."],
    completion: ["Finish every published lesson and quiz in the beginner and intermediate stages with at least 80%.", "Complete every task in the Kubernetes cluster lab.", "Solve the Kubernetes, Terraform state lock and missing pipeline secret incidents.", "Build the Kubernetes deployment and Terraform cloud network projects.", "Complete the Docker and Terraform labs.", "Pass the Platform engineering assessment with 70% or more."],
    portfolio: ["A service template repository with a Dockerfile, CI pipeline, Helm chart and documentation.", "A GitOps setup with Argo CD managing two environments.", "A short platform design document explaining guardrails and self-service flows."],
  },
  {
    id: 'sre', title: 'Site Reliability Engineer', summary: 'Keep production reliable with SLOs, monitoring, automation, capacity planning and incident response.', whoFor: 'Operations, DevOps and backend engineers who enjoy debugging production.', foundations: ['linux-basics', 'networking-core', 'programming-basics'], beginner: ['load-balancing', 'containers', 'observability'], intermediate: ['kubernetes-core', 'system-design-basics', 'database-performance'], advanced: ['incident-response', 'kubernetes-operations', 'cloud-architecture'], tools: ['Prometheus', 'Grafana', 'OpenTelemetry', 'Kubernetes', 'PagerDuty-style alerting'], related: ['devops', 'platform'],
    focus: true,
    intro: ["A site reliability engineer keeps production systems reliable, fast and efficient using software engineering. SREs define service level objectives, build monitoring and alerting that catch real user problems, automate repetitive operations work and lead incident response.", "Reliability is a feature: outages cost money and trust. SRE balances reliability with release speed through error budgets, so teams know when to slow down and fix things.", "Start with Linux, networking and programming, then learn observability, load balancing, Kubernetes and system design. Practise troubleshooting: most SRE interviews include a live debugging scenario."],
    dayToDay: ["Define and track SLOs and error budgets with product teams.", "Build dashboards and alerts based on user-facing symptoms.", "Join on-call rotations and lead incident response.", "Write blameless postmortems and follow up on actions.", "Automate toil and improve capacity planning."],
    completion: ["Finish every published lesson and quiz in the beginner and intermediate stages with at least 80%.", "Solve every Linux, networking and Kubernetes troubleshooting scenario.", "Complete the Kubernetes cluster and networking labs.", "Complete the on-call disk alert workplace ticket.", "Build the observability stack project.", "Complete the incident response and Linux server labs.", "Pass the Site reliability engineering assessment with 70% or more."],
    portfolio: ["An observability stack (Prometheus, Grafana, OpenTelemetry) for a sample service with SLO dashboards and alerts.", "Two postmortems for incidents you reproduced in a lab, with timelines and actions.", "A runbook for a common alert with diagnostic commands and decision points."],
  },
  {
    id: 'ml-engineer', title: 'Machine Learning Engineer', summary: 'Train, deploy and monitor machine learning models in production.', whoFor: 'Developers and data scientists who want to put models into production.', foundations: ['programming-basics', 'data-structures', 'sql-basics'], beginner: ['data-analysis', 'ml-fundamentals'], intermediate: ['deep-learning', 'data-pipelines', 'containers'], advanced: ['mlops', 'llm-fundamentals', 'observability'], tools: ['Python', 'scikit-learn', 'PyTorch', 'MLflow', 'Docker'], related: ['ai-engineer', 'data-engineer', 'inference-engineering'],
    focus: true,
    intro: ["A machine learning engineer takes models from experiments to reliable production systems. They prepare data, train and evaluate models, package them for serving, and monitor them for drift and degraded accuracy once real users depend on them.", "Many models never reach production because notebooks are not services. ML engineers bridge data science and software engineering: reproducible training, versioned data and models, automated pipelines and observability.", "Start with programming, data structures and SQL, then learn data analysis and ML fundamentals. Add containers, data pipelines and MLOps practices, and understand LLMs, which are now part of most ML roles."],
    dayToDay: ["Prepare and validate training data with pipelines.", "Train, tune and evaluate models against baselines.", "Package models as services or batch jobs and deploy them.", "Monitor accuracy, latency and data drift in production.", "Automate retraining and track experiments and model versions."],
    completion: ["Finish every published lesson and quiz in the beginner and intermediate stages with at least 80%.", "Complete the AI evaluation lab.", "Build the event pipeline project and the RAG assistant project.", "Complete the machine learning lab.", "Pass the ML engineering assessment with 70% or more."],
    portfolio: ["An end-to-end project: data pipeline, trained model, evaluation report and a served prediction API in Docker.", "An experiment-tracking log comparing at least three model variants with a clear choice.", "A monitoring dashboard or report showing drift detection on sample data."],
  },
  {
    id: 'frontend', title: 'Frontend Developer', summary: 'Build fast, accessible user interfaces for the web.', whoFor: 'Beginners who like visual, interactive work.', foundations: ['computer-basics', 'programming-basics'], beginner: ['web-frontend', 'git-basics', 'http-apis'], intermediate: ['frontend-frameworks', 'accessibility', 'ui-automation'], advanced: ['system-design-basics', 'performance-testing'], tools: ['HTML/CSS/JavaScript', 'TypeScript', 'React', 'Vite', 'Playwright'], related: ['fullstack', 'mobile'],
    focus: true,
    intro: ["A frontend developer builds the part of an application people see and use in the browser: layouts, interactions, forms and data loading. They care about speed, accessibility and working well on every screen size.", "The frontend is where users judge a product. Slow pages, broken forms or inaccessible controls lose customers and can break the law in many countries. Frontend developers turn designs into fast, reliable and inclusive interfaces.", "Start with HTML, CSS and JavaScript fundamentals and how the web works (HTTP, browsers, APIs). Then learn a framework such as React, TypeScript, accessibility and testing."],
    dayToDay: ["Build UI components from designs with HTML, CSS and a framework such as React.", "Connect pages to APIs and handle loading and error states.", "Make interfaces accessible and responsive.", "Write component and end-to-end tests.", "Profile and improve page performance."],
    completion: ["Finish every published lesson and quiz in the beginner and intermediate stages with at least 80%.", "Solve the CORS and API troubleshooting scenarios.", "Build the UI end-to-end test suite project.", "Complete the Git and UI test automation labs.", "Pass the Frontend development assessment with 70% or more."],
    portfolio: ["A responsive web application built with a framework, calling a public API, with loading and error states.", "An accessibility audit of your own app with fixes (keyboard, labels, contrast).", "A Playwright test suite for the main user journeys running in CI."],
  },
  {
    id: 'backend', title: 'Backend Developer', summary: 'Build APIs, business logic and data storage behind applications.', whoFor: 'Developers who like data, logic and systems.', foundations: ['computer-basics', 'programming-basics', 'data-structures'], beginner: ['http-apis', 'sql-basics', 'git-basics'], intermediate: ['backend-services', 'api-security', 'containers', 'data-modelling'], advanced: ['microservices', 'database-performance', 'kafka-streaming', 'system-design-basics'], tools: ['Java, Python, Go or Node.js', 'PostgreSQL', 'Redis', 'Docker', 'Kafka'], related: ['fullstack', 'devops'],
    focus: true,
    intro: ["A backend developer builds the services behind applications: APIs, business logic, data storage, background jobs and integrations. They make systems correct, secure and fast under real traffic.", "Many apps use a backend to share data across devices. Others store data locally and can work entirely offline. Backend developers design APIs that are easy to use, data models that stay consistent, and services that keep working when dependencies fail.", "Start with a programming language, data structures, HTTP and SQL. Then learn API design and security, data modelling, containers, messaging with Kafka, and system design for scale."],
    dayToDay: ["Design and implement REST or gRPC APIs.", "Model data and write efficient queries and migrations.", "Handle authentication, authorisation and input validation.", "Integrate with queues, caches and third-party services.", "Investigate production issues using logs, metrics and traces."],
    completion: ["Finish every published lesson and quiz in the beginner and intermediate stages with at least 80%.", "Complete the database and Kafka labs.", "Solve the database and API troubleshooting scenarios.", "Build the SQL performance report and event pipeline projects.", "Pass the Backend, databases and streaming assessment with 70% or more."],
    portfolio: ["A REST API with authentication, validation, tests and an OpenAPI description, running in Docker.", "A query performance report showing an index improvement with before and after plans.", "An event-driven feature using a queue or Kafka with idempotent consumers."],
  },
  {
    id: 'fullstack', title: 'Full Stack Developer', summary: 'Build complete features across frontend, backend, database and deployment.', whoFor: 'Developers who want to own features end to end.', foundations: ['computer-basics', 'programming-basics'], beginner: ['web-frontend', 'http-apis', 'sql-basics', 'git-basics'], intermediate: ['frontend-frameworks', 'backend-services', 'containers'], advanced: ['system-design-basics', 'ci-cd', 'api-security'], tools: ['TypeScript', 'React', 'Node.js or Python', 'PostgreSQL', 'Docker'], related: ['frontend', 'backend'],
    focus: true,
    intro: ["A full stack developer builds complete features: the user interface, the API behind it, the database and the deployment. They can follow a feature from idea to production and fix problems at any layer.", "Small teams and startups especially value people who can deliver end to end, and larger teams value full stack developers who understand how their part affects the rest.", "Learn one frontend stack and one backend stack well rather than many superficially: for example React with TypeScript, Node.js or Python, and PostgreSQL. Then add containers, CI/CD and API security."],
    dayToDay: ["Build features across UI, API and database.", "Write migrations and keep frontend and backend contracts in sync.", "Write unit, integration and end-to-end tests.", "Deploy through CI/CD and monitor releases.", "Debug issues that cross layers, such as slow pages caused by slow queries."],
    completion: ["Finish every published lesson and quiz in the beginner and intermediate stages with at least 80%.", "Solve the API, CORS and database troubleshooting scenarios.", "Build the CI/CD container pipeline and UI end-to-end suite projects.", "Complete the Git and Docker labs.", "Pass the Full stack development assessment with 70% or more."],
    portfolio: ["A deployed full stack application with authentication, a database and CI/CD.", "Automated tests at unit, API and end-to-end levels with a short testing strategy.", "A write-up of one cross-layer bug you found and fixed."],
  },
  {
    id: 'data-engineer', title: 'Data Engineer', summary: 'Build pipelines that move, clean and model data for analytics and machine learning.', whoFor: 'SQL-minded developers and analysts who like building systems.', foundations: ['programming-basics', 'sql-basics'], beginner: ['data-analysis', 'data-modelling'], intermediate: ['data-pipelines', 'spark', 'kafka-streaming', 'cloud-fundamentals'], advanced: ['database-performance', 'observability', 'iac'], tools: ['SQL', 'Python', 'Apache Spark', 'Apache Airflow', 'Kafka', 'dbt', 'Parquet / Iceberg'], related: ['data-analyst', 'ml-engineer'],
    focus: true,
    intro: ["A data engineer builds the pipelines and platforms that move data from applications into places where it can be analysed and used for machine learning. They ingest, clean, model and serve data reliably, on schedule and at scale.", "Analysts and data scientists can only be as good as the data they receive. Data engineers make that data trustworthy: tested, documented, fresh and affordable to query.", "Start with SQL and Python, then learn data modelling, ETL and ELT, batch and stream processing, Kafka, and a cloud warehouse or lakehouse. Data quality and lineage separate good pipelines from fragile ones."],
    dayToDay: ["Build and schedule ingestion and transformation pipelines.", "Model data into fact and dimension tables for analytics.", "Write data tests and monitor freshness and volume.", "Tune slow queries and control warehouse costs.", "Work with analysts and data scientists on what data they need."],
    completion: ["Finish every published lesson and quiz in the beginner and intermediate stages with at least 80%.", "Complete the Kafka and database labs.", "Build the event pipeline and SQL performance report projects.", "Complete the Kafka lag capacity workplace ticket.", "Complete the Terraform lab.", "Pass the Data engineering assessment with 70% or more."],
    portfolio: ["An ELT pipeline that loads raw data, transforms it with dbt or SQL and has data tests.", "A streaming pipeline from Kafka to a table with event-time windows.", "A short data model diagram and documentation for a small analytics domain."],
  },
  {
    id: 'data-scientist', title: 'Data Scientist', focus: true,
    summary: 'Learn data science from scratch. Use Python, SQL and statistics to predict customer churn and test a checkout change.',
    whoFor: 'First-time coders, analysts and career switchers who want to answer business questions with data.',
    intro: [
      'A data scientist uses records to make predictions and test ideas. Imagine a shop that introduces a shorter checkout. More orders come in, but more people visited too. Did the change actually help?',
      'Follow the same shop from individual orders to a controlled experiment. Along the way, learn why predicting who may cancel and finding out what prevents a cancellation are two different questions.',
    ],
    dayToDay: [
      'Agree with a product manager on what counts as a completed order. Check that the records include customers who left without buying.',
      'Compare a prediction with real outcomes on separate data. Explain which mistakes are most costly.',
      'Present an experiment result, its uncertainty and a recommendation to release a change or investigate further.',
    ],
    foundations: ['python-for-data', 'querying-orders'],
    beginner: ['sample-statistics', 'prepare-tables'],
    intermediate: ['sales-visualisation', 'churn-prediction'],
    advanced: ['experiment-design', 'decision-report'],
    tools: ['Python', 'SQL', 'pandas', 'NumPy', 'Statistics', 'Machine learning', 'A/B testing'],
    related: ['data-analyst', 'data-engineer', 'ml-engineer'],
    completion: [
      'Finish the eight lessons in the roadmap with at least 80% on each quiz.',
      'Complete the sales analysis and checkout experiment labs.',
      'Complete the checkout decision project with a reproducible comparison.',
      'Score at least 70% on the Data Scientist assessment.',
    ],
    portfolio: [
      'Show the original and cleaned totals, a labelled chart and the reasoning behind one decision. Label the records as simulated.',
      'Include a one-page checkout recommendation. Show the rates, uncertainty, payment checks and what would reverse your decision.',
    ],
  },
  {
    id: 'data-analyst', title: 'Data Analyst', summary: 'Turn data into answers with SQL, spreadsheets, statistics and dashboards.', whoFor: 'Beginners from business, finance or science backgrounds.', foundations: ['computer-basics'], beginner: ['sql-basics', 'data-analysis'], intermediate: ['data-modelling', 'programming-basics', 'power-bi'], advanced: ['data-pipelines', 'ml-fundamentals'], tools: ['SQL', 'Spreadsheets', 'Python (pandas)', 'Power BI or similar'], related: ['data-engineer', 'business-analyst'],
    focus: true,
    intro: ["A data analyst turns raw data into answers that help people make decisions. They write SQL, clean and combine data, calculate metrics, build charts and dashboards, and explain what the numbers mean and what they do not.", "Almost every organisation has more data than insight. Analysts who can ask the right question, check data quality and communicate clearly are valued in every industry.", "Start with SQL and spreadsheets, then learn data cleaning, basic statistics and a visualisation tool. Python with pandas, data modelling and an understanding of pipelines help you grow into senior roles."],
    dayToDay: ["Write SQL to answer business questions.", "Clean and validate data before analysing it.", "Build and maintain dashboards and reports.", "Define metrics clearly with stakeholders.", "Present findings and recommendations."],
    completion: ["Finish every published lesson and quiz in the beginner and intermediate stages with at least 80%.", "Complete the database lab.", "Build the SQL performance report project.", "Complete the machine learning lab.", "Pass the Data analysis assessment with 70% or more."],
    portfolio: ["An analysis of a public dataset with SQL queries, charts and a one-page summary of findings.", "A dashboard with clearly defined metrics and data-quality notes.", "A notebook showing data cleaning steps and their effect on results."],
  },
  {
    id: 'security', title: 'Cybersecurity Engineer', summary: 'Protect systems with secure design, identity, monitoring and incident response.', whoFor: 'IT and networking professionals with a protective mindset.', foundations: ['computer-basics', 'linux-basics', 'networking-core'], beginner: ['security-basics', 'http-apis'], intermediate: ['identity-access', 'appsec', 'cloud-networking'], advanced: ['threat-detection', 'incident-response', 'ai-security'], tools: ['Linux', 'Wireshark', 'Burp Suite (in labs you own)', 'SIEM tools', 'Cloud security tools'], related: ['network-engineer', 'cloud'],
    focus: true,
    intro: ["A cybersecurity engineer protects systems, data and people from attack. Depending on the team, the work covers secure design reviews, identity and access, cloud security, application security testing, detection engineering and incident response.", "Every company is now a target, and regulations require basic security controls. Security engineers who understand how systems are actually built can reduce risk without blocking delivery.", "Start with Linux, networking and how the web works. Learn security fundamentals, identity and access, application security and cloud networking, then specialise in areas such as detection, incident response or AI security. Practise only on systems you own or are authorised to test."],
    dayToDay: ["Review designs and code for security risks.", "Manage identity, access and secrets policies.", "Triage vulnerability scanner findings with engineering teams.", "Write detection rules and investigate alerts.", "Respond to security incidents and run tabletop exercises."],
    completion: ["Finish every published lesson and quiz in the beginner and intermediate stages with at least 80%.", "Solve the TLS, access-denied and networking troubleshooting scenarios.", "Complete the IAM request workplace ticket.", "Complete the web security and incident response labs.", "Pass the Security fundamentals assessment with 70% or more."],
    portfolio: ["A threat model for a small web application with risks and mitigations.", "Write-ups of vulnerabilities you found and fixed in an intentionally vulnerable practice app.", "A secure CI/CD example with OIDC, secret scanning, SBOMs and signed images."],
  },
  {
    id: 'network-engineer', title: 'Network Engineer', summary: 'Design and operate networks: routing, switching, firewalls, VPNs and troubleshooting.', whoFor: 'Hardware and support staff and anyone curious how data moves.', foundations: ['computer-basics', 'linux-basics'], beginner: ['networking-core'], intermediate: ['network-engineering', 'security-basics'], advanced: ['cloud-networking', 'observability'], tools: ['Cisco/Juniper CLIs', 'Wireshark', 'tcpdump', 'dig, ping, traceroute'], related: ['security', 'cloud'],
    focus: true,
    intro: ["A network engineer designs, builds and troubleshoots the networks that connect users, data centres and clouds: addressing, routing, switching, firewalls, VPNs, DNS and load balancing.", "When \"the network is down\", everything is down. Network engineers keep connectivity fast and secure, and they are increasingly expected to automate and to understand cloud networking.", "Start with how data moves: IP addressing and subnets, TCP and UDP, DNS and HTTP. Learn Linux networking tools, routing and switching concepts, then cloud networking and security."],
    dayToDay: ["Plan IP addressing and subnets.", "Configure and troubleshoot routers, switches and firewalls.", "Manage VPNs and connections to cloud networks.", "Investigate latency, packet loss and DNS issues.", "Automate configuration and monitor network health."],
    completion: ["Finish every published lesson and quiz in the beginner and intermediate stages with at least 80%.", "Complete every task in the networking lab.", "Solve every networking troubleshooting scenario.", "Complete the Linux server lab.", "Pass the Networking assessment with 70% or more."],
    portfolio: ["A subnet plan for a small company with VLANs or cloud subnets and security rules.", "A troubleshooting guide using ping, traceroute, dig and tcpdump with real captures.", "A small automation script that validates network configuration."],
  },
  {
    id: 'database-engineer', title: 'Database Engineer', summary: 'Design, tune and operate databases for performance and reliability.', whoFor: 'Developers and analysts who enjoy data and performance work.', foundations: ['programming-basics', 'sql-basics'], beginner: ['data-modelling'], intermediate: ['database-performance', 'linux-basics'], advanced: ['system-design-basics', 'cloud-fundamentals'], tools: ['PostgreSQL', 'MySQL', 'SQL Server', 'MongoDB', 'Redis'], related: ['backend', 'data-engineer'],
    focus: true,
    intro: ["A database engineer designs, tunes and operates databases so applications stay fast, correct and available. They work on data models, indexes and query plans, transactions and locking, replication, backups and upgrades.", "Slow or failing databases take down whole products. Database engineers prevent that with good design, careful capacity planning and tested recovery.", "Start with SQL and data modelling, then learn indexes and query plans, transactions and isolation, locking, replication and sharding, and how to operate databases on Linux and in the cloud."],
    dayToDay: ["Review schemas and migrations for correctness and performance.", "Analyse slow queries and add or change indexes.", "Monitor replication, connections, storage and locks.", "Plan and test backups, restores and failovers.", "Support upgrades and capacity planning."],
    completion: ["Finish every published lesson and quiz in the beginner and intermediate stages with at least 80%.", "Complete every task in the database lab.", "Solve every database troubleshooting scenario.", "Build the SQL performance report project.", "Complete the Linux server and Terraform labs.", "Pass the Databases assessment with 70% or more."],
    portfolio: ["A schema design for a small domain with constraints, indexes and a short rationale.", "A performance report with EXPLAIN plans before and after tuning.", "A tested backup and restore runbook with measured recovery time."],
  },
  {
    id: 'mobile', title: 'Mobile Application Developer', summary: 'Build apps for Android and iOS.', whoFor: 'Developers who want to build products people carry every day.', foundations: ['programming-basics', 'data-structures'], beginner: ['http-apis', 'git-basics'], intermediate: ['mobile-dev', 'accessibility'], advanced: ['backend-services', 'ui-automation'], tools: ['Kotlin', 'Swift', 'Flutter or React Native', 'Android Studio / Xcode'], related: ['frontend', 'fullstack'],
    focus: true,
    intro: ["A mobile developer builds apps for phones and tablets, natively for iOS and Android or with cross-platform frameworks. They design screens, handle offline data and device features, talk to APIs, and ship releases through the app stores.", "Phones are the main computer for billions of people. Mobile developers who build fast, accessible and reliable apps that work on poor networks reach users that desktop software never will.", "Start with programming fundamentals and one platform (Swift for iOS, Kotlin for Android, or a cross-platform framework). Then learn APIs and authentication, local storage, testing, accessibility, and CI/CD for app releases."],
    dayToDay: ["Build screens and features from designs.", "Integrate APIs and handle offline and slow networks.", "Write unit and UI tests and fix crashes from reports.", "Check accessibility with screen readers and large text.", "Prepare and ship releases through the app stores."],
    completion: ["Finish every published lesson and quiz in the beginner and intermediate stages with at least 80%.", "Solve the expired-token and CORS troubleshooting scenarios.", "Build the API test framework project against the API your app uses.", "Complete the Git and UI test automation labs.", "Pass the Mobile development assessment with 70% or more."],
    portfolio: ["A published or installable app with a clear README, screenshots and tests.", "An offline-first feature that syncs when the network returns.", "An accessibility review of your app with fixes made."],
  },
  {
    id: 'business-analyst', title: 'Business Analyst', summary: 'Bridge business needs and technology: requirements, processes, data and acceptance criteria.', whoFor: 'Career switchers from business roles and testers who like requirements work.', foundations: ['computer-basics'], beginner: ['requirements-analysis', 'sql-basics'], intermediate: ['data-analysis', 'testing-fundamentals'], advanced: ['system-design-basics'], tools: ['Jira or similar', 'BPMN / process diagrams', 'SQL', 'Spreadsheets'], related: ['qa-engineer', 'data-analyst'],
    focus: true,
    intro: ["A technical business analyst connects what the business needs with what engineering builds. They discover problems, write clear requirements and acceptance criteria, map processes and data, and help teams make good trade-offs.", "Many failed projects built the wrong thing well. Analysts reduce that waste by making sure everyone understands the problem, the rules and how success will be measured before code is written.", "Start with requirements analysis, user stories and acceptance criteria. Learn enough about APIs, databases, SQL and testing to talk precisely with engineers and to check data yourself."],
    dayToDay: ["Run discovery sessions with users and stakeholders.", "Write user stories with clear acceptance criteria.", "Map current and future processes and data flows.", "Answer questions from developers and testers during delivery.", "Check outcomes with data after release."],
    completion: ["Finish every published lesson and quiz in the beginner and intermediate stages with at least 80%.", "Complete the discount codes test plan workplace ticket.", "Complete the database lab.", "Pass the Business analysis assessment with 70% or more."],
    portfolio: ["A requirements pack for a small feature: problem statement, user stories, acceptance criteria and open questions.", "A process map showing the current and proposed flow.", "A short data analysis in SQL that supports or challenges a requirement."],
  },
  {
    id: 'fde', title: 'Forward Deployed Engineer', summary: 'Work directly with customers to integrate and adapt a product in their environment.', whoFor: 'Engineers who enjoy both coding and customer conversations.', foundations: ['programming-basics', 'http-apis', 'sql-basics'], beginner: ['linux-basics', 'git-basics'], intermediate: ['backend-services', 'containers', 'cloud-fundamentals'], advanced: ['customer-integration', 'incident-response', 'ai-agents'], tools: ['Python or TypeScript', 'SQL', 'Docker', 'Cloud CLIs'], related: ['solutions-architect', 'ai-engineer'],
    focus: true,
    intro: ["A forward deployed engineer works directly with customers to make a product succeed in their environment. They connect systems, write integration code, build prototypes and adapt solutions, often in AI and data platforms, then feed what they learn back to the product team.", "Complex products rarely work out of the box in large organisations. Forward deployed engineers turn sales promises into working deployments and are highly valued by AI and data companies.", "You need broad engineering skills (APIs, data, cloud, containers) plus communication and problem-solving with customers. Learn to debug unfamiliar environments quickly and to explain trade-offs to non-engineers."],
    dayToDay: ["Meet customers to understand goals and constraints.", "Build integrations, data pipelines or AI workflows for them.", "Debug problems in customer environments.", "Write documentation and run training sessions.", "Report product gaps and feedback to engineering."],
    completion: ["Finish every published lesson and quiz in the beginner and intermediate stages with at least 80%.", "Build the RAG assistant and tool-using agent projects.", "Solve the CORS, expired-token and TLS troubleshooting scenarios.", "Complete the Docker and incident response labs.", "Pass the Forward deployed engineering assessment with 70% or more."],
    portfolio: ["An integration between two real APIs with error handling, retries and a README.", "A RAG or agent prototype on a public dataset with an evaluation set.", "A customer-style write-up explaining a technical decision to a non-technical reader."],
  },
  {
    id: 'solutions-architect', title: 'Solutions Architect', summary: 'Design end-to-end systems that meet business requirements, budgets and risk limits.', whoFor: 'Experienced engineers moving into design and customer-facing roles.', foundations: ['computer-basics', 'networking-core'], beginner: ['cloud-fundamentals', 'load-balancing'], intermediate: ['system-design-basics', 'cloud-networking', 'identity-access'], advanced: ['architecture-tradeoffs', 'cloud-architecture', 'microservices'], tools: ['Architecture diagrams', 'Cloud pricing calculators', 'Decision records'], related: ['cloud', 'fde'],
    focus: true,
    intro: ["A solutions architect designs how systems fit together to meet business needs: which services, data stores, integrations and cloud resources to use, and how to make them secure, reliable and affordable.", "Architectural decisions are expensive to change. Good architects reduce risk by making trade-offs explicit, documenting decisions and guiding teams through delivery.", "You need broad experience across networking, cloud, databases, APIs, security and system design, plus clear writing and diagrams. Most architects first spend years as engineers in one or more of these areas."],
    dayToDay: ["Gather requirements, including non-functional ones such as scale and availability.", "Design solutions and draw architecture diagrams.", "Write architecture decision records with trade-offs.", "Review designs and help teams during delivery.", "Estimate costs and plan migrations."],
    completion: ["Finish every published lesson and quiz in the beginner, intermediate and advanced stages with at least 80%.", "Complete the pipeline design review workplace ticket.", "Build the Terraform cloud network project.", "Complete the Terraform lab.", "Pass the Solutions architecture assessment with 70% or more."],
    portfolio: ["A design document for a realistic system with diagrams, trade-offs and costs.", "Three architecture decision records for real choices you made.", "A migration plan from a single server to a cloud architecture."],
  },
  {
    id: 'etl-testing', title: 'ETL Testing', focus: true,
    summary: 'Verify that orders survive extraction, transformation, loading and a repeated run.',
    whoFor: 'New testers and analysts who want to investigate incorrect reports.',
    intro: ['An ETL tester follows data from the original system to a report. Start by comparing receipts by hand, then use SQL to explain discrepancies.',
      'The example shop records amounts in cents and reports in dollars. You will find a missing order, check the conversion and verify a replay.'],
    dayToDay: ['Agree on the expected transformation with an analyst.', 'Compare records and attach a minimal failing sample to a defect report.'],
    foundations: ['requirements-analysis', 'sql-basics'], beginner: ['testing-fundamentals'], intermediate: ['data-pipelines', 'etl-reconciliation'], advanced: ['database-performance'],
    tools: ['SQL', 'Data comparison tools', 'Apache Airflow'], related: ['qa-engineer', 'data-engineer'],
    completion: ['Complete the reconciliation and replay checks.', 'Pass the ETL testing fundamentals assessment with 70% or more.'],
    portfolio: ['Publish a synthetic source-to-target mapping, failing rows, a corrected run and evidence that repeating the load is safe.'],
  },
  {
    id: 'aws', title: 'AWS object access basics', focus: true,
    summary: 'Learn Amazon EC2 and S3 access through a private report viewer simulation.',
    whoFor: 'Beginners exploring application identities and object storage on AWS.',
    intro: ['An Amazon EC2 instance is a virtual computer. Amazon S3 stores objects in buckets and identifies each by a key. A prefix is the beginning of a key.',
      'A report viewer should read daily reports without changing or exposing payroll. This introductory track models one AWS workload. It requires no account.'],
    dayToDay: ['Review role policies.', 'Test allowed and denied object operations and document the recovery plan.'],
    foundations: ['computer-basics', 'security-basics'], beginner: ['cloud-fundamentals'], intermediate: ['identity-access', 'aws-storage', 'cloud-networking'], advanced: ['cloud-architecture'],
    tools: ['AWS IAM', 'Amazon EC2', 'Amazon S3'], related: ['cloud', 'azure'],
    completion: ['Demonstrate a permitted read, denied private read and denied write.', 'Pass the AWS object access assessment with 70% or more.'],
    portfolio: ['Show the instance role, exact action and resource ARN, negative test evidence and assumptions for a fictional bucket.'],
  },
  {
    id: 'azure', title: 'Azure blob access basics', focus: true,
    summary: 'Connect Azure App Service to private Blob Storage with a managed identity.',
    whoFor: 'Beginners learning the difference between managing a resource and using its data.',
    intro: ['Azure App Service hosts applications. An Azure storage account can contain containers that group individual files called blobs.',
      'A report viewer needs access to one container. Use a managed identity and assign a role at that container. This introductory track simulates a single Azure workload.'],
    dayToDay: ['Check the application identity and role scope.', 'Record positive and negative access tests and review service resilience.'],
    foundations: ['computer-basics', 'security-basics'], beginner: ['cloud-fundamentals'], intermediate: ['identity-access', 'azure-storage', 'cloud-networking'], advanced: ['cloud-architecture'],
    tools: ['Azure App Service', 'Microsoft Entra ID', 'Azure Blob Storage'], related: ['cloud', 'aws'],
    completion: ['Demonstrate data and management role differences in the blob lab.', 'Pass the Azure blob access assessment with 70% or more.'],
    portfolio: ['Prepare an identity diagram and compare an account assignment with a container assignment. Include the observed denial for payroll.'],
  },
  {
    id: 'data-structures', title: 'Data Structures', course: true, focus: true,
    summary: 'Organise records by position, arrival order, name, relationship or priority. Explain which operations each arrangement makes easier.',
    whoFor: 'First-time programmers, job seekers and developers reviewing how collections work.',
    intro: [
      'A data structure gives information a shape and rules for using it. A row makes a numbered position easy to find. A queue tells us who has been waiting longest.',
      'Start with three records you can move by hand. Finish by designing a fair rule for handling urgent support requests alongside ordinary ones.',
    ],
    dayToDay: ['Choose a collection for looking up orders by number.', 'Check that deleting an item preserves the remaining records.', 'Resolve ties between requests with equal priority.'],
    foundations: ['array-storage'], beginner: ['linear-collections'], intermediate: ['key-lookups', 'graph-storage'], advanced: ['priority-scheduling'],
    tools: ['Arrays', 'Linked lists', 'Hash tables', 'Python collections', 'Min-heaps'], related: ['algorithms', 'backend', 'ml-engineer'],
    completion: ['Finish the seven lessons and demonstrate insertion, deletion and priority removal in the workbench.', 'Document the ticket dispatch rule, including how ties are handled.', 'Pass the Data Structures assessment with 70% or more.'],
    portfolio: ['Show a trace of your queue on a busy morning. Include the request IDs, priority rule and test evidence for tied deadlines.'],
  },
  {
    id: 'algorithms', title: 'Algorithms', course: true, focus: true,
    summary: 'Solve problems in precise steps, measure the work and explain when a different approach gives a better result.',
    whoFor: 'Beginners who want to understand problem solving, and developers preparing for technical interviews.',
    intro: [
      'An algorithm is a set of instructions for solving a problem. Two algorithms can produce the same answer with very different amounts of work.',
      'Try a hand search before reading code. Then use patterns from sorting, route finding and optimisation to recognise what can be skipped safely.',
    ],
    dayToDay: ['Choose a search strategy for a changing order list.', 'Trace a missed record to an assumption about sorting.', 'Compare memory and time costs before recommending a change.'],
    foundations: ['search-analysis'], beginner: ['record-ordering'], intermediate: ['window-scans', 'route-search'], advanced: ['optimal-subproblems'],
    tools: ['Python', 'Binary search', 'Sorting', 'Graph traversal', 'Dynamic programming'], related: ['data-structures', 'backend', 'ai-engineer'],
    completion: ['Complete the six lessons and recover a failed binary search in the lab.', 'Show the cost of preparing data in your search comparison.', 'Pass the Algorithms assessment with 70% or more.'],
    portfolio: ['Compare two searches using the same inputs, including a missing key. Explain the decision with a short trace and highlight where the result would change.'],
  },
  {
    id: 'quantum-computing', title: 'Quantum Computing', course: true, focus: true,
    summary: 'Build small quantum circuits in a simulator, interpret measurements and test claims about what quantum computers can do.',
    whoFor: 'Curious beginners exploring quantum information. The browser exercises require no programming or specialist hardware.',
    intro: [
      'Quantum computers use physical systems called qubits. To understand what they do, begin by comparing one measured result with the pattern across many repeated runs.',
      'Use the simulator to predict, inspect and explain a two-qubit experiment. Further study for research or engineering roles includes linear algebra, complex numbers, physics and programming.',
    ],
    dayToDay: ['Predict the results of a short circuit.', 'Check how the order of gates affects a result.', 'Report sampling variation and identify assumptions that could fail on a device.'],
    foundations: ['qubit-basics'], beginner: ['gate-sequences'], intermediate: ['paired-qubits', 'measurement-errors'], advanced: ['quantum-search'],
    tools: ['State vectors', 'Quantum gates', 'Circuit simulation', 'Python', 'Qiskit'], related: ['algorithms', 'data-structures'],
    completion: ['Complete the six lessons and four circuit lab tasks.', 'Report ideal and noisy pair counts with an explicit simulation label.', 'Pass the Quantum Computing assessment with 70% or more.'],
    portfolio: ['Reproduce a simple interference experiment, include the circuit and counts, and explain which conclusions would need further experiments.'],
  },
];

export const pathTags = (path: CareerPath) => path.course
  ? ['computer science', 'course', 'roadmap', ...(path.id === 'quantum-computing' ? ['qubit', 'qiskit'] : ['dsa'])]
  : ['career path', 'roadmap', ...(path.id === 'data-scientist' ? ['data science', 'pandas', 'NumPy', 'A/B testing'] : [])];

export const findPath = (id: string | undefined) => CAREER_PATHS.find((p) => p.id === id);

export const pathSkills = (p: CareerPath) => [...p.foundations, ...p.beginner, ...p.intermediate, ...p.advanced];
