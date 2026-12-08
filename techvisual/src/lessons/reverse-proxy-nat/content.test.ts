import en from '../../../content/reverse-proxy-nat/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'reverse-proxy-nat', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
