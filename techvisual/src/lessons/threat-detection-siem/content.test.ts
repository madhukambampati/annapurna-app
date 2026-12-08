import en from '../../../content/threat-detection-siem/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'threat-detection-siem', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
