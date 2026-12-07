import en from '../../../content/stack-and-queue/en.json';
import te from '../../../content/stack-and-queue/te.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';

lessonContentSuite({
  id: 'stack-and-queue',
  diagram, beginner,
  en,
  te,
  requiredKeys: [
    ...['none', 'added', 'removed', 'empty', 'full'].map((e) => `exp.event.${e}`),
    ...['recursive', 'noBase', 'loop'].map((c) => `break.code.${c}`),
    ...['returned', 'overflow'].map((o) => `break.status.${o}`),
    ...['returned', 'overflow'].map((o) => `break.event.${o}`),
  ],
});
