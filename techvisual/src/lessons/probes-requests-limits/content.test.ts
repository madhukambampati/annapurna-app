import en from '../../../content/probes-requests-limits/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'probes-requests-limits', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
