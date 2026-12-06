import en from '../../../content/dockerfile-layers/en.json';
import { lessonContentSuite } from '../contentSuite';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'dockerfile-layers', diagram, en, models: [EXPERIMENT, BREAK_IT] });
