import type { Level } from './types';

/**
 * Technology catalogue. A topic is a technology area at /learn/<topic>.
 * `planned` lists lessons on the roadmap that are not built yet: they are
 * shown as "Planned", never linked and never indexed.
 */

export type DomainId = 'foundations' | 'infrastructure' | 'data' | 'software' | 'ai' | 'security';

export const DOMAINS: readonly { id: DomainId; name: string }[] = [
  { id: 'foundations', name: 'Foundations' },
  { id: 'software', name: 'Software engineering & testing' },
  { id: 'infrastructure', name: 'DevOps, containers & cloud' },
  { id: 'data', name: 'Data' },
  { id: 'ai', name: 'AI & Agentic AI' },
  { id: 'security', name: 'Security' },
];

export interface PlannedLesson {
  title: string;
  level: Level;
}

export interface Topic {
  id: string;
  name: string;
  domain: DomainId;
  summary: string;
  planned: PlannedLesson[];
}

const p = (title: string, level: Level = 'beginner'): PlannedLesson => ({ title, level });

export const TOPICS: readonly Topic[] = [
  {
    id: 'programming',
    name: 'Programming foundations',
    domain: 'foundations',
    summary: 'How programs store data, make decisions and organise code. The base every other topic builds on.',
    planned: [p('Variables, types and memory'), p('Control flow and functions'), p('Exceptions and error handling'), p('Asynchronous programming', 'intermediate'), p('Concurrency and threads', 'advanced')],
  },
  {
    id: 'networking',
    name: 'Networking',
    domain: 'foundations',
    summary: 'How data moves between computers: addresses, names, ports, protocols, and what breaks along the way.',
    planned: [p('IP addresses and subnets'), p('TCP vs UDP'), p('TLS and HTTPS', 'intermediate'), p('Reverse proxies and NAT', 'intermediate'), p('Network troubleshooting', 'intermediate')],
  },
  {
    id: 'linux',
    name: 'Linux',
    domain: 'foundations',
    summary: 'The operating system behind most servers and containers: files, permissions, processes, services and logs.',
    planned: [p('Filesystem and paths'), p('Users, groups and permissions'), p('Processes and signals'), p('Services and system logs', 'intermediate'), p('CPU, memory and disk troubleshooting', 'intermediate')],
  },
  {
    id: 'git',
    name: 'Git & source control',
    domain: 'foundations',
    summary: 'How teams track changes, branch, merge and review code without overwriting each other.',
    planned: [p('Commits and history'), p('Branches and merging'), p('Rebase, cherry-pick and revert', 'intermediate'), p('Merge conflicts', 'intermediate'), p('Pull request workflows')],
  },
  {
    id: 'testing',
    name: 'Software testing & QA',
    domain: 'software',
    summary: 'How teams find defects before users do: test design, API and UI automation, flaky tests and release decisions.',
    planned: [p('Test case design techniques'), p('Defect lifecycle and bug reports'), p('Playwright and the Page Object Model', 'intermediate'), p('Flaky test debugging', 'intermediate'), p('Testing LLM and RAG applications', 'advanced')],
  },
  {
    id: 'apis',
    name: 'APIs & microservices',
    domain: 'software',
    summary: 'How services talk to each other over HTTP, how they authenticate, and how distributed systems fail.',
    planned: [p('HTTP methods, status codes and headers'), p('Authentication: API keys, OAuth and JWT', 'intermediate'), p('REST vs GraphQL vs gRPC', 'intermediate'), p('Retries, idempotency and circuit breakers', 'advanced')],
  },
  {
    id: 'system-design',
    name: 'System design',
    domain: 'software',
    summary: 'How large systems stay fast and available: scaling, caching, replication and graceful failure.',
    planned: [p('Caching and CDNs', 'intermediate'), p('Replication and consistency', 'advanced'), p('Rate limiting', 'intermediate'), p('Message queues and event-driven design', 'intermediate')],
  },
  {
    id: 'docker',
    name: 'Docker & containers',
    domain: 'infrastructure',
    summary: 'Package an application with everything it needs and run it the same way everywhere.',
    planned: [p('Dockerfiles and image layers'), p('Volumes and container networking', 'intermediate'), p('Multi-stage builds and image size', 'intermediate'), p('Container security basics', 'intermediate')],
  },
  {
    id: 'kubernetes',
    name: 'Kubernetes',
    domain: 'infrastructure',
    summary: 'Run containers across many machines with automatic scheduling, scaling, healing and rollouts.',
    planned: [p('Pods, Deployments and ReplicaSets'), p('Services and Ingress', 'intermediate'), p('Probes, requests and limits', 'intermediate'), p('Rolling updates and rollbacks', 'intermediate'), p('Horizontal Pod Autoscaler', 'advanced'), p('RBAC and network policies', 'advanced')],
  },
  {
    id: 'cloud',
    name: 'Cloud computing',
    domain: 'infrastructure',
    summary: 'Rent computing, storage and networking on demand from AWS, Azure or Google Cloud, and design for failure and cost.',
    planned: [p('Regions and availability zones'), p('Virtual networks, subnets and security groups'), p('Identity and access management', 'intermediate'), p('Object, block and file storage'), p('High availability and disaster recovery', 'advanced'), p('Cloud cost optimisation', 'intermediate')],
  },
  {
    id: 'iac',
    name: 'Infrastructure as Code',
    domain: 'infrastructure',
    summary: 'Describe infrastructure in files, review it like code, and let tools like Terraform create it.',
    planned: [p('Terraform plan and apply'), p('Terraform state and locking', 'intermediate'), p('Modules and variables', 'intermediate'), p('Infrastructure drift', 'intermediate'), p('Ansible and configuration management', 'intermediate')],
  },
  {
    id: 'cicd',
    name: 'CI/CD & DevOps',
    domain: 'infrastructure',
    summary: 'Build, test and release software automatically and safely, many times a day.',
    planned: [p('Continuous integration pipelines'), p('Artifacts and container registries', 'intermediate'), p('Blue-green and canary releases', 'intermediate'), p('GitOps with Argo CD', 'advanced'), p('Pipeline security', 'advanced')],
  },
  {
    id: 'databases',
    name: 'Databases',
    domain: 'data',
    summary: 'Store and query data reliably: tables, indexes, transactions, replication and the locks that slow things down.',
    planned: [p('Tables, keys and joins'), p('Indexes and query plans', 'intermediate'), p('Transactions and ACID', 'intermediate'), p('Locks and deadlocks', 'advanced'), p('Replication and sharding', 'advanced')],
  },
  {
    id: 'kafka',
    name: 'Apache Kafka & streaming',
    domain: 'data',
    summary: 'Move events between systems in real time with topics, partitions and consumer groups.',
    planned: [p('Topics, partitions and offsets'), p('Consumer groups and rebalancing', 'intermediate'), p('Consumer lag', 'intermediate'), p('Delivery guarantees', 'advanced')],
  },
  {
    id: 'data-engineering',
    name: 'Data engineering',
    domain: 'data',
    summary: 'Build pipelines that collect, clean and model data for analytics and machine learning.',
    planned: [p('ETL vs ELT'), p('Batch vs stream processing', 'intermediate'), p('Data lakes, warehouses and lakehouses', 'intermediate'), p('Data quality and lineage', 'intermediate')],
  },
  {
    id: 'ai',
    name: 'AI & Agentic AI',
    domain: 'ai',
    summary: 'How large language models generate text, how RAG grounds them in your data, and how agents use tools.',
    planned: [p('Tokenization and embeddings'), p('Attention and transformers', 'intermediate'), p('Prompt engineering and structured output', 'intermediate'), p('Evaluating LLM applications', 'advanced'), p('Model Context Protocol', 'advanced'), p('Guardrails and AI security', 'advanced')],
  },
  {
    id: 'security',
    name: 'Cybersecurity',
    domain: 'security',
    summary: 'Protect systems and data: identity, encryption, secure coding and the most common vulnerabilities.',
    planned: [p('Hashing vs encryption'), p('Certificates and TLS', 'intermediate'), p('Authentication vs authorisation'), p('Common web vulnerabilities', 'intermediate'), p('Secrets management', 'intermediate'), p('Software supply chain security', 'advanced')],
  },
];

export function findTopic(id: string | undefined): Topic | undefined {
  return TOPICS.find((t) => t.id === id);
}
