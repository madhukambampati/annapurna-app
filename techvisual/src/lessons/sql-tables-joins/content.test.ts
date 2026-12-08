import en from '../../../content/sql-tables-joins/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'sql-tables-joins', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
