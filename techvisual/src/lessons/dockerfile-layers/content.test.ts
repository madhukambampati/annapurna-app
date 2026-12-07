import en from '../../../content/dockerfile-layers/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'dockerfile-layers', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
