import en from '../../../content/linked-list/en.json';
import te from '../../../content/linked-list/te.json';
import { lessonContentSuite } from '../contentSuite';
import { diagram } from './diagram';
import { OPERATIONS } from './sim';

lessonContentSuite({
  id: 'linked-list',
  diagram,
  en,
  te,
  requiredKeys: [
    ...OPERATIONS.map((o) => `exp.op.${o}`),
    ...['array', 'list', 'tie'].map((w) => `exp.winner.${w}`),
    ...['ok', 'lost', 'cycle'].map((s) => `break.status.${s}`),
    ...['insertRight', 'insertWrong', 'cycle', 'done', 'stuck', 'detected'].map((e) => `break.event.${e}`),
  ],
});
