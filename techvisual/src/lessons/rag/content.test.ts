import en from '../../../content/rag/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';

lessonContentSuite({
  id: 'rag',
  diagram,
  beginner,
  en,
  requiredKeys: [
    ...['grounded', 'partial'].map((s) => `exp.status.${s}`),
    ...['ready', 'correct', 'stale', 'hallucinated', 'refused'].map((s) => `break.status.${s}`),
    ...['correct', 'stale', 'hallucinated', 'refused', 'updated', 'reindexed', 'removed'].map((e) => `break.event.${e}`),
  ],
});
