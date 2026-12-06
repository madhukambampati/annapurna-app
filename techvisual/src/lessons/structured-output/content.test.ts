import en from '../../../content/structured-output/en.json';
import { lessonContentSuite } from '../contentSuite';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'structured-output', diagram, en, models: [EXPERIMENT, BREAK_IT] });
