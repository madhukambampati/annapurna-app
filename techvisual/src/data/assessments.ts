/** Assessment definitions (light: used by search and the home page). The question bank is in assessmentBank.ts. */

export interface Assessment {
  id: string;
  title: string;
  summary: string;
  /** Career path this assessment supports, if any. */
  pathId?: string;
  topics: string[];
  /** Questions per attempt (capped by the bank size). */
  count: number;
}

export const ASSESSMENTS: readonly Assessment[] = [
  { id: 'qa-automation', title: 'QA automation and API testing', summary: 'Testing, APIs, programming fundamentals and CI debugging, including flaky tests and test data.', pathId: 'qa-automation', topics: ['testing', 'apis', 'programming', 'cicd', 'git'], count: 15 },
  { id: 'devops', title: 'DevOps fundamentals', summary: 'Linux, networking, containers, Kubernetes, CI/CD, Git and infrastructure as code, with incident questions.', pathId: 'devops', topics: ['linux', 'networking', 'docker', 'kubernetes', 'cicd', 'iac', 'git'], count: 20 },
  { id: 'cloud', title: 'Cloud and infrastructure', summary: 'Cloud identity, networking, load balancing, containers, Kubernetes and databases in production.', pathId: 'cloud', topics: ['cloud', 'networking', 'system-design', 'docker', 'kubernetes', 'iac', 'databases'], count: 20 },
  { id: 'ai-engineering', title: 'AI engineering', summary: 'How LLMs work, RAG, agents and the production issues AI systems run into.', pathId: 'ai-engineer', topics: ['ai'], count: 15 },
  { id: 'backend-data', title: 'Backend, databases and streaming', summary: 'Data structures, databases, Kafka and API behaviour under real-world failure.', topics: ['programming', 'databases', 'kafka', 'apis', 'system-design'], count: 15 },
  { id: 'mixed', title: 'Mixed technical check', summary: 'A random mix from every topic. A quick way to find your weak areas.', topics: [], count: 20 },
];

export const findAssessment = (id: string | undefined) => ASSESSMENTS.find((a) => a.id === id);
export const assessmentPath = (id: string) => `/assessments/${id}`;
