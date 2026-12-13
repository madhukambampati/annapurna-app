import en from '../../../content/graph-traversal/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'graph-traversal', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
