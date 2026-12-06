import en from '../../../content/flaky-tests/en.json';
import { lessonContentSuite } from '../contentSuite';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'flaky-tests', diagram, en, models: [EXPERIMENT, BREAK_IT] });
