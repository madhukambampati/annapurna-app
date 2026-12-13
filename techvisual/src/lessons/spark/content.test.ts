import en from '../../../content/spark/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'spark', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
