interface TopicStart {
  instruction: string;
  before: readonly string[];
  /** Names for long courses that cover separate subjects. Each part starts at its lesson. */
  parts?: readonly { from: string; title: string }[];
}

export const TOPIC_START: Readonly<Record<string, TopicStart>> = {
  programming: {
    instruction: 'Start with values, variables, and types. Use that foundation for decisions, functions, and data structures. Web and mobile apps come last.',
    before: [],
    parts: [
      { from: 'variables-types-memory', title: 'Programming basics' },
      { from: 'how-browsers-render', title: 'Web and mobile apps' },
    ],
  },
  'data-structures': {
    instruction: 'Begin with a row of numbered slots. Then change how items are linked, ordered or grouped and compare the results.',
    before: [],
  },
  algorithms: {
    instruction: 'Find a record by hand first. Count your checks before using code. Then practise sorting, exploring routes and reusing earlier answers.',
    before: [],
  },
  'quantum-computing': {
    instruction: 'Begin with a switch and the chance of seeing each result. Build your first circuit here in the browser. No coding or physics background is required.',
    before: [],
  },
  networking: {
    instruction: 'Trace a website request before learning addresses, subnets, ports, routing, and troubleshooting.',
    before: [],
  },
  linux: {
    instruction: 'Start by finding a file from the terminal. Then learn permissions, processes, services, and logs.',
    before: [],
  },
  git: {
    instruction: 'Learn how a change becomes a commit before working with branches, conflicts, or pull requests.',
    before: [],
  },
  testing: {
    instruction: 'Start with requirements and manual test cases. Practise running checks and reporting defects before writing API or browser automation.',
    before: [],
    parts: [
      { from: 'requirements-acceptance-criteria', title: 'Test by hand' },
      { from: 'api-testing', title: 'Automate the checks' },
      { from: 'web-accessibility-testing', title: 'Check access, speed and AI answers' },
    ],
  },
  apis: {
    instruction: 'Start by reading an HTTP request, its status, and its JSON response. Then study authentication and how services handle failures.',
    before: ['open-a-website'],
  },
  'system-design': {
    instruction: 'Trace a simple request, then spread it across two servers. Use that example to understand caching, replication, and failure.',
    before: ['open-a-website'],
  },
  docker: {
    instruction: 'Get comfortable finding files on Linux. Then learn how an image packages an app and how a container runs it.',
    before: ['linux-filesystem-paths'],
  },
  kubernetes: {
    instruction: 'Learn how containers run first. Then start with Pods and Deployments before learning repair, services, traffic, and rolling releases.',
    before: ['docker-image-vs-container'],
  },
  cloud: {
    instruction: 'Learn addresses, subnets, and basic load balancing before choosing regions, storage, and access rules.',
    before: ['ip-subnets', 'load-balancing'],
  },
  iac: {
    instruction: 'Understand a small cloud design and how to record a change in Git. Then read a Terraform plan before applying a change.',
    before: ['regions-availability-zones', 'git-commits-history'],
  },
  cicd: {
    instruction: 'First understand commits and images. Start with a basic build and test pipeline before studying safer ways to roll out changes.',
    before: ['git-commits-history', 'docker-image-vs-container'],
  },
  databases: {
    instruction: 'Start with tables, keys, and joins. Then learn how the database runs queries, keeps changes consistent, and handles failures.',
    before: [],
  },
  kafka: {
    instruction: 'Understand why systems use queues. Then learn Kafka topics and partitions before consumer groups and lag.',
    before: ['message-queues'],
  },
  'data-engineering': {
    instruction: 'Learn to read and join tables first. Then move and transform a small dataset before studying streaming and lineage.',
    before: ['sql-tables-joins'],
  },
  'data-science': {
    instruction: 'Begin with a sample of delivery times. Then work through the Python examples, inspect messy orders, make predictions and compare two checkouts.',
    before: [],
  },
  ai: {
    instruction: 'Start with how a language model writes a reply. No coding is needed for Step 1. Then learn prompts, document search and agents before studying how models are trained.',
    before: [],
    parts: [
      { from: 'how-llms-work', title: 'Build with language models' },
      { from: 'attention-transformers', title: 'How models learn and run' },
    ],
  },
  security: {
    instruction: 'First trace a web request and understand what TLS protects. Then learn how hashing, encryption, and access controls protect data.',
    before: ['tls-https'],
  },
};
