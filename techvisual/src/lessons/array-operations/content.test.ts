import en from '../../../content/array-operations/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'array-operations', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
