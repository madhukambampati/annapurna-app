import en from '../../../content/services-ingress/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'services-ingress', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
