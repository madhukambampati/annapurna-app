import en from '../../../content/probes-requests-limits/en.json';
import { lessonContentSuite } from '../contentSuite';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'probes-requests-limits', diagram, en, models: [EXPERIMENT, BREAK_IT] });
