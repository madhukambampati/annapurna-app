import en from '../../../content/sliding-windows/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'sliding-windows', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
