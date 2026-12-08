import en from '../../../content/control-flow-functions/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'control-flow-functions', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
