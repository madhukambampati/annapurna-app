import en from '../../../content/dynamic-programming/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'dynamic-programming', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
