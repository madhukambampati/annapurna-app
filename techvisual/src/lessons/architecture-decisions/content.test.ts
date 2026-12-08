import en from '../../../content/architecture-decisions/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'architecture-decisions', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
