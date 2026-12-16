import en from '../../../content/churn-thresholds/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'churn-thresholds', en, diagram, beginner, models: [EXPERIMENT, BREAK_IT] });
