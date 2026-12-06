import en from '../../../content/retries-circuit-breakers/en.json';
import { lessonContentSuite } from '../contentSuite';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'retries-circuit-breakers', diagram, en, models: [EXPERIMENT, BREAK_IT] });
