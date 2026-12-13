import en from '../../../content/sorting-algorithms/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'sorting-algorithms', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
