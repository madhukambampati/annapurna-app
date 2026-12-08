import en from '../../../content/artifacts-registries/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'artifacts-registries', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
