import en from '../../../content/http-methods-status-codes/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'http-methods-status-codes', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
