import en from '../../../content/canary-releases/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'canary-releases', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
