import en from '../../../content/variables-types-memory/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'variables-types-memory', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
