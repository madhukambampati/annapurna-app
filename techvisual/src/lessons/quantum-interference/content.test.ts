import en from '../../../content/quantum-interference/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'quantum-interference', en, diagram, beginner, models: [EXPERIMENT, BREAK_IT] });
