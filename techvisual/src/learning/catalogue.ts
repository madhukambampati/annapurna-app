export const LEARNING_PAGES = {
  careers: { path: '/career-paths', title: 'nav.careers', description: 'career.catalogue' },
  qa: { path: '/career-paths/qa-automation', title: 'qa.title', description: 'qa.description' },
  incident: { path: '/troubleshooting/checkout-total-regression', title: 'release.title', description: 'release.description' },
  project: { path: '/projects/checkout-api-contract', title: 'project.title', description: 'project.description' },
  dashboard: { path: '/my-learning', title: 'nav.myLearning', description: 'dashboard.privacy' },
} as const;

export const QA_LESSONS = ['open-a-website', 'classes-and-objects', 'api-testing'] as const;
