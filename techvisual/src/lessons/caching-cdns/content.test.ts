import en from '../../../content/caching-cdns/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'caching-cdns', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
