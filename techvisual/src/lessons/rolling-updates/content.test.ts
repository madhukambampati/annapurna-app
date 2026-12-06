import en from '../../../content/rolling-updates/en.json';
import { lessonContentSuite } from '../contentSuite';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'rolling-updates', diagram, en, models: [EXPERIMENT, BREAK_IT] });
