import type { LessonEntry } from './registry';

export const dataScienceLessons: LessonEntry[] = [
  {
    id: 'sampling-and-averages', slug: 'sampling-and-averages', topic: 'data-science',
    title: 'Samples, averages and misleading data',
    summary: 'Compare delivery times using the mean and median. Delay one order, hide one shift and see how a report can mislead.',
    level: 'beginner', minutes: 25, prerequisites: [],
    tags: ['statistics', 'sampling', 'selection bias', 'mean', 'median', 'outliers'],
  },
  {
    id: 'cleaning-order-data', slug: 'cleaning-order-data', topic: 'data-science',
    title: 'Cleaning order data with pandas and NumPy',
    summary: 'Inspect order IDs, distinguish missing amounts from zero and check the total after removing duplicates.',
    level: 'beginner', minutes: 30, prerequisites: ['variables-types-memory', 'sampling-and-averages'],
    tags: ['data cleaning', 'data preparation', 'Python', 'pandas', 'NumPy', 'missing values', 'duplicates'],
  },
  {
    id: 'churn-thresholds', slug: 'churn-thresholds', topic: 'data-science',
    title: 'Predicting customer churn and choosing a threshold',
    summary: 'Choose which customers to contact. Compare the cost of missed cancellations with the cost of false alarms.',
    level: 'intermediate', minutes: 30, prerequisites: ['cleaning-order-data', 'ml-training-overfitting'],
    tags: ['prediction', 'classification', 'precision', 'recall', 'churn', 'threshold', 'data leakage'],
  },
  {
    id: 'ab-testing', slug: 'ab-testing', topic: 'data-science',
    title: 'A/B testing for a checkout change',
    summary: 'Compare two checkout versions fairly. Calculate a conversion rate, spot a biased comparison and explain the uncertainty in the result.',
    level: 'intermediate', minutes: 30, prerequisites: ['sampling-and-averages'],
    tags: ['experiments', 'A/B testing', 'ab testing', 'randomisation', 'conversion', 'uncertainty', 'percentage points'],
  },
];
