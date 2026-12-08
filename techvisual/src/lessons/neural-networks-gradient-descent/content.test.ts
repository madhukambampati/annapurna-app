import en from '../../../content/neural-networks-gradient-descent/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'neural-networks-gradient-descent', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
