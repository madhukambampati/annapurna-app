import en from '../../../content/multi-stage-builds/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'multi-stage-builds', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
