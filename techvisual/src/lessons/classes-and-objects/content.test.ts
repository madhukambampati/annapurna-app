import en from '../../../content/classes-and-objects/en.json';
import te from '../../../content/classes-and-objects/te.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';

lessonContentSuite({
  id: 'classes-and-objects',
  diagram, beginner,
  en,
  te,
  requiredKeys: [
    ...['deposit', 'withdraw', 'depositNegative', 'setDirectly'].map((a) => `break.action.${a}`),
    ...['applied', 'rejected', 'compileError'].map((o) => `break.event.${o}`),
    ...['notPositive', 'insufficientFunds', 'privateField'].map((r) => `break.reason.${r}`),
    'break.code.public',
    'break.code.private',
    'exp.status.shared',
    'exp.status.alone',
  ],
});
