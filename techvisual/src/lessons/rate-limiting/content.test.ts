import en from '../../../content/rate-limiting/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'rate-limiting', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
