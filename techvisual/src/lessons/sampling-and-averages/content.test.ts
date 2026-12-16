import en from '../../../content/sampling-and-averages/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'sampling-and-averages', en, diagram, beginner, models: [EXPERIMENT, BREAK_IT] });
