import en from '../../../content/regions-availability-zones/en.json';
import { lessonContentSuite } from '../contentSuite';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'regions-availability-zones', diagram, en, models: [EXPERIMENT, BREAK_IT] });
