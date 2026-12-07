import en from '../../../content/playwright-page-objects/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'playwright-page-objects', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
