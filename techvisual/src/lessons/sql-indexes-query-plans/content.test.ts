import en from '../../../content/sql-indexes-query-plans/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'sql-indexes-query-plans', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
