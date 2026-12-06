import type { Level } from '../data/types';

/**
 * Published lessons. Each lives at /learn/<topic>/<slug>; its prose is in
 * content/<id>/en.json and its code in src/lessons/<id>/.
 */
export interface LessonEntry {
  /** Stable id: content folder, code folder and progress key. */
  id: string;
  /** Topic id from src/data/topics.ts. */
  topic: string;
  /** URL segment inside the topic. */
  slug: string;
  title: string;
  summary: string;
  level: Level;
  /** Honest estimate of the time to read, play and try every part. */
  minutes: number;
  /** Lesson ids a learner should finish first (may be empty). */
  prerequisites: string[];
  /** Search keywords beyond the title and summary. */
  tags: string[];
}

export const LESSONS: readonly LessonEntry[] = [
  {
    id: 'classes-and-objects',
    topic: 'programming',
    slug: 'classes-and-objects',
    title: 'Classes, objects and OOP',
    summary: 'See how a class works as a blueprint, how objects keep their own data, and why encapsulation protects it.',
    level: 'beginner',
    minutes: 25,
    prerequisites: [],
    tags: ['oop', 'object-oriented', 'java', 'python', 'encapsulation', 'instance'],
  },
  {
    id: 'hashing',
    topic: 'programming',
    slug: 'hashing',
    title: 'How do hash tables work?',
    summary: 'Watch keys turn into bucket numbers, see collisions happen, and learn why a good hash function keeps lookups fast.',
    level: 'beginner',
    minutes: 25,
    prerequisites: [],
    tags: ['hash map', 'dictionary', 'data structures', 'collision', 'big o'],
  },
  {
    id: 'stack-and-queue',
    topic: 'programming',
    slug: 'stacks-and-queues',
    title: 'Stacks and queues',
    summary: 'Last in, first out versus first in, first out: push, pop, enqueue and dequeue, and what causes a stack overflow.',
    level: 'beginner',
    minutes: 20,
    prerequisites: [],
    tags: ['lifo', 'fifo', 'data structures', 'call stack', 'stack overflow'],
  },
  {
    id: 'linked-list',
    topic: 'programming',
    slug: 'linked-lists',
    title: 'Linked lists',
    summary: 'Follow the pointers from node to node, insert and delete without shifting, and see how one wrong pointer loses data.',
    level: 'beginner',
    minutes: 20,
    prerequisites: ['stack-and-queue'],
    tags: ['pointers', 'data structures', 'nodes', 'array'],
  },
  {
    id: 'open-a-website',
    topic: 'networking',
    slug: 'what-happens-when-you-open-a-website',
    title: 'What happens when you open a website?',
    summary: 'Follow a web address from your browser through DNS to a server and back.',
    level: 'beginner',
    minutes: 25,
    prerequisites: [],
    tags: ['dns', 'http', 'https', 'tcp', 'browser', 'ip address', 'cache'],
  },
  {
    id: 'api-testing',
    topic: 'testing',
    slug: 'api-testing',
    title: 'How does API testing work?',
    summary: 'Send requests, check responses, and see how tests catch a broken API.',
    level: 'beginner',
    minutes: 25,
    prerequisites: ['open-a-website'],
    tags: ['rest', 'postman', 'rest assured', 'status codes', 'json', 'assertions', 'qa', 'sdet'],
  },
  {
    id: 'load-balancing',
    topic: 'system-design',
    slug: 'load-balancing',
    title: 'How does load balancing work?',
    summary: 'See how one entry point spreads traffic across many servers, and what happens when a server fails.',
    level: 'beginner',
    minutes: 25,
    prerequisites: ['open-a-website'],
    tags: ['round robin', 'least connections', 'health checks', 'scalability', 'nginx', 'high availability'],
  },
  {
    id: 'docker-image-vs-container',
    topic: 'docker',
    slug: 'images-vs-containers',
    title: 'Docker image vs container',
    summary: 'Understand the difference between the blueprint (image) and the running thing (container).',
    level: 'beginner',
    minutes: 25,
    prerequisites: [],
    tags: ['dockerfile', 'layers', 'registry', 'containers', 'devops'],
  },
  {
    id: 'kubernetes-node-failure',
    topic: 'kubernetes',
    slug: 'self-healing',
    title: 'What happens when a Kubernetes node fails?',
    summary: 'Watch Kubernetes notice a lost node and schedule pods somewhere else.',
    level: 'intermediate',
    minutes: 30,
    prerequisites: ['docker-image-vs-container', 'load-balancing'],
    tags: ['self-healing', 'pods', 'deployment', 'replicaset', 'scheduler', 'node', 'k8s'],
  },
  {
    id: 'how-llms-work',
    topic: 'ai',
    slug: 'how-llms-work',
    title: 'How an LLM writes a reply',
    summary: 'Tokens in, probabilities out, one word at a time. Turn the temperature dial and overflow the context window.',
    level: 'beginner',
    minutes: 30,
    prerequisites: [],
    tags: ['llm', 'tokens', 'temperature', 'context window', 'gpt', 'claude', 'transformer', 'sampling'],
  },
  {
    id: 'rag',
    topic: 'ai',
    slug: 'rag',
    title: 'RAG: answers from your own documents',
    summary: 'Retrieve the right chunks, then let the model answer. See what goes wrong with no retrieval or a stale index.',
    level: 'intermediate',
    minutes: 30,
    prerequisites: ['how-llms-work'],
    tags: ['retrieval augmented generation', 'embeddings', 'vector database', 'chunking', 'top-k', 'hallucination'],
  },
  {
    id: 'ai-agent-loop',
    topic: 'ai',
    slug: 'agent-loop',
    title: 'The AI agent loop',
    summary: 'Think, call a tool, read the result, repeat. Watch a failing tool cause a runaway loop and a web page hijack the agent.',
    level: 'intermediate',
    minutes: 30,
    prerequisites: ['how-llms-work'],
    tags: ['agents', 'tool calling', 'function calling', 'react', 'prompt injection', 'guardrails', 'agentic ai'],
  },
  {
    id: 'terraform-plan-apply',
    topic: 'iac',
    slug: 'terraform-plan-apply',
    title: 'Terraform plan and apply',
    summary: 'Read a plan like a reviewer: creates, in-place updates, replacements and destroys. Then lose the state and race two applies.',
    level: 'beginner',
    minutes: 25,
    prerequisites: [],
    tags: ['terraform', 'infrastructure as code', 'state', 'plan', 'apply', 'drift', 'moved block', 'opentofu'],
  },
  {
    id: 'probes-requests-limits',
    topic: 'kubernetes',
    slug: 'probes-requests-and-limits',
    title: "Kubernetes probes, requests and limits",
    summary: "Why a pod is Pending, OOMKilled or evicted, and how liveness, readiness and startup probes restart or hide it.",
    level: 'intermediate',
    minutes: 30,
    prerequisites: ['kubernetes-node-failure'],
    tags: ['kubernetes',  'requests',  'limits',  'oomkilled',  'liveness probe',  'readiness probe',  'startup probe',  'qos'],
  },
  {
    id: 'rolling-updates',
    topic: 'kubernetes',
    slug: 'rolling-updates-and-rollbacks',
    title: "Rolling updates and rollbacks",
    summary: "Replace pods wave by wave with maxSurge and maxUnavailable, see readiness stall a crashing release, and roll back a bad one.",
    level: 'intermediate',
    minutes: 25,
    prerequisites: ['probes-requests-limits'],
    tags: ['kubernetes',  'deployment',  'rolling update',  'rollback',  'replicaset',  'maxsurge',  'maxunavailable',  'release'],
  },
  {
    id: 'canary-releases',
    topic: 'cicd',
    slug: 'blue-green-and-canary-releases',
    title: "Blue-green and canary releases",
    summary: "Ship the same bad release three ways and compare failed requests, rollback time and cost. Then fool a canary analysis.",
    level: 'intermediate',
    minutes: 25,
    prerequisites: ['rolling-updates'],
    tags: ['canary',  'blue-green',  'release strategy',  'argo rollouts',  'rollback',  'progressive delivery',  'feature flags'],
  },
  {
    id: 'flaky-tests',
    topic: 'testing',
    slug: 'flaky-test-debugging',
    title: "Debugging flaky tests",
    summary: "Run a UI test 100 times and see why it passes locally but fails on CI: sleeps, shared data, order, clocks and retries that hide failures.",
    level: 'intermediate',
    minutes: 25,
    prerequisites: ['api-testing'],
    tags: ['flaky tests',  'playwright',  'test automation',  'auto-waiting',  'test data',  'retries',  'quarantine',  'sdet'],
  },
  {
    id: 'structured-output',
    topic: 'ai',
    slug: 'prompt-engineering-and-structured-output',
    title: "Prompt engineering and structured output",
    summary: "Extract invoice fields with an LLM: instructions, examples, schemas and temperature. Then break it with injection, truncation and missing values.",
    level: 'intermediate',
    minutes: 30,
    prerequisites: ['how-llms-work'],
    tags: ['prompt engineering',  'structured output',  'json schema',  'few-shot',  'temperature',  'tool calling',  'prompt injection',  'validation'],
  },
  {
    id: 'retries-circuit-breakers',
    topic: 'apis',
    slug: 'retries-idempotency-and-circuit-breakers',
    title: "Retries, idempotency and circuit breakers",
    summary: "Retry a payment API without charging twice, avoid retry storms, and stop one slow service taking the whole shop down.",
    level: 'advanced',
    minutes: 30,
    prerequisites: ['api-testing', 'load-balancing'],
    tags: ['retries',  'exponential backoff',  'jitter',  'idempotency key',  'circuit breaker',  'timeouts',  'resilience',  'microservices'],
  },
  {
    id: 'regions-availability-zones',
    topic: 'cloud',
    slug: 'regions-and-availability-zones',
    title: "Regions and availability zones",
    summary: "Spread servers across zones and regions, fail an instance, a zone or a region, and hunt down the single-zone database and NAT gateway.",
    level: 'beginner',
    minutes: 25,
    prerequisites: ['load-balancing'],
    tags: ['aws',  'azure',  'google cloud',  'availability zones',  'regions',  'high availability',  'multi-az',  'rto',  'rpo',  'single point of failure'],
  },
  {
    id: 'horizontal-pod-autoscaler',
    topic: 'kubernetes',
    slug: 'horizontal-pod-autoscaler',
    title: "Horizontal Pod Autoscaler",
    summary: "Turn CPU utilisation into a replica count, hit maxReplicas, and see spikes, missing requests and flapping defeat the autoscaler.",
    level: 'advanced',
    minutes: 25,
    prerequisites: ['probes-requests-limits'],
    tags: ['kubernetes',  'hpa',  'autoscaling',  'metrics-server',  'cpu utilisation',  'scaling',  'stabilization window'],
  },
  {
    id: 'ai-guardrails',
    topic: 'ai',
    slug: 'guardrails-and-ai-security',
    title: "Guardrails and AI security",
    summary: "Attack a support agent with direct and indirect prompt injection and data leaks, then stack least privilege, approvals and filters until it holds.",
    level: 'advanced',
    minutes: 30,
    prerequisites: ['ai-agent-loop'],
    tags: ['ai security',  'guardrails',  'prompt injection',  'indirect prompt injection',  'least privilege',  'human in the loop',  'red teaming',  'owasp llm'],
  },
  {
    id: 'ci-pipelines',
    topic: 'cicd',
    slug: 'continuous-integration-pipelines',
    title: "Continuous integration pipelines",
    summary: "Follow a pull request through CI, cut a 32-minute pipeline down with cache and parallel jobs, then see what makes a team stop trusting CI.",
    level: 'beginner',
    minutes: 25,
    prerequisites: ['docker-image-vs-container'],
    tags: ['ci',  'continuous integration',  'github actions',  'pipeline',  'caching',  'branch protection',  'lockfile',  'secrets'],
  },
  {
    id: 'test-design-techniques',
    topic: 'testing',
    slug: 'test-case-design-techniques',
    title: "Test case design techniques",
    summary: "Find an off-by-one bug with seven designed test cases that random testing misses, then hunt bugs with negative input.",
    level: 'beginner',
    minutes: 20,
    prerequisites: [],
    tags: ['test design',  'equivalence partitioning',  'boundary value analysis',  'negative testing',  'decision table',  'pairwise testing',  'istqb',  'qa'],
  },
];

export function findLesson(id: string | undefined): LessonEntry | undefined {
  return LESSONS.find((l) => l.id === id);
}

export function findLessonBySlug(topic: string | undefined, slug: string | undefined): LessonEntry | undefined {
  return LESSONS.find((l) => l.topic === topic && l.slug === slug);
}

export const lessonPath = (l: Pick<LessonEntry, 'topic' | 'slug'>) => `/learn/${l.topic}/${l.slug}`;

export const lessonsInTopic = (topic: string) => LESSONS.filter((l) => l.topic === topic);
