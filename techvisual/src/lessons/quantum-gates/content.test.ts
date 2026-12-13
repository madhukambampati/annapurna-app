import en from '../../../content/quantum-gates/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'quantum-gates', en, diagram, beginner, models: [EXPERIMENT, BREAK_IT] });
