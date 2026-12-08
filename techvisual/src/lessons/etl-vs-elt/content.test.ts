import en from '../../../content/etl-vs-elt/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'etl-vs-elt', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
