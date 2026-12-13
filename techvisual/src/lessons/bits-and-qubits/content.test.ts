import en from '../../../content/bits-and-qubits/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'bits-and-qubits', en, diagram, beginner, models: [EXPERIMENT, BREAK_IT] });
