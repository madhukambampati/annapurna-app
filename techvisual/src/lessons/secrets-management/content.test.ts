import en from '../../../content/secrets-management/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'secrets-management', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
