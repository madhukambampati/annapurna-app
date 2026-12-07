import en from '../../../content/how-llms-work/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';

lessonContentSuite({
  id: 'how-llms-work',
  diagram, beginner,
  en,
  requiredKeys: [
    ...['greedy', 'focused', 'creative', 'chaotic'].map((s) => `exp.status.${s}`),
    ...['small', 'large'].map((w) => `break.window.${w}`),
    ...['ready', 'remembered', 'forgot'].map((s) => `break.status.${s}`),
    ...['sent', 'dropped', 'summarised', 'remembered', 'forgot', 'full'].map((e) => `break.event.${e}`),
  ],
});
