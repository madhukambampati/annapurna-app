import en from '../../../content/quantum-algorithms/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'quantum-algorithms', en, diagram, beginner, models: [EXPERIMENT, BREAK_IT] });
