import en from '../../../content/ab-testing/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'ab-testing', en, diagram, beginner, models: [EXPERIMENT, BREAK_IT] });
