import en from '../../../content/power-bi/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'power-bi', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
