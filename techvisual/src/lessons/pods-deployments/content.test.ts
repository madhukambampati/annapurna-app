import en from '../../../content/pods-deployments/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'pods-deployments', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
