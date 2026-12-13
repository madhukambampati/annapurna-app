import en from '../../../content/priority-heaps/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'priority-heaps', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
