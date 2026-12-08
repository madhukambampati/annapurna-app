import en from '../../../content/pipeline-security/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'pipeline-security', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
