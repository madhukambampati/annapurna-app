import en from '../../../content/batch-vs-stream/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'batch-vs-stream', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
