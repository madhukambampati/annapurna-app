import en from '../../../content/performance-load-testing/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'performance-load-testing', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
