import type { ItemKey } from './types';

interface CareerReadiness {
  instruction: string;
  resources: readonly ItemKey[];
}

export const CAREER_READINESS: Readonly<Record<string, CareerReadiness>> = {
  'data-structures': { instruction: 'Start with a row of records. The first exercise uses numbered positions, so you can start without writing code.', resources: ['lesson:array-operations'] },
  algorithms: { instruction: 'You can do the first search by hand. If numbered positions are unfamiliar, try the array exercise first.', resources: ['lesson:array-operations'] },
  'quantum-computing': { instruction: 'Start with two possible results. Learn the notation in the browser before trying any optional Python examples.', resources: ['lesson:bits-and-qubits'] },
  'etl-testing': { instruction: 'Begin with rows and keys, then compare the same order before and after a conversion.', resources: ['lesson:sql-tables-joins'] },
  aws: { instruction: 'Trace a request to a server and distinguish object storage from a virtual disk before choosing AWS permissions.', resources: ['lesson:open-a-website', 'lesson:cloud-storage-types'] },
  azure: { instruction: 'Learn what an identity proves and which permissions a signed-in app still needs before using Azure roles.', resources: ['lesson:authn-vs-authz'] },
  'qa-engineer': {
    instruction: 'This is the starting path for new testers. Begin with manual cases and bug reports, then add the technical skills you need for each check.',
    resources: ['lesson:requirements-acceptance-criteria'],
  },
  'qa-automation': {
    instruction: 'New to QA? Finish the manual testing checklist in Software QA Engineer. Start automation once you can run manual cases, write a reproducible defect report, and summarize smoke and regression results. If you already do this at work, use the checklist to verify those skills.',
    resources: ['path:qa-engineer'],
  },
  'ai-quality': {
    instruction: 'First practise writing expected results, collecting evidence, and reporting defects. Then understand how model answers can vary before evaluating them.',
    resources: ['path:qa-engineer', 'lesson:how-llms-work'],
  },
  devops: {
    instruction: 'First learn to navigate a filesystem, trace a request, and save a Git change. Practise these before writing a deployment pipeline.',
    resources: ['lesson:linux-filesystem-paths', 'lesson:open-a-website', 'lesson:git-commits-history'],
  },
  cloud: {
    instruction: 'Start with Linux and networking. Be able to read service logs and explain DNS, addresses, and ports before designing a cloud network.',
    resources: ['lab:linux-server', 'topic:networking'],
  },
  platform: {
    instruction: 'First get one app running in a container and know how a deployment reaches users. Then make that delivery process reusable for other teams.',
    resources: ['lab:docker', 'lesson:ci-pipelines', 'path:devops'],
  },
  sre: {
    instruction: 'Get comfortable following a request, reading service logs, and explaining how an app is deployed. Then measure what reliability means to users.',
    resources: ['lesson:open-a-website', 'lesson:linux-services-logs', 'lesson:rolling-updates'],
  },
  'ai-engineer': {
    instruction: 'Start with Python. The first milestone teaches the coding basics you will use for ML practice and HTTP model requests.',
    resources: ['lesson:variables-types-memory', 'lesson:control-flow-functions'],
  },
  'inference-engineering': {
    instruction: 'Start once you can write a small Python script, inspect an HTTP request and explain how an LLM generates tokens. If those are new, use the AI Engineer foundations first.',
    resources: ['path:ai-engineer', 'lesson:http-methods-status-codes', 'lesson:how-llms-work'],
  },
  'agentic-ai': {
    instruction: 'Before adding tools, write a small program that sends a model request, validates JSON, and handles a failed call. Use the AI Engineer Python and model API steps to build that skill.',
    resources: ['path:ai-engineer', 'lesson:structured-output'],
  },
  'ml-engineer': {
    instruction: 'Learn enough Python to write a function and enough SQL to inspect a table. Then split data and compare model accuracy on unseen examples.',
    resources: ['lesson:control-flow-functions', 'lesson:sql-tables-joins'],
  },
  frontend: {
    instruction: 'Begin here if you want to build interfaces. First make a simple page you can use with a keyboard, then learn how JavaScript changes what the browser displays.',
    resources: ['lesson:how-browsers-render', 'lesson:control-flow-functions'],
  },
  backend: {
    instruction: 'First write simple functions and learn how a browser sends a request. Be able to read a JSON response and explain its status code before building your own API.',
    resources: ['lesson:control-flow-functions', 'lesson:http-methods-status-codes'],
  },
  fullstack: {
    instruction: 'First be able to build a basic page and read an HTTP response. Use the starting steps in the frontend and backend paths when you need practice.',
    resources: ['path:frontend', 'path:backend'],
  },
  'data-engineer': {
    instruction: 'Start with tables and joins. Add basic scripting before turning a one-off data load into a job that can run repeatedly.',
    resources: ['lesson:sql-tables-joins', 'lesson:control-flow-functions'],
  },
  'data-scientist': {
    instruction: 'No coding or statistics background is required. Start by changing a number in Python. Then learn to count unique orders before comparing groups.',
    resources: ['lesson:variables-types-memory'],
  },
  'data-analyst': {
    instruction: 'Start with a small table and a clear question. Learn to filter rows, check missing values, and explain what one row represents.',
    resources: ['lesson:sql-tables-joins', 'lesson:data-quality-lineage'],
  },
  security: {
    instruction: 'First understand a web request, authentication, and basic Linux permissions. Apply the security exercises only to the supplied simulations.',
    resources: ['lesson:open-a-website', 'lesson:authn-vs-authz', 'lesson:linux-users-permissions'],
  },
  'network-engineer': {
    instruction: 'Begin by tracing a website request. Then use network and Linux tools to distinguish a bad address, bad DNS answer, or an unreachable service.',
    resources: ['lesson:open-a-website', 'lab:networking'],
  },
  'database-engineer': {
    instruction: 'First query and join two tables. Be able to explain rows, keys, and relationships before investigating indexes or locks.',
    resources: ['lesson:sql-tables-joins', 'lab:database'],
  },
  mobile: {
    instruction: 'Start with functions, a basic interface, and the lifecycle of a screen. Practise loading data only once you can handle the app leaving and returning.',
    resources: ['lesson:control-flow-functions', 'lesson:mobile-app-lifecycle'],
  },
  'business-analyst': {
    instruction: 'Begin with a business problem and acceptance criteria. Build confidence writing examples a developer or tester can use.',
    resources: ['lesson:requirements-acceptance-criteria', 'lesson:test-design-techniques'],
  },
  fde: {
    instruction: 'Get comfortable turning a requirement into a measurable outcome and calling an API before taking on a customer integration.',
    resources: ['lesson:requirements-acceptance-criteria', 'lesson:http-methods-status-codes', 'path:backend'],
  },
  'solutions-architect': {
    instruction: 'Learn to trace a request end to end, read a cloud design, and identify recovery and cost requirements before comparing architectures.',
    resources: ['lesson:open-a-website', 'path:cloud', 'lesson:ha-disaster-recovery'],
  },
};
