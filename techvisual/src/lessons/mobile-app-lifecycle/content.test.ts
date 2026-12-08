import en from '../../../content/mobile-app-lifecycle/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'mobile-app-lifecycle', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
