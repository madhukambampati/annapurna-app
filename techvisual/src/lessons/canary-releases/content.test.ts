import en from '../../../content/canary-releases/en.json';
import { lessonContentSuite } from '../contentSuite';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'canary-releases', diagram, en, models: [EXPERIMENT, BREAK_IT] });
