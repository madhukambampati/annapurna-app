import en from '../../../content/replication-consistency/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'replication-consistency', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
