import en from '../../../content/kubernetes-node-failure/en.json';
import te from '../../../content/kubernetes-node-failure/te.json';
import { lessonContentSuite } from '../contentSuite';
import { diagram } from './diagram';

lessonContentSuite({
  id: 'kubernetes-node-failure',
  diagram,
  en,
  te,
  requiredKeys: [
    ...['ok', 'busy', 'overloaded', 'noRoom'].map((s) => `exp.status.${s}`),
    ...['n1', 'n2', 'n3'].map((n) => `node.${n}`),
    ...['nodeFailed', 'nodeRestarted', 'nodeNotReady', 'nodeReady', 'podsEvicted', 'podCreated', 'podScheduled', 'podPending'].map((e) => `break.event.${e}`),
  ],
});
