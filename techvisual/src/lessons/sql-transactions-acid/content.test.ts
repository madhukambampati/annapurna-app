import en from '../../../content/sql-transactions-acid/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'sql-transactions-acid', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
