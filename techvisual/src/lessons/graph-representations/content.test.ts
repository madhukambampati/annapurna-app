import en from '../../../content/graph-representations/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'graph-representations', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
