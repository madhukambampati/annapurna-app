import type { Level } from './types';

/**
 * Technology catalogue. A topic is a technology area at /learn/<topic>.
 * `planned` lists lessons on the roadmap that are not built yet: they are
 * shown as "Planned", never linked and never indexed.
 */

export type DomainId = 'foundations' | 'computer-science' | 'infrastructure' | 'data' | 'software' | 'ai' | 'security';

export const DOMAINS: readonly { id: DomainId; name: string }[] = [
  { id: 'foundations', name: 'Foundations' },
  { id: 'computer-science', name: 'Computer Science' },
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

export const TOPICS: readonly Topic[] = [
  {
    id: 'programming',
    name: 'Programming foundations',
    domain: 'foundations',
    summary: 'Programming means writing instructions a computer can follow to remember information, make decisions and repeat tasks.',
    planned: [],
  },
  {
    id: 'data-structures',
    name: 'Data Structures',
    domain: 'computer-science',
    summary: 'A data structure is a way of organising information. See how the arrangement changes the work it takes to find a record, insert an item or choose the next job.',
    planned: [],
  },
  {
    id: 'algorithms',
    name: 'Algorithms',
    domain: 'computer-science',
    summary: 'An algorithm is a set of steps for solving a problem. Try two ways to find the same record, count the checks and discover when a shortcut gives the wrong answer.',
    planned: [],
  },
  {
    id: 'quantum-computing',
    name: 'Quantum Computing',
    domain: 'computer-science',
    summary: 'Quantum computing uses the way tiny physical systems behave to process information. Explore how a sequence of operations changes the chances of each result.',
    planned: [],
  },
  {
    id: 'networking',
    name: 'Networking',
    domain: 'foundations',
    summary: 'A network connects devices so they can exchange information. Networking is how we get messages to the right device.',
    planned: [],
  },
  {
    id: 'linux',
    name: 'Linux',
    domain: 'foundations',
    summary: 'Linux is an operating system. It manages files, runs programs and decides who can use a computer’s resources.',
    planned: [],
  },
  {
    id: 'git',
    name: 'Git & source control',
    domain: 'foundations',
    summary: 'Git keeps a history of changes to files so people can work together, compare edits and recover earlier versions.',
    planned: [],
  },
  {
    id: 'testing',
    name: 'Software testing & QA',
    domain: 'software',
    summary: 'Software testing checks what an app does against what people expect. Quality assurance helps teams prevent mistakes and catch them early.',
    planned: [],
  },
  {
    id: 'apis',
    name: 'APIs & microservices',
    domain: 'software',
    summary: 'An API is a set of rules for programs to ask each other for information or actions. Microservices are small programs that share a larger job.',
    planned: [],
  },
  {
    id: 'system-design',
    name: 'System design',
    domain: 'software',
    summary: 'System design means deciding how the parts of an app work together so it stays fast and reliable as more people use it.',
    planned: [],
  },
  {
    id: 'docker',
    name: 'Docker & containers',
    domain: 'infrastructure',
    summary: 'Docker packages an app with the files it needs. A container gives that app a separate place to run on a compatible computer.',
    planned: [],
  },
  {
    id: 'kubernetes',
    name: 'Kubernetes',
    domain: 'infrastructure',
    summary: 'Kubernetes manages apps running in containers. It finds computers to run them on and can replace failed copies automatically.',
    planned: [],
  },
  {
    id: 'cloud',
    name: 'Cloud computing',
    domain: 'infrastructure',
    summary: 'Cloud computing lets you use computers and storage over a network without buying the equipment yourself.',
    planned: [],
  },
  {
    id: 'iac',
    name: 'Infrastructure as Code',
    domain: 'infrastructure',
    summary: 'Infrastructure as code means describing the computers, storage and connections you need in files so a tool can set them up again.',
    planned: [],
  },
  {
    id: 'cicd',
    name: 'CI/CD & DevOps',
    domain: 'infrastructure',
    summary: 'DevOps brings together the people who build and run software. CI/CD automates checks and prepares changes for release.',
    planned: [],
  },
  {
    id: 'databases',
    name: 'Databases',
    domain: 'data',
    summary: 'A database is an organised collection of information. It lets an app store, find and update records reliably.',
    planned: [],
  },
  {
    id: 'kafka',
    name: 'Apache Kafka & streaming',
    domain: 'data',
    summary: 'Kafka records messages so different programs can read them at their own pace. Streaming means processing new messages as they arrive.',
    planned: [],
  },
  {
    id: 'data-engineering',
    name: 'Data engineering',
    domain: 'data',
    summary: 'Data engineering means collecting information, fixing problems in it and organising it so people can use it for reports or decisions.',
    planned: [],
  },
  {
    id: 'data-science',
    name: 'Data Science',
    domain: 'data',
    summary: 'Use data to answer a question, measure uncertainty and decide what to do next. Explore delivery times, predict cancellations and compare two checkouts.',
    planned: [],
  },
  {
    id: 'ai',
    name: 'AI & Agentic AI',
    domain: 'ai',
    summary: 'Artificial intelligence helps computers do tasks such as recognising patterns. An AI agent can choose actions and use tools to reach a goal.',
    planned: [],
  },
  {
    id: 'security',
    name: 'Cybersecurity',
    domain: 'security',
    summary: 'Cybersecurity is the work of protecting devices, accounts and information from harm or unauthorised access.',
    planned: [],
  },
];

export function findTopic(id: string | undefined): Topic | undefined {
  return TOPICS.find((t) => t.id === id);
}
