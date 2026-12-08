import en from '../../../content/cloud-cost-optimisation/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'cloud-cost-optimisation', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
