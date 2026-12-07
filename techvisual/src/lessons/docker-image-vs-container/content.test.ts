import en from '../../../content/docker-image-vs-container/en.json';
import te from '../../../content/docker-image-vs-container/te.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';

lessonContentSuite({
  id: 'docker-image-vs-container',
  diagram, beginner,
  en,
  te,
  requiredKeys: [
    ...['base', 'deps', 'code'].map((l) => `exp.layer.${l}`),
    ...['none', 'code', 'deps', 'base'].map((c) => `exp.change.${c}`),
    ...['cached', 'rebuilt'].map((s) => `exp.layerStatus.${s}`),
    ...['running', 'exited'].map((s) => `break.status.${s}`),
    ...['created', 'createdVolume', 'wroteLayer', 'wroteVolume', 'crashed', 'started', 'autoRestarted', 'removed'].map((e) => `break.event.${e}`),
  ],
});
