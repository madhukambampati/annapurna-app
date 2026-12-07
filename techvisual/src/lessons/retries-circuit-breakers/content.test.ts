import en from '../../../content/retries-circuit-breakers/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'retries-circuit-breakers', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
