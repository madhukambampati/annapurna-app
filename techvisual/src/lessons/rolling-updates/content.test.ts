import en from '../../../content/rolling-updates/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'rolling-updates', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
