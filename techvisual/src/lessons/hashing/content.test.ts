import en from '../../../content/hashing/en.json';
import te from '../../../content/hashing/te.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';

lessonContentSuite({
  id: 'hashing',
  diagram, beginner,
  en,
  te,
  requiredKeys: [
    ...['good', 'firstLetter', 'length'].map((f) => `exp.fn.${f}`),
    ...['spread', 'full', 'clustered'].map((s) => `exp.status.${s}`),
    ...['ok', 'slow', 'lost'].map((s) => `break.status.${s}`),
    ...['inserted', 'resized', 'found', 'lost', 'mutated', 'blocked', 'full'].map((e) => `break.event.${e}`),
  ],
});
