import en from '../../../content/recursion-backtracking/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'recursion-backtracking', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
