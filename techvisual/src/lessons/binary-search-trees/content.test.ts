import en from '../../../content/binary-search-trees/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'binary-search-trees', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
