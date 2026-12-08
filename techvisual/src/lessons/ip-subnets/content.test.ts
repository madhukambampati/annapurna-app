import en from '../../../content/ip-subnets/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'ip-subnets', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
