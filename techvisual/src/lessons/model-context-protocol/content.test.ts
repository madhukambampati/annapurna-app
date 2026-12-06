import en from '../../../content/model-context-protocol/en.json';
import { lessonContentSuite } from '../contentSuite';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'model-context-protocol', diagram, en, models: [EXPERIMENT, BREAK_IT] });
