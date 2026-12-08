import en from '../../../content/tls-https/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'tls-https', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
