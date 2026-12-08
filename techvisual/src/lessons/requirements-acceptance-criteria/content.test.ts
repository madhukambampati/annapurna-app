import en from '../../../content/requirements-acceptance-criteria/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'requirements-acceptance-criteria', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
