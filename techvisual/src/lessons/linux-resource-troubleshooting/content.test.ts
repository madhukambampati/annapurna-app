import en from '../../../content/linux-resource-troubleshooting/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'linux-resource-troubleshooting', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
