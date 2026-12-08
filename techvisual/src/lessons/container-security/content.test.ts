import en from '../../../content/container-security/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'container-security', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
