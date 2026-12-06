import en from '../../../content/test-design-techniques/en.json';
import { lessonContentSuite } from '../contentSuite';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'test-design-techniques', diagram, en, models: [EXPERIMENT, BREAK_IT] });
