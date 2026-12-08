import en from '../../../content/tcp-udp/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'tcp-udp', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
