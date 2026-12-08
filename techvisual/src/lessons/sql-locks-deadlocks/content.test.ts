import en from '../../../content/sql-locks-deadlocks/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'sql-locks-deadlocks', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
