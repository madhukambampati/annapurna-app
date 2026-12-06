import en from '../../../content/playwright-page-objects/en.json';
import { lessonContentSuite } from '../contentSuite';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'playwright-page-objects', diagram, en, models: [EXPERIMENT, BREAK_IT] });
