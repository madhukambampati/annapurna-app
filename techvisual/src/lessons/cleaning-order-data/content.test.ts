import en from '../../../content/cleaning-order-data/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'cleaning-order-data', en, diagram, beginner, models: [EXPERIMENT, BREAK_IT] });
