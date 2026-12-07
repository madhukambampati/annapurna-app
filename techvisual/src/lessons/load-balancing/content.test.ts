import en from '../../../content/load-balancing/en.json';
import te from '../../../content/load-balancing/te.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';

lessonContentSuite({
  id: 'load-balancing',
  diagram, beginner,
  en,
  te,
  requiredKeys: [
    ...['crashed', 'restarted', 'checkFailed', 'checkPassed', 'removed', 'added', 'noServers'].map((t) => `break.event.${t}`),
    ...['ok', 'busy', 'overloaded'].map((s) => `exp.status.${s}`),
  ],
});
