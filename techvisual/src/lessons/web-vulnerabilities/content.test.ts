import en from '../../../content/web-vulnerabilities/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'web-vulnerabilities', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
