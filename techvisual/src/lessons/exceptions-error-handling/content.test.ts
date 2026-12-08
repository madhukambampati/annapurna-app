import en from '../../../content/exceptions-error-handling/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'exceptions-error-handling', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
