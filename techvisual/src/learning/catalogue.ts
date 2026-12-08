export const LEARNING_PAGES = {
  careers: { path: '/career-paths', title: 'nav.careers', description: 'career.catalogue' },
  qa: { path: '/career-paths/qa-automation', title: 'qa.title', description: 'qa.description' },
  incident: { path: '/troubleshooting/checkout-total-regression', title: 'release.title', description: 'release.description' },
  project: { path: '/projects/checkout-api-contract', title: 'project.title', description: 'project.description' },
  browser: { path: '/projects/checkout-browser-automation', title: 'browser.title', description: 'browser.description' },
  qaAssessment: { path: '/assessments/checkout-release', title: 'assessment.title', description: 'assessment.description' },
  flakyCheckout: { path: '/troubleshooting/flaky-checkout-test', title: 'flake.title', description: 'flake.description' },
  qaPortfolio: { path: '/projects/qa-release-evidence', title: 'portfolio.title', description: 'portfolio.description' },
  devops: { path: '/career-paths/devops', title: 'track.devops.title', description: 'track.devops.description' },
  cloud: { path: '/career-paths/cloud', title: 'track.cloud.title', description: 'track.cloud.description' },
  ai: { path: '/career-paths/ai', title: 'track.ai.title', description: 'track.ai.description' },
  agentic: { path: '/career-paths/agentic', title: 'track.agentic.title', description: 'track.agentic.description' },
  canary: { path: '/labs/canary-deployment', title: 'canary.title', description: 'canary.description' },
  terminal: { path: '/troubleshooting/kubernetes-node-outage', title: 'terminal.title', description: 'terminal.description' },
  troubleshooting: { path: '/troubleshooting', title: 'nav.troubleshooting', description: 'troubleshooting.description' },
  crashLoop: { path: '/troubleshooting/crashloopbackoff', title: 'rolloutLab.startup.title', description: 'rolloutLab.startup.description' },
  readinessFailure: { path: '/troubleshooting/failed-readiness-probe', title: 'rolloutLab.readiness.title', description: 'rolloutLab.readiness.description' },
  pendingPod: { path: '/troubleshooting/pending-kubernetes-pod', title: 'rolloutLab.capacity.title', description: 'rolloutLab.capacity.description' },
  imagePull: { path: '/troubleshooting/imagepullbackoff', title: 'rolloutLab.image.title', description: 'rolloutLab.image.description' },
  serviceRoute: { path: '/troubleshooting/kubernetes-service-unreachable', title: 'rolloutLab.service.title', description: 'rolloutLab.service.description' },
  comparisons: { path: '/compare', title: 'comparison.title', description: 'comparison.description' },
  'docker-vs-kubernetes': { path: '/compare/docker-vs-kubernetes', title: 'comparison.docker.title', description: 'comparison.docker.description' },
  'selenium-vs-playwright': { path: '/compare/selenium-vs-playwright', title: 'comparison.selenium.title', description: 'comparison.selenium.description' },
  'terraform-vs-ansible': { path: '/compare/terraform-vs-ansible', title: 'comparison.terraform.title', description: 'comparison.terraform.description' },
  'rag-vs-fine-tuning': { path: '/compare/rag-vs-fine-tuning', title: 'comparison.rag.title', description: 'comparison.rag.description' },
  'blue-green-vs-canary': { path: '/compare/blue-green-vs-canary', title: 'comparison.rollout.title', description: 'comparison.rollout.description' },
  dashboard: { path: '/my-learning', title: 'nav.myLearning', description: 'dashboard.privacy' },
} as const;

export const QA_LESSONS = ['open-a-website', 'classes-and-objects', 'api-testing'] as const;

export const PUBLIC_LEARNING_PAGES = Object.values(LEARNING_PAGES).filter((page) => page !== LEARNING_PAGES.dashboard);

export const COMPARISON_IDS = ['docker-vs-kubernetes', 'selenium-vs-playwright', 'terraform-vs-ansible', 'rag-vs-fine-tuning', 'blue-green-vs-canary'] as const;

export const QA_ACTIVITIES = [
  { page: 'incident', progress: 'incident' },
  { page: 'project', progress: 'project' },
  { page: 'browser', progress: 'browser' },
  { page: 'qaAssessment', progress: 'assessment' },
  { page: 'flakyCheckout', progress: 'flake' },
  { page: 'qaPortfolio', progress: 'portfolio' },
] as const;
