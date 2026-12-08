import en from '../../../content/ha-disaster-recovery/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'ha-disaster-recovery', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
