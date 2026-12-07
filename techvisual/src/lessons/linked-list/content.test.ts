import en from '../../../content/linked-list/en.json';
import te from '../../../content/linked-list/te.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { OPERATIONS } from './sim';

lessonContentSuite({
  id: 'linked-list',
  diagram, beginner,
  en,
  te,
  requiredKeys: [
    ...OPERATIONS.map((o) => `exp.op.${o}`),
    ...['array', 'list', 'tie'].map((w) => `exp.winner.${w}`),
    ...['ok', 'lost', 'cycle'].map((s) => `break.status.${s}`),
    ...['insertRight', 'insertWrong', 'cycle', 'done', 'stuck', 'detected'].map((e) => `break.event.${e}`),
  ],
});
