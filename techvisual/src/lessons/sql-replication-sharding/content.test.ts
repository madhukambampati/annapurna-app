import en from '../../../content/sql-replication-sharding/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'sql-replication-sharding', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
